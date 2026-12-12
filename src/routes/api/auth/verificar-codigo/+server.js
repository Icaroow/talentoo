// Passo 2: confere o código antes de mostrar o formulário de nova senha.

import { json } from '@sveltejs/kit';
import { consultar } from '#lib/server/db.js';
import { MAX_TENTATIVAS, conferirCodigo, formatoValido } from '#lib/server/recuperacao.js';
import * as v from '#lib/validacao.js';

export const prerender = false;

const INVALIDO = 'Código inválido ou expirado. Peça um código novo.';

export async function POST({ request }) {
	let corpo;
	try {
		corpo = await request.json();
	} catch {
		return json({ erro: 'Pedido inválido.' }, { status: 400 });
	}

	const email = String(corpo?.email ?? '').trim();
	const codigo = String(corpo?.codigo ?? '').replace(/\D/g, '');

	if (v.email(email) || !formatoValido(codigo)) {
		return json({ erro: INVALIDO }, { status: 400 });
	}

	const { rows: usuarios } = await consultar(
		'SELECT id FROM usuarios WHERE lower(email) = lower($1) LIMIT 1',
		[email]
	);
	if (!usuarios[0]) return json({ erro: INVALIDO }, { status: 400 });

	const { rows } = await consultar(
		`SELECT id, codigo_hash, tentativas
		   FROM recuperacao_senha
		  WHERE usuario_id = $1 AND usado_em IS NULL AND expira_em > now()
		  ORDER BY criado_em DESC
		  LIMIT 1`,
		[usuarios[0].id]
	);
	const pedido = rows[0];

	if (!pedido) return json({ erro: INVALIDO }, { status: 400 });
	if (pedido.tentativas >= MAX_TENTATIVAS) {
		return json({ erro: 'Muitas tentativas. Peça um código novo.' }, { status: 429 });
	}

	if (!conferirCodigo(codigo, pedido.codigo_hash)) {
		await consultar('UPDATE recuperacao_senha SET tentativas = tentativas + 1 WHERE id = $1', [
			pedido.id
		]);
		return json({ erro: INVALIDO }, { status: 400 });
	}

	return json({ ok: true });
}
