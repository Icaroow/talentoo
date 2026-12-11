// Cria os profissionais usados nos testes e2e antes da suíte rodar.

import pg from 'pg';
import { FIXTURES } from './fixtures-profissionais.js';

const CONEXAO = process.env.DATABASE_URL ?? 'postgresql://talentoo:123@127.0.0.1:5432/talentoo';

export default async function globalSetup() {
	const client = new pg.Client({ connectionString: CONEXAO });
	await client.connect();

	try {
		for (const f of FIXTURES) {
			await client.query(
				`INSERT INTO profissionais
					(id, slug, nome, categoria_slug, cidade_slug, nota, total_avaliacoes,
					 resumo, sobre, disponibilidade, experiencia)
				 OVERRIDING SYSTEM VALUE
				 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
				 ON CONFLICT (id) DO UPDATE SET
					nome = EXCLUDED.nome,
					categoria_slug = EXCLUDED.categoria_slug,
					cidade_slug = EXCLUDED.cidade_slug,
					nota = EXCLUDED.nota,
					total_avaliacoes = EXCLUDED.total_avaliacoes,
					resumo = EXCLUDED.resumo,
					sobre = EXCLUDED.sobre,
					disponibilidade = EXCLUDED.disponibilidade,
					experiencia = EXCLUDED.experiencia`,
				[
					f.id,
					`e2e-${f.id}`,
					f.nome,
					f.categoria,
					f.cidade,
					f.nota,
					f.avaliacoes,
					f.resumo,
					f.sobre,
					f.disponibilidade,
					f.experiencia
				]
			);

			await client.query('DELETE FROM profissionais_profissoes WHERE profissional_id = $1', [f.id]);
			for (const slug of f.profissoes) {
				await client.query(
					'INSERT INTO profissionais_profissoes (profissional_id, profissao_slug) VALUES ($1, $2)',
					[f.id, slug]
				);
			}
		}
	} finally {
		await client.end();
	}
}
