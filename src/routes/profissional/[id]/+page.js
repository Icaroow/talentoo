import { error } from '@sveltejs/kit';
import { getProfissional, profissionais } from '#lib/data/profissionais.js';

/** Gera uma página estática para cada profissional. */
export function entries() {
	return profissionais.map((p) => ({ id: String(p.id) }));
}

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
	const profissional = getProfissional(params.id);
	if (!profissional) error(404, 'Profissional não encontrado');
	return { profissional };
}
