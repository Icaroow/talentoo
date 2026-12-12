import { describe, expect, it } from 'vitest';
import { conferirCodigo, formatoValido, gerarCodigo, hashCodigo } from './recuperacao.js';

describe('recuperação de senha', () => {
	it('gera sempre 6 dígitos', () => {
		for (let i = 0; i < 50; i++) {
			const codigo = gerarCodigo();
			expect(codigo).toMatch(/^\d{6}$/);
			expect(formatoValido(codigo)).toBe(true);
		}
	});

	it('aceita só o código que gerou o hash', () => {
		const codigo = gerarCodigo();
		const hash = hashCodigo(codigo);
		expect(conferirCodigo(codigo, hash)).toBe(true);
		expect(conferirCodigo(codigo === '000000' ? '111111' : '000000', hash)).toBe(false);
	});

	it('rejeita formatos estranhos', () => {
		expect(formatoValido('12345')).toBe(false);
		expect(formatoValido('1234567')).toBe(false);
		expect(formatoValido('12a456')).toBe(false);
		expect(conferirCodigo('123456', 'nao-e-hash')).toBe(false);
	});
});
