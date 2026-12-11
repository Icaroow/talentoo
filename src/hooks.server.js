// Carrega o usuário da sessão em toda requisição, para as rotas do servidor
// usarem `locals.usuario` sem repetir a consulta.

import { lerSessao, COOKIE_SESSAO } from '#lib/server/sessao.js';

export async function handle({ event, resolve }) {
	event.locals.usuario = await lerSessao(event.cookies.get(COOKIE_SESSAO));
	return resolve(event);
}
