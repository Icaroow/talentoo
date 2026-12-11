// Cria uma conta com nome, e-mail e senha (e já abre a sessão).

import { json } from '@sveltejs/kit';
import { dev } from '$app/env';
import { consultar } from '#lib/server/db.js';
import { gerarHash } from '#lib/server/senha.js';
import {
	criarSessao,
	destruirSessao,
	opcoesCookie,
	registrarEvento,
	COOKIE_SESSAO
} from '#lib/server/sessao.js';
import * as v from '#lib/validacao.js';

export const prerender = false;

export async function POST({ request, cookies, getClientAddress }) {
	let corpo;
	try {
		corpo = await request.json();
	} catch {
		return json({ erro: 'Pedido inválido.' }, { status: 400 });
	}

	const nome = String(corpo?.nome ?? '').trim();
	const email = String(corpo?.email ?? '')
		.trim()
		.toLowerCase();
	const senha = String(corpo?.senha ?? '');
	const telefone = String(corpo?.telefone ?? '').trim();
	const cidade = String(corpo?.cidade ?? '').trim();

	const erros = {
		nome: v.nomeCompleto(nome),
		email: v.email(email),
		senha: v.senhaNova(senha)
	};
	const lista = v.listaDeErros(erros);
	if (lista.length) {
		return json(
			{
				erro: 'Confira os dados do cadastro.',
				campos: Object.fromEntries(lista.map((e) => [e.id, e.mensagem]))
			},
			{ status: 400 }
		);
	}

	const ip = getClientAddress();
	const userAgent = request.headers.get('user-agent');

	/** @type {{ id: string, nome: string, email: string, avatar_url: string | null }} */
	let usuario;
	try {
		const { rows } = await consultar(
			`INSERT INTO usuarios (nome, email, senha_hash, telefone, cidade)
			 VALUES ($1, $2, $3, $4, $5)
			 RETURNING id, nome, email, avatar_url`,
			[nome, email, gerarHash(senha), telefone || null, cidade || null]
		);
		usuario = rows[0];
	} catch (err) {
		// 23505 = violação de índice único (e-mail já cadastrado)
		if (/** @type {any} */ (err)?.code === '23505') {
			await registrarEvento({
				tipo: 'conta_criada',
				email,
				ip,
				userAgent,
				detalhe: 'email_ja_existe'
			});
			return json(
				{ erro: 'Já existe uma conta com esse e-mail. Entre ou use outro e-mail.' },
				{ status: 409 }
			);
		}
		console.error('Falha ao criar conta:', err);
		return json({ erro: 'Não foi possível criar a conta. Tente de novo.' }, { status: 500 });
	}

	await destruirSessao(cookies.get(COOKIE_SESSAO));

	const { token, maxAge } = await criarSessao({
		usuarioId: usuario.id,
		lembrar: true,
		userAgent,
		ip
	});

	cookies.set(
		COOKIE_SESSAO,
		token,
		opcoesCookie(maxAge, !dev && new URL(request.url).protocol === 'https:')
	);

	await registrarEvento({
		tipo: 'conta_criada',
		email,
		usuarioId: usuario.id,
		ip,
		userAgent,
		detalhe: 'senha'
	});

	return json({ usuario }, { status: 201 });
}
