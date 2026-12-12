// Pedidos de orçamento: listar (enviados e recebidos) e criar.

import { json } from '@sveltejs/kit';
import { criarOrcamento, listarEnviados, listarRecebidos } from '#lib/server/orcamentos.js';

export const prerender = false;

export async function GET({ locals }) {
	if (!locals.usuario) {
		return json({ erro: 'Entre na sua conta para ver seus orçamentos.' }, { status: 401 });
	}

	try {
		const [enviados, recebidos] = await Promise.all([
			listarEnviados(locals.usuario.id),
			listarRecebidos(locals.usuario.id)
		]);
		return json({ enviados, recebidos });
	} catch (err) {
		console.error('Falha ao listar orçamentos:', err);
		return json({ erro: 'Não foi possível carregar os orçamentos.' }, { status: 500 });
	}
}

export async function POST({ request, locals }) {
	if (!locals.usuario) {
		return json({ erro: 'Entre na sua conta para pedir um orçamento.' }, { status: 401 });
	}

	let corpo;
	try {
		corpo = await request.json();
	} catch {
		return json({ erro: 'Pedido inválido.' }, { status: 400 });
	}

	const profissionalId = Number(corpo?.profissionalId);
	const servico = String(corpo?.servico ?? '').trim();
	const mensagem = String(corpo?.mensagem ?? '').trim();
	const contatoNome = String(corpo?.contatoNome ?? '').trim();
	const contatoEmail = String(corpo?.contatoEmail ?? '').trim();
	const contatoTelefone = String(corpo?.contatoTelefone ?? '').trim();

	if (!Number.isInteger(profissionalId) || profissionalId <= 0) {
		return json({ erro: 'Profissional inválido.' }, { status: 400 });
	}
	if (!servico) return json({ erro: 'Escolha o serviço que você precisa.' }, { status: 400 });
	if (servico.length > 120) {
		return json({ erro: 'O serviço pode ter no máximo 120 caracteres.' }, { status: 400 });
	}
	if (!mensagem) return json({ erro: 'Conte o que precisa ser feito.' }, { status: 400 });
	if (mensagem.length > 1000) {
		return json({ erro: 'A mensagem pode ter no máximo 1000 caracteres.' }, { status: 400 });
	}
	if (contatoEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contatoEmail)) {
		return json({ erro: 'Confira o e-mail de contato.' }, { status: 400 });
	}

	let valorEstimado = null;
	const valorBruto = String(corpo?.valorEstimado ?? '').trim();
	if (valorBruto) {
		valorEstimado = Number(valorBruto.replace(/\./g, '').replace(',', '.'));
		if (!Number.isFinite(valorEstimado) || valorEstimado < 0) {
			return json({ erro: 'Confira o valor estimado.' }, { status: 400 });
		}
	}

	const resultado = await criarOrcamento({
		clienteId: locals.usuario.id,
		profissionalId,
		servico,
		mensagem,
		valorEstimado,
		contatoNome,
		contatoEmail,
		contatoTelefone
	});

	if (resultado.erro) {
		return json({ erro: resultado.erro }, { status: resultado.status ?? 400 });
	}
	return json({ orcamento: resultado.orcamento }, { status: 201 });
}
