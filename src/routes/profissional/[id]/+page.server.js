// Perfil público de um profissional, lido do PostgreSQL.

import { error } from '@sveltejs/kit';
import { buscarProfissional } from '#lib/server/profissionais.js';

export const prerender = false;

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const id = Number(params.id);
	if (!Number.isInteger(id)) error(404, 'Profissional não encontrado');

	const profissional = await buscarProfissional(id);
	if (!profissional) error(404, 'Profissional não encontrado');

	return { profissional };
}
