// Consultas públicas de profissionais (busca e perfil).

import { consultar } from './db.js';

/** Formata a data de cadastro como "Dezembro 2026". @param {Date | string} data */
function mesAno(data) {
	const texto = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(
		new Date(data)
	);
	return texto.charAt(0).toUpperCase() + texto.slice(1);
}

const CONSULTA_BASE = `
	SELECT p.id, p.nome, p.avatar, p.nota, p.total_avaliacoes, p.resumo, p.sobre, p.servicos,
	       p.disponibilidade, p.experiencia, p.criado_em,
	       u.avatar_url AS usuario_avatar,
	       c.slug  AS categoria_slug,
	       c.nome  AS categoria_nome,
	       ci.nome || ' - ' || ci.uf AS local,
	       COALESCE(array_agg(pr.nome ORDER BY pr.nome) FILTER (WHERE pr.nome IS NOT NULL), '{}') AS profissoes
	  FROM profissionais p
	  LEFT JOIN usuarios u ON u.id = p.usuario_id
	  JOIN categorias c  ON c.slug = p.categoria_slug
	  JOIN cidades ci    ON ci.slug = p.cidade_slug
	  LEFT JOIN profissionais_profissoes pp ON pp.profissional_id = p.id
	  LEFT JOIN profissoes pr ON pr.slug = pp.profissao_slug
`;

const AGRUPAMENTO = `
	 GROUP BY p.id, u.avatar_url, c.slug, c.nome, ci.nome, ci.uf
`;

/**
 * Corta um texto no limite, sem quebrar palavra, e põe reticências.
 * @param {string} texto
 * @param {number} limite
 */
function trecho(texto, limite) {
	const limpo = texto.replace(/\s+/g, ' ').trim();
	if (limpo.length <= limite) return limpo;
	const corte = limpo.slice(0, limite);
	const ultimoEspaco = corte.lastIndexOf(' ');
	return `${(ultimoEspaco > 40 ? corte.slice(0, ultimoEspaco) : corte).trim()}…`;
}

/**
 * Converte a linha do banco no formato usado pelos componentes do site.
 * @param {any} linha
 */
function paraProfissional(linha) {
	const profissoes = /** @type {string[]} */ (linha.profissoes ?? []);
	const resumo = linha.resumo || linha.sobre || `Profissional em ${linha.local}.`;
	const servicos = /** @type {string[]} */ (linha.servicos ?? []);
	const bio = linha.sobre ? trecho(linha.sobre, 160) : '';

	return {
		id: Number(linha.id),
		name: linha.nome,
		avatar: linha.avatar || linha.usuario_avatar || '',
		category: linha.categoria_nome,
		categorySlug: linha.categoria_slug,
		rating: Number(linha.nota),
		reviewsCount: Number(linha.total_avaliacoes),
		location: linha.local,
		experience: linha.experiencia ?? '',
		availability: linha.disponibilidade ?? '',
		memberSince: mesAno(linha.criado_em),
		summary: resumo,
		bio,
		tags: profissoes,
		about: linha.sobre || resumo,
		skills: profissoes,
		services: servicos,
		certifications: /** @type {string[]} */ ([]),
		portfolio: /** @type {{ caption: string }[]} */ ([]),
		reviews: /** @type {{ author: string, rating: number, date: string, text: string }[]} */ ([])
	};
}

/** Todos os profissionais, para a busca. */
export async function listarProfissionais() {
	const { rows } = await consultar(`${CONSULTA_BASE}${AGRUPAMENTO} ORDER BY p.id`);
	return rows.map(paraProfissional);
}

/**
 * Um profissional pelo id numérico, com as profissões.
 * @param {number} id
 */
export async function buscarProfissional(id) {
	const { rows } = await consultar(`${CONSULTA_BASE} WHERE p.id = $1${AGRUPAMENTO}`, [id]);
	return rows[0] ? paraProfissional(rows[0]) : null;
}
