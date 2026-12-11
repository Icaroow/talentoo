// Login por e-mail (ou apelido) e senha.

import { json } from '@sveltejs/kit';
import { dev } from '$app/env';
import { consultar } from '#lib/server/db.js';
import { conferirSenha } from '#lib/server/senha.js';
import {
	criarSessao,
	destruirSessao,
	opcoesCookie,
	registrarEvento,
	COOKIE_SESSAO
} from '#lib/server/sessao.js';

export const prerender = false;

const MENSAGEM_GENERICA = 'E-mail, usuário ou senha não conferem.';

export async function POST({ request, cookies, getClientAddress }) {
	let corpo;
	try {
		corpo = await request.json();
	} catch {
		return json({ erro: 'Pedido inválido.' }, { status: 400 });
	}

	const identificador = String(corpo?.identificador ?? '').trim();
	const senha = String(corpo?.senha ?? '');
	const lembrar = Boolean(corpo?.lembrar);

	if (!identificador || !senha) {
		return json({ erro: 'Informe o e-mail e a senha.' }, { status: 400 });
	}

	const ip = getClientAddress();
	const userAgent = request.headers.get('user-agent');

	const { rows } = await consultar(
		`SELECT id, nome, email, avatar_url, tipo, tipo_escolhido, senha_hash
		   FROM usuarios
		  WHERE lower(email) = lower($1) OR lower(apelido) = lower($1)
		  LIMIT 1`,
		[identificador]
	);

	const usuario = rows[0];
	const senhaOk = usuario ? await conferirSenha(senha, usuario.senha_hash) : false;

	if (!usuario || !senhaOk) {
		await registrarEvento({
			tipo: 'login_senha_falha',
			email: identificador,
			ip,
			userAgent,
			detalhe: usuario ? 'senha_errada' : 'usuario_inexistente'
		});
		return json({ erro: MENSAGEM_GENERICA }, { status: 401 });
	}

	await destruirSessao(cookies.get(COOKIE_SESSAO));

	const { token, maxAge } = await criarSessao({
		usuarioId: usuario.id,
		lembrar,
		userAgent,
		ip
	});

	cookies.set(
		COOKIE_SESSAO,
		token,
		opcoesCookie(maxAge, !dev && new URL(request.url).protocol === 'https:')
	);

	await registrarEvento({
		tipo: 'login_senha_ok',
		email: usuario.email,
		usuarioId: usuario.id,
		ip,
		userAgent,
		detalhe: 'senha'
	});

	return json({
		usuario: {
			id: usuario.id,
			nome: usuario.nome,
			email: usuario.email,
			avatar_url: usuario.avatar_url,
			tipo: usuario.tipo,
			tipo_escolhido: usuario.tipo_escolhido
		}
	});
}
