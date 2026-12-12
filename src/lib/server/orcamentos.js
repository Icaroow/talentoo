// Pedidos de orçamento e notificações.

import { db } from './db.js';
import { enviarEmail } from './email.js';

/** @param {unknown} valor */
function numeroOuNulo(valor) {
	return valor === null || valor === undefined ? null : Number(valor);
}

/**
 * Cria um pedido de orçamento de um cliente para um profissional.
 * @param {{ clienteId: string, profissionalId: number, servico: string, mensagem: string, valorEstimado?: number | null, contatoNome?: string, contatoEmail?: string, contatoTelefone?: string }} dados
 * @returns {Promise<{ erro?: string, status?: number, orcamento?: any }>}
 */
export async function criarOrcamento({
	clienteId,
	profissionalId,
	servico,
	mensagem,
	valorEstimado = null,
	contatoNome = '',
	contatoEmail = '',
	contatoTelefone = ''
}) {
	const client = await db().connect();
	/** @type {any} */
	let criado;
	/** @type {any} */
	let destinatario;
	/** @type {string | undefined} */
	let remetenteNome;

	try {
		await client.query('BEGIN');

		const { rows: profissionais } = await client.query(
			`SELECT p.id, p.nome, p.usuario_id, u.email
			   FROM profissionais p
			   LEFT JOIN usuarios u ON u.id = p.usuario_id
			  WHERE p.id = $1`,
			[profissionalId]
		);
		const prof = profissionais[0];
		if (!prof) {
			await client.query('ROLLBACK');
			return { erro: 'Profissional não encontrado.', status: 404 };
		}
		if (prof.usuario_id === clienteId) {
			await client.query('ROLLBACK');
			return { erro: 'Você não pode pedir orçamento para si mesmo.', status: 400 };
		}

		const { rows: clientes } = await client.query(
			'SELECT nome, email, telefone FROM usuarios WHERE id = $1',
			[clienteId]
		);
		const cliente = clientes[0];
		remetenteNome = contatoNome || cliente.nome;

		const { rows } = await client.query(
			`INSERT INTO orcamentos
				(cliente_id, profissional_id, servico, mensagem, valor_estimado,
				 contato_nome, contato_email, contato_telefone)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
			 RETURNING id, status, criado_em`,
			[
				clienteId,
				profissionalId,
				servico,
				mensagem,
				valorEstimado,
				contatoNome || null,
				contatoEmail || null,
				contatoTelefone || null
			]
		);
		criado = rows[0];

		if (prof.usuario_id) {
			await client.query(
				`INSERT INTO notificacoes (usuario_id, tipo, orcamento_id, titulo, texto)
				 VALUES ($1, 'orcamento_novo', $2, $3, $4)`,
				[
					prof.usuario_id,
					criado.id,
					`Novo pedido de orçamento de ${remetenteNome ?? 'um cliente'}`,
					`${servico}: ${mensagem.slice(0, 140)}`
				]
			);
			destinatario = { email: prof.email, nome: prof.nome, usuarioId: prof.usuario_id };
		}

		await client.query('COMMIT');
	} catch (err) {
		await client.query('ROLLBACK').catch(() => {});
		console.error('Falha ao criar orçamento:', err);
		return { erro: 'Não foi possível enviar o pedido. Tente de novo.', status: 500 };
	} finally {
		client.release();
	}

	if (destinatario?.email) {
		const valor = valorEstimado != null ? `Valor estimado: R$ ${valorEstimado.toFixed(2)}\n` : '';
		enviarEmail({
			para: destinatario.email,
			assunto: `Novo pedido de orçamento — ${servico}`,
			texto: [
				`Olá, ${destinatario.nome.split(' ')[0]}!`,
				'',
				`Você recebeu um novo pedido de orçamento de ${remetenteNome ?? 'um cliente'}.`,
				`Serviço: ${servico}`,
				valor,
				mensagem,
				'',
				'Abra o Talentoo em "Cotações" para responder.'
			].join('\n')
		}).catch((err) => console.error('Falha ao avisar por e-mail:', err));
	}

	return { orcamento: criado };
}

/**
 * Pedidos enviados pelo cliente.
 * @param {string} usuarioId
 */
export async function listarEnviados(usuarioId) {
	const { rows } = await db().query(
		`SELECT o.id, o.servico, o.mensagem, o.valor_estimado, o.status, o.motivo_recusa,
		        o.criado_em, o.respondido_em,
		        p.nome AS profissional_nome, p.slug AS profissional_slug,
		        ci.nome || ' - ' || ci.uf AS profissional_cidade
		   FROM orcamentos o
		   JOIN profissionais p ON p.id = o.profissional_id
		   JOIN cidades ci ON ci.slug = p.cidade_slug
		  WHERE o.cliente_id = $1
		  ORDER BY o.criado_em DESC
		  LIMIT 100`,
		[usuarioId]
	);
	return rows.map((r) => ({ ...r, valor_estimado: numeroOuNulo(r.valor_estimado) }));
}

/**
 * Pedidos recebidos pelo profissional.
 * @param {string} usuarioId
 */
export async function listarRecebidos(usuarioId) {
	const { rows } = await db().query(
		`SELECT o.id, o.servico, o.mensagem, o.valor_estimado, o.status, o.motivo_recusa,
		        o.criado_em, o.respondido_em,
		        COALESCE(o.contato_nome, u.nome) AS cliente_nome,
		        COALESCE(o.contato_email, u.email) AS cliente_email,
		        COALESCE(o.contato_telefone, u.telefone) AS cliente_telefone
		   FROM orcamentos o
		   JOIN profissionais p ON p.id = o.profissional_id
		   JOIN usuarios u ON u.id = o.cliente_id
		  WHERE p.usuario_id = $1
		  ORDER BY o.criado_em DESC
		  LIMIT 100`,
		[usuarioId]
	);
	return rows.map((r) => ({ ...r, valor_estimado: numeroOuNulo(r.valor_estimado) }));
}

const STATUS_POR_ACAO = /** @type {Record<string, string>} */ ({
	aceitar: 'aceito',
	recusar: 'recusado',
	cancelar: 'cancelado'
});

/**
 * Aceita, recusa ou cancela um orçamento (só quem participa pode).
 * @param {{ orcamentoId: number, usuarioId: string, acao: 'aceitar' | 'recusar' | 'cancelar', motivo?: string }} dados
 * @returns {Promise<{ erro?: string, status?: number, novoStatus?: string }>}
 */
export async function responderOrcamento({ orcamentoId, usuarioId, acao, motivo = '' }) {
	const novoStatus = STATUS_POR_ACAO[acao];
	if (!novoStatus) return { erro: 'Ação inválida.', status: 400 };

	const client = await db().connect();
	try {
		await client.query('BEGIN');

		const { rows } = await client.query(
			`SELECT o.id, o.status, o.cliente_id, o.profissional_id, o.servico,
			        p.usuario_id AS profissional_usuario,
			        cl.nome AS cliente_nome, cl.email AS cliente_email, cl.telefone AS cliente_telefone,
			        pr.nome AS profissional_nome, pu.email AS profissional_email
			   FROM orcamentos o
			   JOIN profissionais p ON p.id = o.profissional_id
			   JOIN usuarios cl ON cl.id = o.cliente_id
			   LEFT JOIN usuarios pu ON pu.id = p.usuario_id
			   LEFT JOIN profissionais pr ON pr.id = o.profissional_id
			  WHERE o.id = $1`,
			[orcamentoId]
		);
		const orc = rows[0];
		if (!orc) {
			await client.query('ROLLBACK');
			return { erro: 'Pedido não encontrado.', status: 404 };
		}
		if (['aceito', 'recusado', 'cancelado'].includes(orc.status)) {
			await client.query('ROLLBACK');
			return { erro: 'Este pedido já foi encerrado.', status: 409 };
		}

		const ehCliente = orc.cliente_id === usuarioId;
		const ehProfissional = orc.profissional_usuario === usuarioId;
		if (acao === 'cancelar' ? !ehCliente : !ehProfissional) {
			await client.query('ROLLBACK');
			return { erro: 'Você não pode fazer isso neste pedido.', status: 403 };
		}

		const motivoLimpo = novoStatus === 'recusado' ? motivo.trim().slice(0, 500) : null;
		await client.query(
			`UPDATE orcamentos
			    SET status = $2,
			        motivo_recusa = $3,
			        respondido_em = CASE WHEN $2 IN ('aceito', 'recusado') THEN now() ELSE respondido_em END
			  WHERE id = $1`,
			[orcamentoId, novoStatus, motivoLimpo || null]
		);

		// Quem não fez a ação recebe a notificação.
		const destinoId = acao === 'cancelar' ? orc.profissional_usuario : orc.cliente_id;
		const tipo =
			novoStatus === 'aceito'
				? 'orcamento_aceito'
				: novoStatus === 'recusado'
					? 'orcamento_recusado'
					: 'orcamento_cancelado';
		const titulo =
			novoStatus === 'aceito'
				? `Orçamento aceito por ${orc.profissional_nome}`
				: novoStatus === 'recusado'
					? `Orçamento recusado por ${orc.profissional_nome}`
					: `Pedido cancelado por ${orc.cliente_nome}`;

		if (destinoId) {
			await client.query(
				`INSERT INTO notificacoes (usuario_id, tipo, orcamento_id, titulo, texto)
				 VALUES ($1, $2, $3, $4, $5)`,
				[
					destinoId,
					tipo,
					orcamentoId,
					titulo,
					motivoLimpo ? `${orc.servico} — motivo: ${motivoLimpo}` : orc.servico
				]
			);
		}

		await client.query('COMMIT');

		const destinoEmail = acao === 'cancelar' ? orc.profissional_email : orc.cliente_email;
		if (destinoEmail) {
			enviarEmail({
				para: destinoEmail,
				assunto: titulo,
				texto: [
					`${titulo}.`,
					`Serviço: ${orc.servico}`,
					motivoLimpo ? `Motivo: ${motivoLimpo}` : '',
					'',
					'Abra o Talentoo para ver os detalhes.'
				].join('\n')
			}).catch((err) => console.error('Falha ao avisar por e-mail:', err));
		}

		return { novoStatus };
	} catch (err) {
		await client.query('ROLLBACK').catch(() => {});
		console.error('Falha ao responder orçamento:', err);
		return { erro: 'Não foi possível salvar. Tente de novo.', status: 500 };
	} finally {
		client.release();
	}
}

/** @param {string} usuarioId */
export async function listarNotificacoes(usuarioId) {
	const { rows } = await db().query(
		`SELECT id, tipo, orcamento_id, titulo, texto, lida_em, criado_em
		   FROM notificacoes
		  WHERE usuario_id = $1
		  ORDER BY criado_em DESC
		  LIMIT 30`,
		[usuarioId]
	);
	return rows;
}

/**
 * Marca uma notificação (ou todas) como lida.
 * @param {string} usuarioId
 * @param {number | null} id
 */
export async function marcarNotificacoesLidas(usuarioId, id = null) {
	if (id) {
		await db().query(
			'UPDATE notificacoes SET lida_em = now() WHERE id = $1 AND usuario_id = $2 AND lida_em IS NULL',
			[id, usuarioId]
		);
	} else {
		await db().query(
			'UPDATE notificacoes SET lida_em = now() WHERE usuario_id = $1 AND lida_em IS NULL',
			[usuarioId]
		);
	}
}
