// Remove os profissionais criados só para os testes e2e.

import pg from 'pg';
import { FIXTURES } from './fixtures-profissionais.js';

const CONEXAO = process.env.DATABASE_URL ?? 'postgresql://talentoo:123@127.0.0.1:5432/talentoo';

export default async function globalTeardown() {
	const client = new pg.Client({ connectionString: CONEXAO });
	await client.connect();

	try {
		await client.query('DELETE FROM profissionais WHERE id = ANY($1::bigint[])', [
			FIXTURES.map((f) => f.id)
		]);
	} finally {
		await client.end();
	}
}
