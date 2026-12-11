// Inicia o login com Google: gera state + PKCE e manda para a tela do Google.

import { redirect } from '@sveltejs/kit';
import { createHash, randomBytes } from 'node:crypto';
import { urlConsentimento, urlDeRetorno } from '#lib/server/google.js';

export const prerender = false;

const DEZ_MINUTOS = 60 * 10;

/** @param {string} texto */
function desafioPkce(texto) {
	return createHash('sha256').update(texto).digest('base64url');
}

export async function GET({ url, cookies }) {
	const state = randomBytes(16).toString('base64url');
	const codeVerifier = randomBytes(32).toString('base64url');
	const redirectUri = urlDeRetorno(url.origin);

	const seguro = url.protocol === 'https:';

	const opcoes = {
		path: '/',
		httpOnly: true,
		sameSite: /** @type {const} */ ('lax'),
		secure: seguro,
		maxAge: DEZ_MINUTOS
	};

	cookies.set('oauth_state', state, opcoes);
	cookies.set('oauth_verifier', codeVerifier, opcoes);

	const destino = url.searchParams.get('proximo') ?? '';
	if (/^\/[a-z0-9\-/]*(\?[^#]*)?$/i.test(destino) && !destino.startsWith('//')) {
		cookies.set('oauth_proximo', destino, opcoes);
	} else {
		cookies.delete('oauth_proximo', { path: '/' });
	}

	redirect(
		302,
		urlConsentimento({ state, codeChallenge: desafioPkce(codeVerifier), redirectUri }),
		{ external: true }
	);
}
