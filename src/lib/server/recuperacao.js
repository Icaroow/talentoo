// Códigos de recuperação de senha (6 dígitos).

import { randomInt } from 'node:crypto';
import { conferirSenha, gerarHash } from './senha.js';

export const VALIDADE_MINUTOS = 15;
export const MAX_TENTATIVAS = 5;

/** Código numérico de 6 dígitos, com zeros à esquerda. */
export function gerarCodigo() {
	return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

/** @param {string} codigo */
export function hashCodigo(codigo) {
	return gerarHash(codigo);
}

/**
 * @param {string} codigo
 * @param {string} hash
 */
export function conferirCodigo(codigo, hash) {
	return conferirSenha(codigo, hash);
}

/** @param {string} codigo */
export function formatoValido(codigo) {
	return /^\d{6}$/.test(codigo);
}
