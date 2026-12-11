// Encerra a sessão.
//
// - Enviado por formulário (HTML): apaga a sessão e volta para a página inicial.
// - Enviado por fetch (JSON): responde { ok: true }.

import { json, redirect } from '@sveltejs/kit';
import { destruirSessao, registrarEvento, COOKIE_SESSAO } from '#lib/server/sessao.js';

export const prerender = false;

export async function POST({ cookies, locals, request, getClientAddress }) {
	await destruirSessao(cookies.get(COOKIE_SESSAO));
	cookies.delete(COOKIE_SESSAO, { path: '/' });

	if (locals.usuario) {
		await registrarEvento({
			tipo: 'logout',
			email: locals.usuario.email,
			usuarioId: locals.usuario.id,
			ip: getClientAddress(),
			userAgent: request.headers.get('user-agent')
		});
	}

	const aceitaJson = (request.headers.get('accept') ?? '').includes('application/json');
	if (aceitaJson) return json({ ok: true });

	redirect(303, '/');
}
