// Integração com o Google (OAuth 2.0 / OpenID Connect).
//
// Variáveis de ambiente necessárias (veja .env.example):
//   GOOGLE_CLIENT_ID
//   GOOGLE_CLIENT_SECRET
//   GOOGLE_REDIRECT_URI   (opcional; por padrão <origem>/api/auth/google/callback)

import { OAuth2Client } from 'google-auth-library';
import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI } from '$app/env/private';
import { dev } from '$app/env';

export const ESCOPOS = ['openid', 'email', 'profile'];

/** @returns {{ clientId: string, clientSecret: string }} */
function credenciais() {
	const clientId = GOOGLE_CLIENT_ID;
	const clientSecret = GOOGLE_CLIENT_SECRET;

	if (!clientId || !clientSecret) {
		throw new Error(
			'Login com Google não configurado: defina GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET no .env'
		);
	}
	return { clientId, clientSecret };
}

/** @param {string} redirectUri */
export function clienteOAuth(redirectUri) {
	const { clientId, clientSecret } = credenciais();
	return new OAuth2Client({ clientId, clientSecret, redirectUri });
}

/** @param {URL | string} origem */
export function urlDeRetorno(origem) {
	return GOOGLE_REDIRECT_URI ?? new URL('/api/auth/google/callback', origem).toString();
}

/**
 * Monta a URL da tela de consentimento do Google.
 * @param {{ state: string, codeChallenge: string, redirectUri: string }} params
 */
export function urlConsentimento({ state, codeChallenge, redirectUri }) {
	const { clientId } = credenciais();
	const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');

	url.searchParams.set('client_id', clientId);
	url.searchParams.set('redirect_uri', redirectUri);
	url.searchParams.set('response_type', 'code');
	url.searchParams.set('scope', ESCOPOS.join(' '));
	url.searchParams.set('state', state);
	url.searchParams.set('code_challenge', codeChallenge);
	url.searchParams.set('code_challenge_method', 'S256');
	url.searchParams.set('access_type', 'online');
	url.searchParams.set('include_granted_scopes', 'true');
	// Deixa a pessoa escolher a conta em vez de entrar direto na última usada.
	if (!dev) url.searchParams.set('prompt', 'select_account');

	return url.toString();
}

/**
 * @typedef {Object} DadosGoogle
 * @property {string} sub
 * @property {string} email
 * @property {boolean} emailVerificado
 * @property {string} nome
 * @property {string | null} avatarUrl
 * @property {string | null} locale
 * @property {string | null} dominioHosted
 */

/**
 * Troca o `code` pelos tokens e valida o id_token devolvido pelo Google.
 * @param {{ code: string, redirectUri: string, codeVerifier: string }} params
 * @returns {Promise<DadosGoogle>}
 */
export async function trocarCodigoPorUsuario({ code, redirectUri, codeVerifier }) {
	const client = clienteOAuth(redirectUri);
	const { tokens } = await client.getToken({ code, codeVerifier, redirect_uri: redirectUri });

	if (!tokens.id_token) throw new Error('O Google não devolveu um id_token.');

	const ticket = await client.verifyIdToken({
		idToken: tokens.id_token,
		audience: credenciais().clientId
	});

	const dados = ticket.getPayload();
	if (!dados?.sub || !dados.email) {
		throw new Error('id_token sem as informações mínimas (sub/email).');
	}
	if (dados.email_verified !== true) {
		throw new Error('A conta Google não tem e-mail verificado.');
	}

	return {
		sub: dados.sub,
		email: dados.email,
		emailVerificado: true,
		nome: dados.name?.trim() || dados.email.split('@')[0],
		avatarUrl: dados.picture ?? null,
		locale: dados.locale ?? null,
		dominioHosted: /** @type {any} */ (dados).hd ?? null
	};
}
