// Listas fixas usadas em filtros e formulários. Um lugar só para não divergirem.

/**
 * Categorias de serviço. `icon` é o nome do ícone em src/lib/components/Icon.svelte.
 * @type {{ slug: string, nome: string, curto: string, icon: import('#lib/components/Icon.svelte').IconName }[]}
 */
export const categorias = [
	{ slug: 'construcao', nome: 'Construção e reformas', curto: 'Construção', icon: 'hammer' },
	{ slug: 'manutencao', nome: 'Manutenção e reparos', curto: 'Manutenção', icon: 'wrench' },
	{ slug: 'beleza', nome: 'Beleza e estética', curto: 'Beleza', icon: 'scissors' },
	{ slug: 'saude', nome: 'Saúde e bem-estar', curto: 'Saúde', icon: 'heart' },
	{ slug: 'educacao', nome: 'Aulas e reforço', curto: 'Aulas', icon: 'book' },
	{ slug: 'tecnologia', nome: 'Tecnologia e informática', curto: 'Tecnologia', icon: 'laptop' },
	{ slug: 'design', nome: 'Design e arte', curto: 'Design', icon: 'palette' },
	{ slug: 'eventos', nome: 'Eventos e fotografia', curto: 'Eventos', icon: 'camera' },
	{ slug: 'consultoria', nome: 'Consultoria e jurídico', curto: 'Consultoria', icon: 'briefcase' }
];

/** @param {string} slug */
export function categoriaPorSlug(slug) {
	return categorias.find((c) => c.slug === slug) ?? null;
}

export const cidades = [
	'Parauapebas - PA',
	'Canaã dos Carajás - PA',
	'Curionópolis - PA',
	'Marabá - PA'
];

/** @type {Record<string, string>} */
export const experiencias = {
	'0-1': 'Menos de 1 ano',
	'1-3': '1 a 3 anos',
	'3-5': '3 a 5 anos',
	'5-10': '5 a 10 anos',
	'10+': 'Mais de 10 anos'
};

/** @type {Record<string, string>} */
export const disponibilidades = {
	imediata: 'Atende hoje',
	semana: 'Atende esta semana',
	mes: 'Atende este mês'
};

/** @type {Record<string, string>} */
export const urgencias = {
	high: 'Urgente',
	medium: 'Nos próximos dias',
	low: 'Sem pressa'
};

/** @type {Record<string, string>} */
export const faixasOrcamento = {
	'0-100': 'Até R$ 100',
	'100-500': 'R$ 100 a R$ 500',
	'500-1000': 'R$ 500 a R$ 1.000',
	'1000+': 'Acima de R$ 1.000',
	negociar: 'A combinar'
};
