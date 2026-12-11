// Lista pública de profissionais cadastrados (usada pela busca).

import { json } from '@sveltejs/kit';
import { listarProfissionais } from '#lib/server/profissionais.js';

export const prerender = false;

export async function GET() {
	try {
		return json({ profissionais: await listarProfissionais() });
	} catch (err) {
		console.error('Falha ao listar profissionais:', err);
		return json({ erro: 'Não foi possível carregar os profissionais.' }, { status: 500 });
	}
}
