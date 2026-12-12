// Notificações do usuário (sino do site).

import { json } from '@sveltejs/kit';
import { listarNotificacoes, marcarNotificacoesLidas } from '#lib/server/orcamentos.js';

export const prerender = false;

export async function GET({ locals }) {
	if (!locals.usuario) return json({ notificacoes: [], naoLidas: 0 });

	const notificacoes = await listarNotificacoes(locals.usuario.id);
	return json({
		notificacoes,
		naoLidas: notificacoes.filter((n) => !n.lida_em).length
	});
}

export async function POST({ request, locals }) {
	if (!locals.usuario) {
		return json({ erro: 'Entre na sua conta para continuar.' }, { status: 401 });
	}

	let corpo;
	try {
		corpo = await request.json();
	} catch {
		corpo = {};
	}

	const id = Number(corpo?.id);
	await marcarNotificacoesLidas(locals.usuario.id, Number.isInteger(id) && id > 0 ? id : null);
	return json({ ok: true });
}
