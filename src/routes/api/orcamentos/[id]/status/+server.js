// Aceitar, recusar ou cancelar um pedido de orçamento.

import { json } from '@sveltejs/kit';
import { responderOrcamento } from '#lib/server/orcamentos.js';

export const prerender = false;

const ACOES = /** @type {const} */ (['aceitar', 'recusar', 'cancelar']);

export async function POST({ params, request, locals }) {
	if (!locals.usuario) {
		return json({ erro: 'Entre na sua conta para continuar.' }, { status: 401 });
	}

	const id = Number(params.id);
	if (!Number.isInteger(id)) return json({ erro: 'Pedido inválido.' }, { status: 400 });

	let corpo;
	try {
		corpo = await request.json();
	} catch {
		return json({ erro: 'Pedido inválido.' }, { status: 400 });
	}

	const acao = /** @type {any} */ (corpo?.acao);
	if (!ACOES.includes(acao)) return json({ erro: 'Ação inválida.' }, { status: 400 });

	const motivo = String(corpo?.motivo ?? '').trim();
	if (motivo.length > 500) {
		return json({ erro: 'O motivo pode ter no máximo 500 caracteres.' }, { status: 400 });
	}

	const resultado = await responderOrcamento({
		orcamentoId: id,
		usuarioId: locals.usuario.id,
		acao,
		motivo
	});
	if (resultado.erro) {
		return json({ erro: resultado.erro }, { status: resultado.status ?? 400 });
	}
	return json({ ok: true, status: resultado.novoStatus });
}
