// Diz quem está logado (ou null). Usado pelo front-end ao carregar a página.

import { json } from '@sveltejs/kit';

export const prerender = false;

export async function GET({ locals }) {
	return json({ usuario: locals.usuario ?? null });
}
