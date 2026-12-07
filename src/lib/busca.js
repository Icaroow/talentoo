// Regras de busca, filtro e ordenação. Funções puras: fáceis de testar (busca.spec.js).

/** Remove acentos e põe em minúsculas: "Fotógrafa" -> "fotografa". */
export function normalizar(/** @type {unknown} */ valor) {
	return String(valor ?? '')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.trim();
}

/**
 * @typedef {Object} FiltrosProfissionais
 * @property {string} [termo]
 * @property {string} [cidade]
 * @property {string} [categoria]
 * @property {number} [notaMinima]
 * @property {string[]} [experiencia]
 * @property {string[]} [disponibilidade]
 * @property {'relevancia'|'nota'|'experiencia'|'recentes'} [ordem]
 */

/** @type {Record<string, number>} */
const ORDEM_EXPERIENCIA = { '0-1': 0, '1-3': 1, '3-5': 2, '5-10': 3, '10+': 4 };

/**
 * @param {import('./data/profissionais.js').Profissional[]} lista
 * @param {FiltrosProfissionais} filtros
 */
export function filtrarProfissionais(lista, filtros) {
	const termo = normalizar(filtros.termo);
	const cidade = normalizar(filtros.cidade);
	const experiencia = filtros.experiencia ?? [];
	const disponibilidade = filtros.disponibilidade ?? [];

	const resultado = lista.filter((p) => {
		if (termo) {
			const texto = normalizar([p.name, p.category, p.summary, ...p.tags, ...p.skills].join(' '));
			if (!texto.includes(termo)) return false;
		}
		if (cidade && !normalizar(p.location).includes(cidade)) return false;
		if (filtros.categoria && p.categorySlug !== filtros.categoria) return false;
		if (filtros.notaMinima && p.rating < filtros.notaMinima) return false;
		if (experiencia.length && !experiencia.includes(p.experience)) return false;
		if (disponibilidade.length && !disponibilidade.includes(p.availability)) return false;
		return true;
	});

	switch (filtros.ordem) {
		case 'nota':
			return resultado.sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
		case 'experiencia':
			return resultado.sort(
				(a, b) => ORDEM_EXPERIENCIA[b.experience] - ORDEM_EXPERIENCIA[a.experience]
			);
		case 'recentes':
			return resultado.sort((a, b) => b.id - a.id);
		default:
			return resultado.sort((a, b) => a.id - b.id);
	}
}

/**
 * @typedef {Object} FiltrosSolicitacoes
 * @property {string} [termo]
 * @property {string} [categoria]
 * @property {string[]} [urgencia]
 * @property {string[]} [orcamento]
 * @property {'recentes'|'urgentes'|'orcamento'|'menos-propostas'} [ordem]
 */

/** @type {Record<string, number>} */
const PESO_URGENCIA = { high: 3, medium: 2, low: 1 };
/** @type {Record<string, number>} */
const PESO_ORCAMENTO = { '1000+': 4, '500-1000': 3, '100-500': 2, '0-100': 1, negociar: 0 };

/**
 * @param {import('./data/solicitacoes.js').Solicitacao[]} lista
 * @param {FiltrosSolicitacoes} filtros
 */
export function filtrarSolicitacoes(lista, filtros) {
	const termo = normalizar(filtros.termo);
	const urgencia = filtros.urgencia ?? [];
	const orcamento = filtros.orcamento ?? [];

	const resultado = lista.filter((s) => {
		if (termo) {
			const texto = normalizar([s.title, s.description, ...s.tags].join(' '));
			if (!texto.includes(termo)) return false;
		}
		if (filtros.categoria && s.categorySlug !== filtros.categoria) return false;
		if (urgencia.length && !urgencia.includes(s.urgency)) return false;
		if (orcamento.length && !orcamento.includes(s.budgetRange)) return false;
		return true;
	});

	switch (filtros.ordem) {
		case 'urgentes':
			return resultado.sort((a, b) => PESO_URGENCIA[b.urgency] - PESO_URGENCIA[a.urgency]);
		case 'orcamento':
			return resultado.sort(
				(a, b) => (PESO_ORCAMENTO[b.budgetRange] ?? 0) - (PESO_ORCAMENTO[a.budgetRange] ?? 0)
			);
		case 'menos-propostas':
			return resultado.sort((a, b) => a.proposalsCount - b.proposalsCount);
		default:
			return resultado.sort((a, b) => a.id - b.id);
	}
}

/** Nota no formato brasileiro: 4.8 -> "4,8" */
export function formatarNota(/** @type {number} */ nota) {
	return nota.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** Iniciais de um nome: "Carlos Silva" -> "CS" */
export function iniciais(/** @type {string} */ nome) {
	return nome
		.split(/\s+/)
		.filter(Boolean)
		.map((n) => n[0])
		.join('')
		.slice(0, 2)
		.toUpperCase();
}

/** Máscara de telefone: 94999998888 -> "(94) 99999-8888" */
export function mascararTelefone(/** @type {string} */ valor) {
	const d = valor.replace(/\D/g, '').slice(0, 11);
	if (d.length <= 2) return d;
	if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
	const meio = d.length === 11 ? 7 : 6;
	return `(${d.slice(0, 2)}) ${d.slice(2, meio)}-${d.slice(meio)}`;
}
