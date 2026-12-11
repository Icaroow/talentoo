// Alterar (ou criar) a senha da conta.

import { json } from '@sveltejs/kit';
import { consultar } from '#lib/server/db.js';
import { conferirSenha, gerarHash } from '#lib/server/senha.js';
import { registrarEvento } from '#lib/server/sessao.js';
import * as v from '#lib/validacao.js';

export const prerender = false;

export async function POST({ request, locals, getClientAddress }) {
	if (!locals.usuario) {
		return json({ erro: 'Entre na sua conta para alterar a senha.' }, { status: 401 });
	}

	let corpo;
	try {
		corpo = await request.json();
	} catch {
		return json({ erro: 'Pedido inválido.' }, { status: 400 });
	}

	const atual = String(corpo?.atual ?? '');
	const nova = String(corpo?.nova ?? '');
	const confirmar = String(corpo?.confirmar ?? '');

	const erroNova = v.senhaNova(nova);
	if (erroNova) return json({ erro: erroNova, campos: { nova: erroNova } }, { status: 400 });
	if (nova !== confirmar) {
		return json(
			{ erro: 'As duas senhas estão diferentes.', campos: { confirmar: 'Digite a mesma senha' } },
			{ status: 400 }
		);
	}

	const { rows } = await consultar('SELECT senha_hash FROM usuarios WHERE id = $1', [
		locals.usuario.id
	]);
	const guardada = rows[0]?.senha_hash ?? null;

	if (guardada && !conferirSenha(atual, guardada)) {
		return json(
			{ erro: 'A senha atual não confere.', campos: { atual: 'Senha atual incorreta' } },
			{ status: 400 }
		);
	}

	await consultar('UPDATE usuarios SET senha_hash = $2 WHERE id = $1', [
		locals.usuario.id,
		gerarHash(nova)
	]);

	await registrarEvento({
		tipo: 'login_senha_ok',
		email: locals.usuario.email,
		usuarioId: locals.usuario.id,
		ip: getClientAddress(),
		userAgent: request.headers.get('user-agent'),
		detalhe: guardada ? 'senha_alterada' : 'senha_criada'
	});

	return json({ ok: true, criada: !guardada });
}
