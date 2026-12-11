// Retorno do Google: valida o state, troca o código pelo id_token, cria (ou
// vincula) o usuário e abre a sessão.

import { redirect } from '@sveltejs/kit';
import { dev } from '$app/env';
import { db } from '#lib/server/db.js';
import { trocarCodigoPorUsuario, urlDeRetorno } from '#lib/server/google.js';
import {
	criarSessao,
	destruirSessao,
	limparSessoesExpiradas,
	opcoesCookie,
	registrarEvento,
	COOKIE_SESSAO
} from '#lib/server/sessao.js';

export const prerender = false;

/** @param {string} motivo @returns {never} */
function falha(motivo) {
	redirect(302, `/entrar?erro=${encodeURIComponent(motivo)}`);
}

/** @param {import('@sveltejs/kit').Cookies} cookies */
function limparCookiesOAuth(cookies) {
	for (const nome of ['oauth_state', 'oauth_verifier', 'oauth_proximo']) {
		cookies.delete(nome, { path: '/' });
	}
}

export async function GET({ url, cookies, request, getClientAddress }) {
	const code = url.searchParams.get('code');
	const state = url.searchParams.get('state');
	const erro = url.searchParams.get('error');

	if (erro) {
		limparCookiesOAuth(cookies);
		falha(erro === 'access_denied' ? 'acesso_negado' : 'google_recusou');
	}

	const stateEsperado = cookies.get('oauth_state');
	const codeVerifier = cookies.get('oauth_verifier');
	const proximo = cookies.get('oauth_proximo');
	limparCookiesOAuth(cookies);

	if (!code || !state || !stateEsperado || state !== stateEsperado || !codeVerifier) {
		await registrarEvento({ tipo: 'login_google_falha', detalhe: 'state_invalido' });
		falha('sessao_expirada');
	}

	const ip = getClientAddress();
	const userAgent = request.headers.get('user-agent');

	/** @type {import('#lib/server/google.js').DadosGoogle} */
	let dados;
	try {
		dados = await trocarCodigoPorUsuario({
			code,
			redirectUri: urlDeRetorno(url.origin),
			codeVerifier
		});
	} catch (err) {
		console.error('Falha ao validar o login do Google:', err);
		await registrarEvento({
			tipo: 'login_google_falha',
			ip,
			userAgent,
			detalhe: err instanceof Error ? err.message : 'erro_desconhecido'
		});
		falha('token_invalido');
	}

	const client = await db().connect();
	/** @type {{ id: string, novo: boolean, vinculado: boolean, tipoEscolhido: boolean }} */
	let resultado;

	try {
		await client.query('BEGIN');

		// 1. Já existe uma conta Google vinculada?
		const existente = await client.query(
			`SELECT u.id, u.tipo_escolhido
			   FROM contas_google c
			   JOIN usuarios u ON u.id = c.usuario_id
			  WHERE c.google_sub = $1`,
			[dados.sub]
		);

		if (existente.rows[0]) {
			const id = existente.rows[0].id;
			await client.query(
				`UPDATE contas_google
				    SET email = $2, email_verificado = $3, nome = $4, avatar_url = $5,
				        locale = $6, dominio_hosted = $7
				  WHERE google_sub = $1`,
				[
					dados.sub,
					dados.email,
					dados.emailVerificado,
					dados.nome,
					dados.avatarUrl,
					dados.locale,
					dados.dominioHosted
				]
			);
			await client.query(
				`UPDATE usuarios
				    SET nome = $2, avatar_url = COALESCE($3, avatar_url), email_verificado = true
				  WHERE id = $1`,
				[id, dados.nome, dados.avatarUrl]
			);
			resultado = {
				id,
				novo: false,
				vinculado: false,
				tipoEscolhido: existente.rows[0].tipo_escolhido
			};
		} else {
			// 2. Existe usuário com o mesmo e-mail? Então vincula em vez de duplicar.
			const porEmail = await client.query(
				'SELECT id, tipo_escolhido FROM usuarios WHERE lower(email) = lower($1)',
				[dados.email]
			);

			let usuarioId = porEmail.rows[0]?.id;
			let tipoEscolhido = porEmail.rows[0]?.tipo_escolhido ?? false;
			let vinculado = false;

			if (usuarioId) {
				vinculado = true;
			} else {
				const criado = await client.query(
					`INSERT INTO usuarios (nome, email, email_verificado, avatar_url)
					 VALUES ($1, $2, $3, $4)
					 RETURNING id, tipo_escolhido`,
					[dados.nome, dados.email, dados.emailVerificado, dados.avatarUrl]
				);
				usuarioId = criado.rows[0].id;
				tipoEscolhido = criado.rows[0].tipo_escolhido;
			}

			await client.query(
				`INSERT INTO contas_google
					(google_sub, usuario_id, email, email_verificado, nome, avatar_url, locale, dominio_hosted)
				 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
				[
					dados.sub,
					usuarioId,
					dados.email,
					dados.emailVerificado,
					dados.nome,
					dados.avatarUrl,
					dados.locale,
					dados.dominioHosted
				]
			);

			resultado = { id: usuarioId, novo: !vinculado, vinculado, tipoEscolhido };
		}

		await client.query('COMMIT');
	} catch (err) {
		await client.query('ROLLBACK').catch(() => {});
		console.error('Falha ao gravar o usuário do Google:', err);
		await registrarEvento({
			tipo: 'login_google_falha',
			email: dados.email,
			ip,
			userAgent,
			detalhe: 'erro_banco'
		});
		falha('erro_servidor');
	} finally {
		client.release();
	}

	// Reaproveita o cookie antigo (se houver) apenas para descartar a sessão velha.
	await destruirSessao(cookies.get(COOKIE_SESSAO));

	const { token, maxAge } = await criarSessao({
		usuarioId: resultado.id,
		lembrar: true,
		userAgent,
		ip
	});

	cookies.set(COOKIE_SESSAO, token, opcoesCookie(maxAge, !dev && url.protocol === 'https:'));

	await registrarEvento({
		tipo: resultado.vinculado
			? 'conta_vinculada'
			: resultado.novo
				? 'conta_criada'
				: 'login_google_ok',
		email: dados.email,
		usuarioId: resultado.id,
		ip,
		userAgent,
		detalhe: 'google'
	});

	limparSessoesExpiradas();

	const destino = proximo && /^\/[a-z0-9\-/]*(\?[^#]*)?$/i.test(proximo) ? proximo : '/';
	redirect(303, resultado.tipoEscolhido ? destino : '/completar-perfil');
}
