// Passo 3: com o código certo, define a nova senha.

import { json } from '@sveltejs/kit';
import { db } from '#lib/server/db.js';
import { MAX_TENTATIVAS, conferirCodigo, formatoValido } from '#lib/server/recuperacao.js';
import { gerarHash } from '#lib/server/senha.js';
import { registrarEvento } from '#lib/server/sessao.js';
import * as v from '#lib/validacao.js';

export const prerender = false;

const INVALIDO = 'Código inválido ou expirado. Peça um código novo.';

export async function POST({ request, getClientAddress }) {
	let corpo;
	try {
		corpo = await request.json();
	} catch {
		return json({ erro: 'Pedido inválido.' }, { status: 400 });
	}

	const email = String(corpo?.email ?? '').trim();
	const codigo = String(corpo?.codigo ?? '').replace(/\D/g, '');
	const nova = String(corpo?.nova ?? '');
	const confirmar = String(corpo?.confirmar ?? '');

	if (v.email(email) || !formatoValido(codigo)) {
		return json({ erro: INVALIDO }, { status: 400 });
	}

	const erroNova = v.senhaNova(nova);
	if (erroNova) return json({ erro: erroNova, campos: { nova: erroNova } }, { status: 400 });
	if (nova !== confirmar) {
		return json(
			{ erro: 'As duas senhas estão diferentes.', campos: { confirmar: 'Digite a mesma senha' } },
			{ status: 400 }
		);
	}

	const client = await db().connect();
	try {
		await client.query('BEGIN');

		const { rows: usuarios } = await client.query(
			'SELECT id, nome FROM usuarios WHERE lower(email) = lower($1) LIMIT 1',
			[email]
		);
		const usuario = usuarios[0];
		if (!usuario) {
			await client.query('ROLLBACK');
			return json({ erro: INVALIDO }, { status: 400 });
		}

		const { rows } = await client.query(
			`SELECT id, codigo_hash, tentativas
			   FROM recuperacao_senha
			  WHERE usuario_id = $1 AND usado_em IS NULL AND expira_em > now()
			  ORDER BY criado_em DESC
			  LIMIT 1`,
			[usuario.id]
		);
		const pedido = rows[0];

		if (
			!pedido ||
			pedido.tentativas >= MAX_TENTATIVAS ||
			!conferirCodigo(codigo, pedido.codigo_hash)
		) {
			if (pedido) {
				await client.query(
					'UPDATE recuperacao_senha SET tentativas = tentativas + 1 WHERE id = $1',
					[pedido.id]
				);
			}
			await client.query('COMMIT');
			return json({ erro: INVALIDO }, { status: 400 });
		}

		await client.query('UPDATE usuarios SET senha_hash = $2 WHERE id = $1', [
			usuario.id,
			gerarHash(nova)
		]);
		await client.query('UPDATE recuperacao_senha SET usado_em = now() WHERE id = $1', [pedido.id]);
		// Se a conta estava comprometida, derruba todas as sessões antigas.
		await client.query('DELETE FROM sessoes WHERE usuario_id = $1', [usuario.id]);
		await client.query('COMMIT');

		await registrarEvento({
			tipo: 'senha_recuperada',
			email,
			usuarioId: usuario.id,
			ip: getClientAddress(),
			userAgent: request.headers.get('user-agent')
		});

		return json({ ok: true });
	} catch (err) {
		await client.query('ROLLBACK').catch(() => {});
		console.error('Falha ao redefinir a senha:', err);
		return json({ erro: 'Não foi possível salvar a senha. Tente de novo.' }, { status: 500 });
	} finally {
		client.release();
	}
}
