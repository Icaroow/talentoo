// Hash de senha com scrypt (embutido no Node, sem dependência extra).
//
// Formato guardado no banco:  scrypt$<salt em base64>$<hash em base64>
// Parâmetros fixos no topo para poder aumentar o custo no futuro.

import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const TAMANHO_SALT = 16;
const TAMANHO_HASH = 64;
const CUSTO = { N: 16384, r: 8, p: 1 };

/**
 * Gera o hash de uma senha.
 * @param {string} senha
 * @returns {string}
 */
export function gerarHash(senha) {
	const salt = randomBytes(TAMANHO_SALT);
	const hash = scryptSync(senha, salt, TAMANHO_HASH, CUSTO);
	return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

/**
 * Confere a senha contra o hash guardado. Nunca lança: retorna false se o
 * formato estiver estranho.
 * @param {string} senha
 * @param {string | null | undefined} guardado
 * @returns {boolean}
 */
export function conferirSenha(senha, guardado) {
	if (!guardado?.startsWith('scrypt$')) return false;
	const [, saltB64, hashB64] = guardado.split('$');
	try {
		const salt = Buffer.from(saltB64, 'base64');
		const esperado = Buffer.from(hashB64, 'base64');
		const calculado = scryptSync(senha, salt, esperado.length, CUSTO);
		return esperado.length === calculado.length && timingSafeEqual(esperado, calculado);
	} catch {
		return false;
	}
}
