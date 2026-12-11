// Conexão com o PostgreSQL do Talentoo.
//
// A string de conexão vem de DATABASE_URL (arquivo .env em desenvolvimento e
// variável de ambiente em produção), declarada em src/env.js.

import pg from 'pg';
import { DATABASE_URL } from '$app/env/private';

/** @type {pg.Pool | undefined} */
let pool;

/** Pool compartilhado (uma conexão é reaproveitada entre requisições). */
export function db() {
	if (!pool) {
		pool = new pg.Pool({
			connectionString: DATABASE_URL,
			max: 10,
			idleTimeoutMillis: 30_000,
			connectionTimeoutMillis: 5_000
		});
	}
	return pool;
}

/**
 * Atalho para uma consulta.
 * @param {string} texto
 * @param {unknown[]} [valores]
 */
export function consultar(texto, valores) {
	return db().query(texto, valores);
}
