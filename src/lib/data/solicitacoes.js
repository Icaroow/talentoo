// Pedidos de serviço publicados por clientes.
// Dados de demonstração. Quando houver backend, troque por chamadas à API.

/**
 * @typedef {Object} Solicitacao
 * @property {number} id
 * @property {string} title
 * @property {string} category
 * @property {string} categorySlug
 * @property {string} client
 * @property {string} description
 * @property {string} budget
 * @property {string} budgetRange
 * @property {'high'|'medium'|'low'} urgency
 * @property {string} deadline
 * @property {string} postedDate
 * @property {string} location
 * @property {number} proposalsCount
 * @property {string[]} tags
 * @property {string[]} requirements
 */

/** @type {Solicitacao[]} */
export const solicitacoes = [
	{
		id: 1,
		title: 'Reforma completa de banheiro',
		category: 'Construção e Reformas',
		categorySlug: 'construcao',
		client: 'Maria Silva',
		description:
			'Preciso reformar completamente meu banheiro. Incluindo troca de revestimentos, louças sanitárias, chuveiro elétrico e toda a parte hidráulica. O banheiro tem aproximadamente 4m².',
		budget: 'R$ 2.500 - R$ 3.500',
		budgetRange: '1000+',
		urgency: 'medium',
		deadline: 'Em 15 dias',
		postedDate: '2 dias atrás',
		location: 'Centro - Parauapebas',
		proposalsCount: 8,
		tags: ['Azulejo', 'Hidráulica', 'Elétrica', 'Louças'],
		requirements: [
			'Experiência comprovada em reformas',
			'Fornecimento de materiais',
			'Garantia de 1 ano'
		]
	},
	{
		id: 2,
		title: 'Desenvolvimento de site para empresa',
		category: 'Tecnologia e TI',
		categorySlug: 'tecnologia',
		client: 'João Santos',
		description:
			'Empresa de contabilidade precisa de site institucional moderno e responsivo. Deve conter páginas sobre a empresa, serviços, equipe, contato e blog. Preferência por WordPress.',
		budget: 'R$ 1.500 - R$ 2.500',
		budgetRange: '1000+',
		urgency: 'low',
		deadline: 'Em 30 dias',
		postedDate: '1 dia atrás',
		location: 'Da Paz - Parauapebas',
		proposalsCount: 5,
		tags: ['WordPress', 'Responsivo', 'SEO', 'Blog'],
		requirements: ['Portfolio com sites similares', 'Conhecimento em SEO', 'Suporte pós-entrega']
	},
	{
		id: 3,
		title: 'Aulas particulares de matemática',
		category: 'Educação',
		categorySlug: 'educacao',
		client: 'Ana Costa',
		description:
			'Minha filha está no 2º ano do ensino médio e precisa de reforço em matemática. São 2 aulas por semana, preferencialmente às terças e quintas à tarde.',
		budget: 'R$ 200 - R$ 300',
		budgetRange: '100-500',
		urgency: 'high',
		deadline: 'Esta semana',
		postedDate: '3 horas atrás',
		location: 'Cidade Nova - Parauapebas',
		proposalsCount: 12,
		tags: ['Ensino Médio', 'Domicílio', 'Álgebra', 'Geometria'],
		requirements: [
			'Formação em matemática',
			'Experiência com adolescentes',
			'Material didático próprio'
		]
	},
	{
		id: 4,
		title: 'Design de logo e identidade visual',
		category: 'Design',
		categorySlug: 'design',
		client: 'Pedro Lima',
		description:
			'Startup de delivery precisa de logo profissional e identidade visual completa. Incluindo cartão de visita, papel timbrado e manual de marca.',
		budget: 'R$ 800 - R$ 1.200',
		budgetRange: '500-1000',
		urgency: 'medium',
		deadline: 'Em 10 dias',
		postedDate: '5 horas atrás',
		location: 'Liberdade - Parauapebas',
		proposalsCount: 3,
		tags: ['Logo', 'Branding', 'Manual', 'Delivery'],
		requirements: ['Portfolio de identidades visuais', 'Arquivos vetoriais', '3 revisões incluídas']
	},
	{
		id: 5,
		title: 'Instalação de ar condicionado',
		category: 'Manutenção',
		categorySlug: 'manutencao',
		client: 'Carlos Oliveira',
		description:
			'Preciso instalar 2 aparelhos de ar condicionado split em minha residência. Um de 12.000 BTUs na sala e outro de 9.000 BTUs no quarto. Já tenho os equipamentos.',
		budget: 'R$ 300 - R$ 500',
		budgetRange: '100-500',
		urgency: 'high',
		deadline: 'Urgente - 2 dias',
		postedDate: '1 dia atrás',
		location: 'Minérios - Parauapebas',
		proposalsCount: 15,
		tags: ['Split', 'Instalação', 'BTUs', 'Residencial'],
		requirements: ['Técnico qualificado', 'Ferramentas próprias', 'Garantia da instalação']
	},
	{
		id: 6,
		title: 'Personal trainer para hipertrofia',
		category: 'Saúde e Bem-estar',
		categorySlug: 'saude',
		client: 'Roberta Mendes',
		description:
			'Busco personal trainer especializado em hipertrofia muscular. Treinos 3x por semana, preferencialmente pela manhã. Tenho acesso à academia completa.',
		budget: 'R$ 400 - R$ 600',
		budgetRange: '100-500',
		urgency: 'low',
		deadline: 'Sem pressa',
		postedDate: '4 dias atrás',
		location: 'Betânia - Parauapebas',
		proposalsCount: 7,
		tags: ['Hipertrofia', 'Academia', 'Manhã', '3x semana'],
		requirements: ['CREF ativo', 'Especialização em hipertrofia', 'Flexibilidade de horários']
	},
	{
		id: 7,
		title: 'Pintura externa de casa',
		category: 'Construção e Reformas',
		categorySlug: 'construcao',
		client: 'Luiza Ferreira',
		description:
			'Casa térrea de 120m² precisa de pintura externa completa. Incluindo preparação da parede, massa corrida onde necessário e duas demãos de tinta acrílica.',
		budget: 'R$ 1.200 - R$ 1.800',
		budgetRange: '1000+',
		urgency: 'low',
		deadline: 'Em 20 dias',
		postedDate: '6 horas atrás',
		location: 'União - Parauapebas',
		proposalsCount: 4,
		tags: ['Pintura', 'Externa', 'Acrílica', 'Preparação'],
		requirements: ['Experiência em pintura externa', 'Materiais inclusos', 'Limpeza pós-serviço']
	},
	{
		id: 8,
		title: 'Cabelo e maquiagem para casamento',
		category: 'Beleza e Estética',
		categorySlug: 'beleza',
		client: 'Fernanda Santos',
		description:
			'Casamento no dia 15/02. Preciso de profissional para fazer cabelo (penteado) e maquiagem para noiva. Teste préviio obrigatório. Cerimônia à tarde.',
		budget: 'R$ 350 - R$ 500',
		budgetRange: '100-500',
		urgency: 'medium',
		deadline: '15 de Fevereiro',
		postedDate: '2 dias atrás',
		location: 'Rio Verde - Parauapebas',
		proposalsCount: 9,
		tags: ['Casamento', 'Noiva', 'Penteado', 'Teste'],
		requirements: ['Portfolio de noivas', 'Teste obrigatório', 'Pontualidade essencial']
	}
];
