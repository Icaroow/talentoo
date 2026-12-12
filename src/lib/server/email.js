// Envio de e-mail.
//
// Com SMTP_URL definido, envia de verdade pelo Nodemailer. Sem ele (padrão em
// desenvolvimento), só imprime o conteúdo no console do servidor.

import nodemailer from 'nodemailer';
import { SMTP_URL, EMAIL_FROM, EMAIL_NOME } from '$app/env/private';

/**
 * @param {{ assunto: string, texto: string, para: string }} mensagem
 */
export async function enviarEmail({ assunto, texto, para }) {
	if (!SMTP_URL) {
		console.log(
			[
				'',
				'──────── E-MAIL (modo console, nada foi enviado) ────────',
				`Para:    ${para}`,
				`De:      ${EMAIL_NOME} <${EMAIL_FROM}>`,
				`Assunto: ${assunto}`,
				'',
				texto,
				'─────────────────────────────────────────────────────────',
				''
			].join('\n')
		);
		return { enviado: false };
	}

	// O transporte é criado uma vez e reaproveitado.
	const transporte =
		transporteCompartilhado ?? (transporteCompartilhado = nodemailer.createTransport(SMTP_URL));

	await transporte.sendMail({
		from: `"${EMAIL_NOME}" <${EMAIL_FROM}>`,
		to: para,
		subject: assunto,
		text: texto
	});

	return { enviado: true };
}

/** @type {import('nodemailer').Transporter | undefined} */
let transporteCompartilhado;
