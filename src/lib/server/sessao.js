// Sessões de login.
//
// O navegador recebe um token aleatório no cookie `talentoo_sessao`. No banco
// fica só o SHA-256 desse token, então um vazamento da tabela `sessoes` não
// permite entrar como ninguém.

import { createHash, randomBytes } from 'node:crypto';
import { consultar } from './db.js';

export const COOKIE_SESSAO = 'talentoo_sessao';

const DURACAO_LEMBRAR = 30 * 24 * 60 * 60; // 30 dias (em segundos)
const DURACAO_PADRAO = 12 * 60 * 60; // 12 horas (em segundos)

/**
 * @typedef {Object} UsuarioSessao
 * @property {string} id
 * @property {string} nome
 * @property {string} email
 * @property {boolean} email_verificado
 * @property {string | null} avatar_url
 * @property {string | null} telefone
 * @property {string} tipo
 * @property {boolean} tipo_escolhido
 */

/** @param {string} token */
function hashToken(token) {
	return createHash('sha256').update(token).digest('hex');
}

/**
 * Cria uma sessão e devolve o token que deve ir para o cookie.
 * @param {Object} dados
 * @param {string} dados.usuarioId
 * @param {boolean} [dados.lembrar]
 * @param {string | null} [dados.userAgent]
 * @param {string | null} [dados.ip]
 * @returns {Promise<{ token: string, maxAge: number }>}
 */
export async function criarSessao({ usuarioId, lembrar = false, userAgent = null, ip = null }) {
	const token = randomBytes(32).toString('base64url');
	const maxAge = lembrar ? DURACAO_LEMBRAR : DURACAO_PADRAO;

	await consultar(
		`INSERT INTO sessoes (token_hash, usuario_id, expira_em, user_agent, ip)
		 VALUES ($1, $2, now() + make_interval(secs => $3), $4, $5)`,
		[hashToken(token), usuarioId, maxAge, userAgent, ip]
	);

	return { token, maxAge };
}

/**
 * Devolve o usuário dono de um token válido, ou null.
 * Atualiza `ultimo_acesso_em` sem bloquear a resposta em caso de erro.
 * @param {string | undefined} token
 * @returns {Promise<UsuarioSessao | null>}
 */
export async function lerSessao(token) {
	if (!token) return null;

	try {
		const { rows } = await consultar(
			`SELECT u.id, u.nome, u.email, u.email_verificado, u.avatar_url, u.telefone, u.tipo, u.tipo_escolhido
			   FROM sessoes s
			   JOIN usuarios u ON u.id = s.usuario_id
			  WHERE s.token_hash = $1
			    AND s.expira_em > now()`,
			[hashToken(token)]
		);

		const usuario = rows[0];
		if (!usuario) return null;

		consultar('UPDATE sessoes SET ultimo_acesso_em = now() WHERE token_hash = $1', [
			hashToken(token)
		]).catch(() => {});

		return usuario;
	} catch (err) {
		console.error('Falha ao ler sessão:', err);
		return null;
	}
}

/** @param {string | undefined} token */
export async function destruirSessao(token) {
	if (!token) return;
	try {
		await consultar('DELETE FROM sessoes WHERE token_hash = $1', [hashToken(token)]);
	} catch (err) {
		console.error('Falha ao encerrar sessão:', err);
	}
}

/** Remove sessões já expiradas (chamado de vez em quando, não a cada login). */
export async function limparSessoesExpiradas() {
	try {
		await consultar('DELETE FROM sessoes WHERE expira_em <= now()');
	} catch {
		/* não é crítico */
	}
}

/**
 * Registra um evento de autenticação na trilha de auditoria.
 * @param {{ tipo: string, email?: string | null, usuarioId?: string | null, ip?: string | null, userAgent?: string | null, detalhe?: string | null }} evento
 */
export async function registrarEvento({
	tipo,
	email = null,
	usuarioId = null,
	ip = null,
	userAgent = null,
	detalhe = null
}) {
	try {
		await consultar(
			`INSERT INTO eventos_auth (tipo, email, usuario_id, ip, user_agent, detalhe)
			 VALUES ($1, $2, $3, $4, $5, $6)`,
			[tipo, email, usuarioId, ip, userAgent, detalhe]
		);
	} catch (err) {
		console.error('Falha ao registrar evento de autenticação:', err);
	}
}

/**
 * Opções do cookie de sessão.
 * @param {number} maxAge
 * @param {boolean} seguro
 */
export function opcoesCookie(maxAge, seguro) {
	return {
		path: '/',
		httpOnly: true,
		sameSite: /** @type {const} */ ('lax'),
		secure: seguro,
		maxAge
	};
}
