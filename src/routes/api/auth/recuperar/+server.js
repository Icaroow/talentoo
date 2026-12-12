// Passo 1 da recuperação: envia um código de 6 dígitos para o e-mail.

import { json } from '@sveltejs/kit';
import { consultar } from '#lib/server/db.js';
import { enviarEmail } from '#lib/server/email.js';
import { VALIDADE_MINUTOS, gerarCodigo, hashCodigo } from '#lib/server/recuperacao.js';
import { registrarEvento } from '#lib/server/sessao.js';
import * as v from '#lib/validacao.js';

export const prerender = false;

const MENSAGEM = 'Se esse e-mail estiver cadastrado, enviamos um código de recuperação.';
const MAX_POR_DEZ_MINUTOS = 3;

export async function POST({ request, getClientAddress }) {
	let corpo;
	try {
		corpo = await request.json();
	} catch {
		return json({ erro: 'Pedido inválido.' }, { status: 400 });
	}

	const email = String(corpo?.email ?? '').trim();
	const erroEmail = v.email(email);
	if (erroEmail) return json({ erro: erroEmail, campos: { email: erroEmail } }, { status: 400 });

	const ip = getClientAddress();
	const userAgent = request.headers.get('user-agent');

	const { rows } = await consultar(
		'SELECT id, nome FROM usuarios WHERE lower(email) = lower($1) LIMIT 1',
		[email]
	);
	const usuario = rows[0];

	if (usuario) {
		// Anti-spam: no máximo 3 códigos a cada 10 minutos.
		const { rows: recentes } = await consultar(
			`SELECT count(*)::int AS total
			   FROM recuperacao_senha
			  WHERE usuario_id = $1 AND criado_em > now() - interval '10 minutes'`,
			[usuario.id]
		);

		if (recentes[0].total < MAX_POR_DEZ_MINUTOS) {
			const codigo = gerarCodigo();

			await consultar(
				'UPDATE recuperacao_senha SET usado_em = now() WHERE usuario_id = $1 AND usado_em IS NULL',
				[usuario.id]
			);

			await consultar(
				`INSERT INTO recuperacao_senha (usuario_id, codigo_hash, expira_em, ip)
				 VALUES ($1, $2, now() + make_interval(mins => $3), $4)`,
				[usuario.id, hashCodigo(codigo), VALIDADE_MINUTOS, ip]
			);

			await enviarEmail({
				para: email,
				assunto: 'Seu código de recuperação — Talentoo',
				texto: [
					`Olá, ${usuario.nome.split(' ')[0]}!`,
					'',
					`Seu código para redefinir a senha é: ${codigo}`,
					'',
					`Ele vale por ${VALIDADE_MINUTOS} minutos e só pode ser usado uma vez.`,
					'Se não foi você, ignore este e-mail.'
				].join('\n')
			});

			await registrarEvento({
				tipo: 'recuperacao_solicitada',
				email,
				usuarioId: usuario.id,
				ip,
				userAgent
			});
		}
	}

	// Mesma resposta exista ou não a conta.
	return json({ mensagem: MENSAGEM });
}
