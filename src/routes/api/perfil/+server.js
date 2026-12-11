// Dados do perfil: ler o que pode ser editado e salvar as alterações.

import { json } from '@sveltejs/kit';
import { db } from '#lib/server/db.js';
import { garantirPerfilProfissional } from '#lib/server/conta.js';
import * as v from '#lib/validacao.js';

export const prerender = false;

/**
 * Junta a conta com o perfil profissional (quando existir).
 * @param {import('pg').PoolClient | import('pg').Pool} client
 * @param {string} usuarioId
 */
async function carregarPerfil(client, usuarioId) {
	const { rows } = await client.query(
		`SELECT u.id, u.nome, u.email, u.avatar_url, u.telefone, u.cidade,
		        u.tipo, u.tipo_escolhido, u.email_verificado,
		        u.senha_hash IS NOT NULL AS tem_senha,
		        EXISTS (SELECT 1 FROM contas_google c WHERE c.usuario_id = u.id) AS google
		   FROM usuarios u
		  WHERE u.id = $1`,
		[usuarioId]
	);

	const conta = rows[0];
	if (!conta) return null;

	const { rows: perfil } = await client.query(
		`SELECT p.id, p.slug, p.sobre, p.servicos, p.categoria_slug, p.experiencia, p.disponibilidade,
		        p.cidade_slug, c.nome || ' - ' || c.uf AS cidade
		   FROM profissionais p
		   JOIN cidades c ON c.slug = p.cidade_slug
		  WHERE p.usuario_id = $1`,
		[usuarioId]
	);

	const { rows: catalogo } = await client.query(
		'SELECT slug, nome, categoria_slug FROM profissoes ORDER BY nome'
	);

	let escolhidas = [];
	if (perfil[0]) {
		const { rows } = await client.query(
			`SELECT p.slug, p.nome
			   FROM profissionais_profissoes pp
			   JOIN profissoes p ON p.slug = pp.profissao_slug
			  WHERE pp.profissional_id = $1
			  ORDER BY p.nome`,
			[perfil[0].id]
		);
		escolhidas = rows;
	}

	return {
		usuario: {
			id: conta.id,
			nome: conta.nome,
			email: conta.email,
			avatar_url: conta.avatar_url,
			telefone: conta.telefone,
			cidade: conta.cidade,
			tipo: conta.tipo,
			tipo_escolhido: conta.tipo_escolhido,
			email_verificado: conta.email_verificado
		},
		tem_senha: conta.tem_senha,
		google: conta.google,
		profissoes: catalogo,
		profissional: perfil[0] ? { ...perfil[0], profissoes: escolhidas } : null
	};
}

export async function GET({ locals }) {
	if (!locals.usuario) {
		return json({ erro: 'Entre na sua conta para ver o perfil.' }, { status: 401 });
	}

	const dados = await carregarPerfil(db(), locals.usuario.id);
	if (!dados) return json({ erro: 'Conta não encontrada.' }, { status: 404 });
	return json(dados);
}

export async function POST({ request, locals }) {
	if (!locals.usuario) {
		return json({ erro: 'Entre na sua conta para alterar o perfil.' }, { status: 401 });
	}

	let corpo;
	try {
		corpo = await request.json();
	} catch {
		return json({ erro: 'Pedido inválido.' }, { status: 400 });
	}

	const nome = String(corpo?.nome ?? '').trim();
	const telefone = String(corpo?.telefone ?? '').trim();
	const cidade = String(corpo?.cidade ?? '').trim();
	const cidadeAtendimento = String(corpo?.cidade_atendimento ?? cidade).trim();
	const sobre = String(corpo?.sobre ?? '').trim();
	const categoria = String(corpo?.categoria ?? '').trim();
	const experiencia = String(corpo?.experiencia ?? '').trim();
	const disponibilidade = String(corpo?.disponibilidade ?? '').trim();
	const profissoes = Array.isArray(corpo?.profissoes)
		? [...new Set(corpo.profissoes.map((/** @type {unknown} */ slug) => String(slug)))]
		: [];
	/** @type {string[]} */
	const servicos = Array.isArray(corpo?.servicos)
		? corpo.servicos
				.map((/** @type {unknown} */ item) => String(item).trim())
				.filter(Boolean)
				.slice(0, 10)
		: /** @type {string[]} */ ([]);

	if (profissoes.length > 4) {
		return json({ erro: 'Escolha no máximo 4 profissões.' }, { status: 400 });
	}
	if (servicos.some((item) => item.length > 80)) {
		return json({ erro: 'Cada serviço pode ter no máximo 80 caracteres.' }, { status: 400 });
	}

	const erros = {
		nome: v.nome(nome),
		telefone: v.telefone(telefone, { opcional: true })
	};
	if (v.listaDeErros(erros).length) {
		return json({ erro: 'Confira os dados.', campos: erros }, { status: 400 });
	}
	if (sobre.length > 600) {
		return json(
			{
				erro: 'A biografia pode ter no máximo 600 caracteres.',
				campos: { sobre: 'Texto muito longo' }
			},
			{ status: 400 }
		);
	}

	const profissional = locals.usuario.tipo === 'profissional';
	const client = await db().connect();

	try {
		await client.query('BEGIN');

		await client.query('UPDATE usuarios SET nome = $2, telefone = $3, cidade = $4 WHERE id = $1', [
			locals.usuario.id,
			nome,
			telefone || null,
			cidade || null
		]);

		if (profissional) {
			const resultado = await garantirPerfilProfissional(client, {
				usuarioId: locals.usuario.id,
				nome,
				categoria,
				cidade: cidadeAtendimento,
				experiencia
			});
			if (resultado.erro) {
				await client.query('ROLLBACK');
				return json(
					{
						erro: resultado.erro,
						campos: { [resultado.campo ?? 'categoria']: resultado.erro }
					},
					{ status: 400 }
				);
			}

			await client.query(
				`UPDATE profissionais
				    SET sobre = $2,
				        servicos = $4::text[],
				        disponibilidade = CASE WHEN $3 IN ('imediata', 'semana', 'mes') THEN $3 ELSE disponibilidade END
				  WHERE usuario_id = $1`,
				[locals.usuario.id, sobre || null, disponibilidade, servicos]
			);

			if (profissoes.length) {
				const { rows } = await client.query(
					'SELECT slug FROM profissoes WHERE slug = ANY($1::text[])',
					[profissoes]
				);
				if (rows.length !== profissoes.length) {
					await client.query('ROLLBACK');
					return json({ erro: 'Uma das profissões escolhidas não existe.' }, { status: 400 });
				}
			}

			const { rows: eu } = await client.query(
				'SELECT id FROM profissionais WHERE usuario_id = $1',
				[locals.usuario.id]
			);
			await client.query('DELETE FROM profissionais_profissoes WHERE profissional_id = $1', [
				eu[0].id
			]);
			for (const slug of profissoes) {
				await client.query(
					'INSERT INTO profissionais_profissoes (profissional_id, profissao_slug) VALUES ($1, $2)',
					[eu[0].id, slug]
				);
			}
		}

		const dados = await carregarPerfil(client, locals.usuario.id);
		await client.query('COMMIT');

		return json({
			...dados,
			usuario: { ...dados?.usuario, tipo_escolhido: true }
		});
	} catch (err) {
		await client.query('ROLLBACK').catch(() => {});
		console.error('Falha ao salvar o perfil:', err);
		return json({ erro: 'Não foi possível salvar. Tente de novo.' }, { status: 500 });
	} finally {
		client.release();
	}
}
