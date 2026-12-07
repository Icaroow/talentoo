import { describe, expect, it } from 'vitest';
import {
	filtrarProfissionais,
	filtrarSolicitacoes,
	formatarNota,
	iniciais,
	mascararTelefone,
	normalizar
} from './busca.js';
import { profissionais } from './data/profissionais.js';
import { solicitacoes } from './data/solicitacoes.js';
import { categorias } from './data/catalogo.js';

describe('normalizar', () => {
	it('remove acentos e caixa', () => {
		expect(normalizar('  Fotógrafa ')).toBe('fotografa');
	});
});

describe('filtrarProfissionais', () => {
	it('sem filtros devolve todos em ordem de id', () => {
		const r = filtrarProfissionais(profissionais, {});
		expect(r).toHaveLength(profissionais.length);
		expect(r[0].id).toBe(1);
	});

	it('busca ignora acentos', () => {
		const nomes = filtrarProfissionais(profissionais, { termo: 'fotografa' }).map((p) => p.name);
		expect(nomes).toContain('Camila Rodrigues');
	});

	it('filtra por categoria (o eletricista está em manutenção)', () => {
		const nomes = filtrarProfissionais(profissionais, { categoria: 'manutencao' }).map(
			(p) => p.name
		);
		expect(nomes).toContain('Carlos Silva');
	});

	it('filtra por cidade', () => {
		const r = filtrarProfissionais(profissionais, { cidade: 'Curionópolis - PA' });
		expect(r.length).toBeGreaterThan(0);
		expect(r.every((p) => p.location === 'Curionópolis - PA')).toBe(true);
	});

	it('ordena por nota sem alterar a lista original', () => {
		const copia = profissionais.map((p) => p.id);
		const r = filtrarProfissionais(profissionais, { ordem: 'nota' });
		expect(r[0].rating).toBeGreaterThanOrEqual(r[r.length - 1].rating);
		expect(profissionais.map((p) => p.id)).toEqual(copia);
	});
});

describe('dados', () => {
	it('toda categoria usada por um profissional existe no catálogo', () => {
		const slugs = new Set(categorias.map((c) => c.slug));
		for (const p of profissionais) expect(slugs.has(p.categorySlug)).toBe(true);
	});

	it('ids de profissionais são únicos', () => {
		expect(new Set(profissionais.map((p) => p.id)).size).toBe(profissionais.length);
	});
});

describe('filtrarSolicitacoes', () => {
	it('filtra por urgência', () => {
		const r = filtrarSolicitacoes(solicitacoes, { urgencia: ['high'] });
		expect(r.every((s) => s.urgency === 'high')).toBe(true);
	});
});

describe('formatação', () => {
	it('nota com vírgula', () => expect(formatarNota(4.8)).toBe('4,8'));
	it('iniciais', () => expect(iniciais('Carlos Silva')).toBe('CS'));
	it('telefone celular', () => expect(mascararTelefone('94999998888')).toBe('(94) 99999-8888'));
	it('telefone fixo', () => expect(mascararTelefone('9433461234')).toBe('(94) 3346-1234'));
});
