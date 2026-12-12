// Profissionais (fonte única: busca e perfil).
// Dados de demonstração. Quando houver backend, troque por chamadas à API.

/**
 * @typedef {Object} Profissional
 * @property {number} id
 * @property {string} name
 * @property {string} avatar  nome do arquivo em static/img/profissionais/<avatar>.webp
 * @property {string} category
 * @property {string} categorySlug
 * @property {number} rating
 * @property {number} reviewsCount
 * @property {string} location
 * @property {'0-1'|'1-3'|'3-5'|'5-10'|'10+'} experience
 * @property {'imediata'|'semana'|'mes'} availability
 * @property {string} memberSince
 * @property {string} summary  texto curto exibido na busca
 * @property {string} [bio]    trecho da biografia (vindo do banco)
 * @property {string[]} tags
 * @property {string} about  texto da seção "Sobre" do perfil
 * @property {string[]} skills
 * @property {string[]} services
 * @property {string[]} certifications
 * @property {{caption: string}[]} portfolio
 * @property {{author: string, rating: number, date: string, text: string}[]} reviews
 */

/** @type {Profissional[]} */
export const profissionais = [
	{
		id: 1,
		name: 'Carlos Silva',
		avatar: 'eletricista',
		category: 'Eletricista',
		categorySlug: 'manutencao',
		rating: 4.9,
		reviewsCount: 127,
		location: 'Parauapebas - PA',
		experience: '10+',
		availability: 'imediata',
		memberSince: 'Janeiro 2020',
		summary:
			'Segurança e eficiência que você pode confiar! Sou Carlos Silva (45), seu Eletricista em Parauapebas com mais de 15 anos de estrada. Chega de gambiarras! Sou especialista em adequação à NBR 5410, manutenção preventiva e emergências 24h para residências e pequenos comércios. Se o assunto é eletricidade, garanto um serviço limpo, seguro e com excelência. Peça seu orçamento e acenda a tranquilidade!',
		tags: ['Instalação', 'Manutenção', 'Emergência'],
		about:
			'Eletricista profissional com mais de 10 anos de experiência no mercado. Especializado em instalações elétricas residenciais e comerciais, manutenção preventiva e corretiva, adequação de quadros elétricos às normas da ABNT, instalação de sistemas de iluminação LED e automação residencial. Trabalho com qualidade, pontualidade e preços justos.',
		skills: ['Instalação Elétrica', 'Manutenção', 'Emergência 24h', 'Automação'],
		services: [
			'Instalação elétrica completa',
			'Manutenção preventiva e corretiva',
			'Adequação de quadros elétricos',
			'Instalação de iluminação LED',
			'Automação residencial',
			'Atendimento emergencial 24h'
		],
		certifications: [
			'NR-10 - Segurança em Instalações Elétricas',
			'Curso de Automação Residencial',
			'Certificação ABNT NBR 5410'
		],
		portfolio: [
			{
				caption: 'Instalação elétrica residencial completa'
			},
			{
				caption: 'Quadro elétrico industrial'
			},
			{
				caption: 'Sistema de iluminação LED'
			},
			{
				caption: 'Automação residencial'
			}
		],
		reviews: [
			{
				author: 'Maria Santos',
				rating: 5,
				date: '15 de Outubro de 2025',
				text: 'Excelente profissional! Fez a instalação elétrica da minha casa nova com muita qualidade e atenção aos detalhes. Muito pontual e organizado. Recomendo!'
			},
			{
				author: 'João Oliveira',
				rating: 5,
				date: '8 de Outubro de 2025',
				text: 'Carlos é muito competente e honesto. Resolveu um problema elétrico que outros eletricistas não conseguiram identificar. Preço justo e trabalho de qualidade.'
			},
			{
				author: 'Ana Paula Costa',
				rating: 4,
				date: '2 de Outubro de 2025',
				text: 'Profissional exemplar! Instalou toda a iluminação LED da minha loja e ficou perfeito.'
			}
		]
	},
	{
		id: 2,
		name: 'Ana Paula Costa',
		avatar: 'designer',
		category: 'Designer Gráfico',
		categorySlug: 'design',
		rating: 5,
		reviewsCount: 89,
		location: 'Curionópolis - PA',
		experience: '5-10',
		availability: 'semana',
		memberSince: 'Março 2019',
		summary:
			"Sua marca, minha paixão! Eu sou Ana Paula Costa (32), Designer Gráfico obcecada por Identidade Visual e Branding. Crio o 'rosto' que faz o seu negócio ser notado, desde um logo inesquecível até um feed coeso no Instagram. Se você está em Curionópolis e quer parar de ser 'só mais um', vamos dar um upgrade visual na sua história. Bora conversar sobre o seu projeto?",
		tags: ['Branding', 'Logo', 'Social Media'],
		about:
			'Designer gráfico com 8 anos de experiência em criação de identidade visual, branding e design digital. Especializada em logos, materiais impressos, posts para redes sociais e design para web. Trabalho com dedicação para entregar projetos únicos e personalizados que refletem a essência do seu negócio.',
		skills: ['Branding', 'Logo', 'Social Media', 'Design Digital'],
		services: [
			'Criação de logotipos e identidade visual',
			'Design para redes sociais',
			'Materiais impressos (cartões, flyers, banners)',
			'Apresentações e slides corporativos',
			'Edição de imagens',
			'Design para web e apps'
		],
		certifications: [
			'Adobe Certified Professional',
			'Design Thinking Certification',
			'Curso Avançado de Branding'
		],
		portfolio: [
			{
				caption: 'Identidade visual para restaurante'
			},
			{
				caption: 'Campanha de redes sociais'
			},
			{
				caption: 'Manual de marca completo'
			}
		],
		reviews: [
			{
				author: 'Ricardo Moreira',
				rating: 5,
				date: '20 de Outubro de 2025',
				text: 'Ana é extremamente criativa e atenciosa. Criou a identidade visual da minha empresa e superou todas as expectativas. Recomendo muito!'
			},
			{
				author: 'Juliana Campos',
				rating: 5,
				date: '12 de Outubro de 2025',
				text: 'Trabalho impecável! Entendeu perfeitamente o que eu queria e entregou no prazo combinado.'
			}
		]
	},
	{
		id: 3,
		name: 'Roberto Mendes',
		avatar: 'programador',
		category: 'Desenvolvedor Web',
		categorySlug: 'tecnologia',
		rating: 4.8,
		reviewsCount: 156,
		location: 'Curionópolis - PA',
		experience: '5-10',
		availability: 'mes',
		memberSince: 'Julho 2018',
		summary:
			'Transformo ideias em sistemas que realmente funcionam. Sou Roberto Mendes (38), Desenvolvedor Full-Stack focado em React/Node.js. Sua empresa em Curionópolis precisa de um e-commerce parrudo, um sistema administrativo ágil ou um site que rankeia no Google? Com mais de 10 anos de código, eu entrego soluções robustas, escaláveis e sob medida. Próxima linha de código? A do seu projeto de sucesso!',
		tags: ['React', 'Node.js', 'WordPress'],
		about:
			'Desenvolvedor web full-stack com 7 anos de experiência. Especializado em React, Node.js, WordPress e desenvolvimento de sistemas personalizados. Crio sites responsivos, modernos e otimizados para SEO. Experiência com e-commerce, landing pages, sistemas administrativos e APIs.',
		skills: ['React', 'Node.js', 'WordPress', 'E-commerce'],
		services: [
			'Desenvolvimento de sites responsivos',
			'Criação de e-commerce',
			'Sistemas web personalizados',
			'Sites em WordPress',
			'APIs e integrações',
			'Manutenção e suporte técnico'
		],
		certifications: [
			'Meta Front-End Developer Certificate',
			'Node.js Certification',
			'Google Analytics Certified'
		],
		portfolio: [
			{
				caption: 'E-commerce de moda'
			},
			{
				caption: 'Sistema de gestão empresarial'
			},
			{
				caption: 'Landing page para startup'
			}
		],
		reviews: [
			{
				author: 'Fernando Silva',
				rating: 5,
				date: '18 de Outubro de 2025',
				text: 'Roberto desenvolveu nosso e-commerce do zero e ficou perfeito! Muito profissional e sempre disponível para ajustes.'
			},
			{
				author: 'Carla Santos',
				rating: 4,
				date: '10 de Outubro de 2025',
				text: 'Bom trabalho, site ficou funcional e bonito. Apenas demorou um pouco mais que o previsto.'
			}
		]
	},
	{
		id: 4,
		name: 'Juliana Santos',
		avatar: 'professora',
		category: 'Professora Particular',
		categorySlug: 'educacao',
		rating: 4.7,
		reviewsCount: 94,
		location: 'Parauapebas - PA',
		experience: '3-5',
		availability: 'imediata',
		memberSince: 'Setembro 2020',
		summary:
			"Matemática e Física não precisam ser um bicho de sete cabeças! Sou Juliana Santos (29), sua Profa. Particular em Parauapebas. Minha missão é tirar o 'trauma' de exatas com uma didática clara e ultra focada. Se o objetivo é gabaritar a prova, passar no vestibular ou finalmente entender a matéria, eu tenho o plano de estudos certo para você. Vamos juntos vencer esses desafios?",
		tags: ['Matemática', 'Física', 'Reforço'],
		about:
			'Professora de matemática e física com 5 anos de experiência em aulas particulares. Formada em Engenharia, com didática simples e eficaz. Aulas para ensino fundamental, médio e preparação para ENEM e vestibulares. Atendimento presencial e online com material de apoio incluso.',
		skills: ['Matemática', 'Física', 'Reforço Escolar', 'ENEM'],
		services: [
			'Aulas de matemática (todos os níveis)',
			'Aulas de física',
			'Reforço escolar',
			'Preparação para ENEM e vestibulares',
			'Acompanhamento de tarefas',
			'Aulas online e presenciais'
		],
		certifications: [
			'Graduação em Engenharia Civil',
			'Curso de Didática e Metodologia',
			'Treinamento em Ensino Online'
		],
		portfolio: [
			{
				caption: 'Material didático personalizado'
			},
			{
				caption: 'Alunos aprovados em vestibulares'
			}
		],
		reviews: [
			{
				author: 'Mariana Costa',
				rating: 5,
				date: '22 de Outubro de 2025',
				text: 'Minha filha melhorou muito em matemática com as aulas da Juliana. Excelente professora, paciente e dedicada!'
			},
			{
				author: 'Pedro Alves',
				rating: 4,
				date: '15 de Outubro de 2025',
				text: 'Boas aulas, explicação clara. Me ajudou muito a passar no ENEM.'
			}
		]
	},
	{
		id: 5,
		name: 'Pedro Oliveira',
		avatar: 'pedreiro',
		category: 'Pedreiro',
		categorySlug: 'construcao',
		rating: 4.6,
		reviewsCount: 203,
		location: 'Canaã dos Carajás - PA',
		experience: '10+',
		availability: 'semana',
		memberSince: 'Fevereiro 2018',
		summary:
			'Obra sem dor de cabeça tem nome e sobrenome: Pedro Oliveira (52), Pedreiro Profissional. Mais de 20 anos de experiência em Canaã dos Carajás, garantindo que sua fundação seja sólida e seu acabamento, impecável. Especialista em alvenaria e reforma. Valorizo a pontualidade, o capricho e a limpeza. Sua satisfação é a minha régua. Orçamento rápido e sem enrolação!',
		tags: ['Alvenaria', 'Reforma', 'Acabamento'],
		about:
			'Pedreiro profissional com mais de 15 anos de experiência em construção civil, reformas e acabamentos. Especializado em alvenaria, reboco, contrapiso, assentamento de pisos e azulejos. Trabalho com responsabilidade, limpeza e pontualidade. Orçamento gratuito.',
		skills: ['Alvenaria', 'Reforma', 'Acabamento', 'Construção'],
		services: [
			'Construção de muros e paredes',
			'Alvenaria em geral',
			'Reboco e emboço',
			'Assentamento de pisos e azulejos',
			'Contrapiso e nivelamento',
			'Reformas residenciais e comerciais'
		],
		certifications: [
			'Curso de Segurança do Trabalho',
			'Treinamento em Alvenaria Estrutural',
			'NR-35 - Trabalho em Altura'
		],
		portfolio: [
			{
				caption: 'Construção residencial completa'
			},
			{
				caption: 'Reforma de cozinha'
			},
			{
				caption: 'Acabamento em piso'
			}
		],
		reviews: [
			{
				author: 'Lucas Mendes',
				rating: 5,
				date: '19 de Outubro de 2025',
				text: 'Pedro fez toda a construção da minha casa. Trabalho impecável, muito caprichoso. Super recomendo!'
			},
			{
				author: 'Beatriz Lima',
				rating: 4,
				date: '11 de Outubro de 2025',
				text: 'Bom profissional, reformou minha cozinha e ficou ótima. Preço justo.'
			}
		]
	},
	{
		id: 6,
		name: 'Mariana Ferreira',
		avatar: 'manicure',
		category: 'Manicure e Pedicure',
		categorySlug: 'beleza',
		rating: 5,
		reviewsCount: 178,
		location: 'Parauapebas - PA',
		experience: '5-10',
		availability: 'imediata',
		memberSince: 'Abril 2019',
		summary:
			'Self-care sem sair de casa! Sou Mariana Ferreira (27), Manicure e Pedicure Profissional, levando biossegurança e as últimas tendências até você em Parauapebas. Especialista em alongamento (gel/fibra) e nail art de arrasar. O combo conforto + higiene + unhas perfeitas que elevam sua autoestima. Agende seu horário e sinta a diferença de um cuidado 5 estrelas!',
		tags: ['Unhas', 'Decoração', 'Alongamento'],
		about:
			'Manicure profissional com 6 anos de experiência e atendimento domiciliar. Especializada em unhas decoradas, alongamento, blindagem e nail art. Trabalho com produtos de qualidade e esterilização rigorosa. Horários flexíveis e agendamento via WhatsApp.',
		skills: ['Unhas', 'Decoração', 'Alongamento', 'Nail Art'],
		services: [
			'Manicure e pedicure completa',
			'Unhas decoradas e nail art',
			'Alongamento em gel e fibra',
			'Blindagem de unhas',
			'Esmaltação em gel',
			'Atendimento domiciliar'
		],
		certifications: [
			'Curso Profissionalizante de Manicure',
			'Especialização em Nail Art',
			'Curso de Biossegurança e Esterilização'
		],
		portfolio: [
			{
				caption: 'Nail art personalizada'
			},
			{
				caption: 'Alongamento em gel'
			},
			{
				caption: 'Unhas decoradas para festa'
			}
		],
		reviews: [
			{
				author: 'Camila Santos',
				rating: 5,
				date: '21 de Outubro de 2025',
				text: 'Mariana é maravilhosa! Minhas unhas sempre ficam perfeitas. Super caprichosa e pontual.'
			},
			{
				author: 'Tatiana Costa',
				rating: 5,
				date: '14 de Outubro de 2025',
				text: 'Melhor manicure da região! Trabalho impecável e produtos de ótima qualidade.'
			}
		]
	},
	{
		id: 7,
		name: 'Fernando Alves',
		avatar: 'encanador',
		category: 'Encanador',
		categorySlug: 'manutencao',
		rating: 4.5,
		reviewsCount: 112,
		location: 'Parauapebas - PA',
		experience: '10+',
		availability: 'imediata',
		memberSince: 'Maio 2017',
		summary:
			'O pingo que te tira o sono, eu resolvo! Sou Fernando Alves (48), Encanador com 12 anos de expertise em Parauapebas. Rápido, honesto e focado na detecção e reparo de vazamentos e problemas hidráulicos complexos. De torneira pingando à troca de tubulação, o meu serviço é garantir que sua conta de água baixe e seu sistema funcione perfeitamente. Solução imediata e sem sujeira!',
		tags: ['Instalação', 'Vazamentos', 'Manutenção'],
		about:
			'Encanador residencial e comercial com 12 anos de experiência. Especializado em instalação hidráulica, detecção e reparo de vazamentos, desentupimento, instalação de louças e metais. Atendimento emergencial 24h. Orçamento sem compromisso.',
		skills: ['Instalação', 'Vazamentos', 'Manutenção', 'Emergência'],
		services: [
			'Instalação hidráulica completa',
			'Detecção e reparo de vazamentos',
			'Desentupimento de pias, ralos e vasos',
			'Instalação de louças e metais',
			'Troca de tubulações',
			'Atendimento emergencial 24h'
		],
		certifications: [
			'Curso de Encanador Profissional',
			'Treinamento em Sistemas Hidráulicos',
			'Certificação em Detecção de Vazamentos'
		],
		portfolio: [
			{
				caption: 'Instalação hidráulica residencial'
			},
			{
				caption: 'Reparo de vazamento'
			}
		],
		reviews: [
			{
				author: 'Roberto Silva',
				rating: 5,
				date: '17 de Outubro de 2025',
				text: 'Fernando resolveu um vazamento que ninguém conseguia encontrar. Muito competente!'
			},
			{
				author: 'Sandra Oliveira',
				rating: 4,
				date: '9 de Outubro de 2025',
				text: 'Bom profissional, fez a instalação do banheiro da minha casa. Recomendo.'
			}
		]
	},
	{
		id: 8,
		name: 'Camila Rodrigues',
		avatar: 'fotografa',
		category: 'Fotógrafa',
		categorySlug: 'eventos',
		rating: 4.9,
		reviewsCount: 145,
		location: 'Canaã dos Carajás - PA',
		experience: '5-10',
		availability: 'mes',
		memberSince: 'Janeiro 2016',
		summary:
			'Congelo a emoção para que a memória dure para sempre. Sou Camila Rodrigues (34), Fotógrafa de Casamentos e Famílias em Canaã dos Carajás. Meu trabalho é sutil, criativo e conta a sua história com sensibilidade. Mais do que fotos, entrego um legado visual do seu dia especial, com edição de cinema. Vamos transformar seu evento em arte?',
		tags: ['Casamentos', 'Eventos', 'Ensaios'],
		about:
			'Fotógrafa profissional com 9 anos de experiência em eventos, casamentos, ensaios fotográficos e fotografia corporativa. Trabalho com equipamentos profissionais e edição de alta qualidade inclusa. Capturo momentos únicos com sensibilidade e criatividade.',
		skills: ['Casamentos', 'Eventos', 'Ensaios', 'Book Fotográfico'],
		services: [
			'Fotografia de casamentos',
			'Cobertura de eventos corporativos',
			'Ensaios fotográficos (família, gestante, newborn)',
			'Book fotográfico profissional',
			'Fotografia de produtos',
			'Edição profissional inclusa'
		],
		certifications: [
			'Graduação em Fotografia Digital',
			'Curso Avançado de Iluminação',
			'Certificação em Edição Adobe Lightroom e Photoshop'
		],
		portfolio: [
			{
				caption: 'Fotografia de casamento'
			},
			{
				caption: 'Ensaio fotográfico família'
			},
			{
				caption: 'Cobertura de evento corporativo'
			}
		],
		reviews: [
			{
				author: 'Patricia Mendes',
				rating: 5,
				date: '23 de Outubro de 2025',
				text: 'Camila fotografou meu casamento e as fotos ficaram lindas! Profissional incrível, super atenciosa.'
			},
			{
				author: 'André Costa',
				rating: 5,
				date: '16 de Outubro de 2025',
				text: 'Excelente fotógrafa! Fez o book da minha empresa e superou as expectativas.'
			}
		]
	},
	{
		id: 9,
		name: 'Lucas Barbosa',
		avatar: 'personal',
		category: 'Personal Trainer',
		categorySlug: 'saude',
		rating: 4.8,
		reviewsCount: 87,
		location: 'Parauapebas - PA',
		experience: '3-5',
		availability: 'imediata',
		memberSince: 'Agosto 2021',
		summary:
			'Chega de treinar sem rumo! Sou Lucas Barbosa (31), Personal Trainer em Parauapebas. Seus objetivos (emagrecer, hipertrofia ou condicionamento) são a minha meta. Meu plano de treino é 100% personalizado e inclui orientação nutricional básica para otimizar seus ganhos. Pare de adiar o corpo que você quer. Bora sair da zona de conforto com propósito e resultados!',
		tags: ['Emagrecimento', 'Hipertrofia', 'Funcional'],
		about:
			'Personal trainer com 4 anos de experiência em emagrecimento, hipertrofia e condicionamento físico. Formado em Educação Física com especialização em treinamento funcional. Treinos personalizados, acompanhamento nutricional básico e foco em resultados reais.',
		skills: ['Emagrecimento', 'Hipertrofia', 'Funcional', 'Condicionamento'],
		services: [
			'Treinos personalizados',
			'Emagrecimento e perda de gordura',
			'Hipertrofia e ganho de massa',
			'Treinamento funcional',
			'Condicionamento físico',
			'Orientação nutricional básica'
		],
		certifications: [
			'Bacharel em Educação Física',
			'Especialização em Treinamento Funcional',
			'Curso de Nutrição Esportiva'
		],
		portfolio: [
			{
				caption: 'Treino funcional ao ar livre'
			},
			{
				caption: 'Transformação de aluno'
			}
		],
		reviews: [
			{
				author: 'Fernanda Lima',
				rating: 5,
				date: '20 de Outubro de 2025',
				text: 'Lucas é um excelente profissional! Perdi 15kg em 6 meses com acompanhamento dele. Super recomendo!'
			},
			{
				author: 'Carlos Mendes',
				rating: 4,
				date: '13 de Outubro de 2025',
				text: 'Bom personal, treinos eficientes e sempre motivador.'
			}
		]
	},
	{
		id: 10,
		name: 'Beatriz Lima',
		avatar: 'contadora',
		category: 'Consultora Financeira',
		categorySlug: 'consultoria',
		rating: 5,
		reviewsCount: 62,
		location: 'Curionópolis - PA',
		experience: '5-10',
		availability: 'semana',
		memberSince: 'Outubro 2017',
		summary:
			'Simplifique sua relação com o dinheiro! Sou Beatriz Lima (41), Consultora Financeira. Seja para sua empresa ou para suas finanças pessoais em Curionópolis, meu foco é te dar o controle total. Chega de estresse com planejamento, investimentos e contas. Ofereço o mapa para sua tranquilidade financeira. Vamos sentar e organizar sua vida econômica?',
		tags: ['Planejamento', 'Investimentos', 'Finanças'],
		about:
			'Consultora financeira com 8 anos de experiência em planejamento financeiro pessoal e empresarial. Especializada em organização de finanças, controle de gastos, investimentos e educação financeira. Ajudo pessoas e empresas a conquistarem saúde financeira e prosperidade.',
		skills: ['Planejamento', 'Investimentos', 'Finanças', 'Consultoria'],
		services: [
			'Planejamento financeiro pessoal',
			'Consultoria financeira empresarial',
			'Análise e controle de gastos',
			'Orientação sobre investimentos',
			'Educação financeira',
			'Organização de finanças familiares'
		],
		certifications: [
			'Graduação em Administração',
			'CFP - Certified Financial Planner',
			'MBA em Finanças'
		],
		portfolio: [
			{
				caption: 'Planejamento financeiro'
			},
			{
				caption: 'Workshop de educação financeira'
			}
		],
		reviews: [
			{
				author: 'Marcos Silva',
				rating: 5,
				date: '24 de Outubro de 2025',
				text: 'Beatriz transformou minhas finanças! Agora consigo poupar e investir. Profissional excepcional.'
			},
			{
				author: 'Julia Santos',
				rating: 5,
				date: '18 de Outubro de 2025',
				text: 'Excelente consultora! Me ajudou a organizar as finanças da minha empresa.'
			}
		]
	},
	{
		id: 11,
		name: 'Ricardo Souza',
		avatar: 'pintor',
		category: 'Pintor',
		categorySlug: 'construcao',
		rating: 4.7,
		reviewsCount: 134,
		location: 'Parauapebas - PA',
		experience: '10+',
		availability: 'semana',
		memberSince: 'Dezembro 2016',
		summary:
			'Da parede sem vida para um ambiente inspirador! Sou Ricardo Souza (55), o Pintor que zela pelo seu espaço em Parauapebas. Não é só pintura, é acabamento impecável, seja textura, grafiato ou o liso perfeito. Meu diferencial? Organização antes, durante e limpeza total depois. Peça seu orçamento e veja como a atenção aos detalhes transforma o resultado final.',
		tags: ['Residencial', 'Comercial', 'Textura'],
		about:
			'Pintor profissional com 14 anos de experiência em pintura residencial e comercial. Especializado em pintura interna e externa, textura, grafiato, aplicação de massa corrida e acabamentos especiais. Trabalho limpo, rápido e com garantia de qualidade.',
		skills: ['Residencial', 'Comercial', 'Textura', 'Grafiato'],
		services: [
			'Pintura residencial interna e externa',
			'Pintura comercial',
			'Aplicação de textura',
			'Grafiato e efeitos especiais',
			'Massa corrida e preparação de parede',
			'Pintura de portões e grades'
		],
		certifications: [
			'Curso Profissionalizante de Pintor',
			'Treinamento em Texturas Decorativas',
			'Curso de Segurança do Trabalho'
		],
		portfolio: [
			{
				caption: 'Pintura residencial completa'
			},
			{
				caption: 'Aplicação de textura decorativa'
			},
			{
				caption: 'Pintura de loja comercial'
			}
		],
		reviews: [
			{
				author: 'Angela Costa',
				rating: 5,
				date: '19 de Outubro de 2025',
				text: 'Ricardo pintou minha casa inteira. Trabalho impecável, muito limpo e organizado. Super recomendo!'
			},
			{
				author: 'Paulo Mendes',
				rating: 4,
				date: '12 de Outubro de 2025',
				text: 'Bom pintor, fez um bom serviço na minha loja. Preço justo.'
			}
		]
	},
	{
		id: 12,
		name: 'Tatiana Moreira',
		avatar: 'cabeleireira',
		category: 'Cabeleireira',
		categorySlug: 'beleza',
		rating: 4.9,
		reviewsCount: 201,
		location: 'Parauapebas - PA',
		experience: '5-10',
		availability: 'imediata',
		memberSince: 'Fevereiro 2016',
		summary:
			'Seu cabelo dos sonhos, no conforto da sua casa! Sou Tatiana Moreira (36), Cabeleireira em Parauapebas. Especialista em coloração que brilha, cortes modernos e tratamentos que resgatam a saúde do seu fio. Levo todo o serviço de salão (com produtos premium) até você. Minha arte é realçar a sua beleza e garantir que você se sinta incrível!',
		tags: ['Corte', 'Coloração', 'Tratamento'],
		about:
			'Cabeleireira profissional com 9 anos de experiência e atendimento em domicílio. Especializada em cortes femininos e masculinos, coloração, mechas, alisamentos e tratamentos capilares. Trabalho com produtos de alta qualidade e técnicas modernas.',
		skills: ['Corte', 'Coloração', 'Tratamento', 'Alisamento'],
		services: [
			'Cortes femininos e masculinos',
			'Coloração e mechas',
			'Alisamentos (progressiva, botox, etc)',
			'Hidratação e tratamentos capilares',
			'Penteados para festas e eventos',
			'Atendimento domiciliar'
		],
		certifications: [
			'Curso Profissionalizante de Cabeleireiro',
			'Especialização em Colorimetria',
			'Curso de Cortes Modernos'
		],
		portfolio: [
			{
				caption: 'Corte feminino moderno'
			},
			{
				caption: 'Coloração e mechas'
			},
			{
				caption: 'Penteado para festa'
			}
		],
		reviews: [
			{
				author: 'Vanessa Silva',
				rating: 5,
				date: '22 de Outubro de 2025',
				text: 'Tatiana é maravilhosa! Meu cabelo sempre fica perfeito. Profissional super atenciosa e competente.'
			},
			{
				author: 'Monica Costa',
				rating: 5,
				date: '15 de Outubro de 2025',
				text: 'Melhor cabeleireira! Faz milagres no meu cabelo. Super indico!'
			}
		]
	},
	{
		id: 13,
		name: 'André Carvalho',
		avatar: 'mecanico',
		category: 'Mecânico de Veículos',
		categorySlug: 'manutencao',
		rating: 4.8,
		reviewsCount: 165,
		location: 'Canaã dos Carajás - PA',
		experience: '10+',
		availability: 'imediata',
		memberSince: 'Junho 2015',
		summary:
			'Seu carro em boas mãos, sem surpresas na conta. Sou André Carvalho (42), seu Mecânico de confiança em Canaã dos Carajás. Especialista em diagnóstico eletrônico e injeção, dou a manutenção que seu veículo precisa para rodar seguro e eficiente. Compromisso com a honestidade e a qualidade em cada reparo. Traga seu carro e tenha a certeza de um serviço transparente!',
		tags: ['Mecânica Geral', 'Injeção Eletrônica', 'Freios'],
		about:
			'Mecânico automotivo com 13 anos de experiência em manutenção preventiva e corretiva de veículos leves e pesados. Especializado em diagnóstico eletrônico, injeção eletrônica, freios, suspensão e reparos em geral. Atendimento em oficina própria com equipamentos modernos.',
		skills: ['Mecânica Geral', 'Injeção Eletrônica', 'Freios', 'Suspensão'],
		services: [
			'Manutenção preventiva completa',
			'Diagnóstico eletrônico',
			'Reparo de injeção eletrônica',
			'Troca de óleo e filtros',
			'Sistema de freios e suspensão',
			'Reparo de motor e câmbio'
		],
		certifications: [
			'Curso Técnico em Mecânica Automotiva',
			'Certificação em Injeção Eletrônica',
			'Treinamento em Diagnóstico por Scanner'
		],
		portfolio: [
			{
				caption: 'Oficina completa e equipada'
			},
			{
				caption: 'Diagnóstico eletrônico'
			}
		],
		reviews: [
			{
				author: 'Gustavo Lima',
				rating: 5,
				date: '21 de Outubro de 2025',
				text: 'André é muito competente! Resolveu um problema no meu carro que outros mecânicos não conseguiram. Recomendo!'
			},
			{
				author: 'Rafael Santos',
				rating: 4,
				date: '14 de Outubro de 2025',
				text: 'Bom mecânico, preço honesto. Faz revisão do meu carro há anos.'
			}
		]
	},
	{
		id: 14,
		name: 'Patrícia Almeida',
		avatar: 'nutricionista',
		category: 'Nutricionista',
		categorySlug: 'saude',
		rating: 5,
		reviewsCount: 73,
		location: 'Curionópolis - PA',
		experience: '3-5',
		availability: 'semana',
		memberSince: 'Novembro 2020',
		summary:
			'Fim das dietas radicais! Sou Patrícia Almeida (26), Nutricionista que acredita na Reeducação Alimentar e em resultados duradouros. Seja para emagrecimento, performance esportiva ou mais saúde, crio planos 100% alinhados à sua rotina. Atendo em Curionópolis (presencial ou online). Vamos nutrir seu corpo e sua mente sem terrorismo alimentar?',
		tags: ['Emagrecimento', 'Nutrição Esportiva', 'Reeducação'],
		about:
			'Nutricionista clínica e esportiva com 4 anos de experiência. Especializada em emagrecimento saudável, nutrição esportiva e reeducação alimentar. Atendimento presencial e online com planos alimentares personalizados e acompanhamento contínuo para garantir seus resultados.',
		skills: ['Emagrecimento', 'Nutrição Esportiva', 'Reeducação', 'Dieta'],
		services: [
			'Consulta nutricional completa',
			'Planos alimentares personalizados',
			'Nutrição para emagrecimento',
			'Nutrição esportiva',
			'Reeducação alimentar',
			'Atendimento online e presencial'
		],
		certifications: [
			'Graduação em Nutrição - CRN ativo',
			'Pós-graduação em Nutrição Esportiva',
			'Curso de Nutrição Comportamental'
		],
		portfolio: [
			{
				caption: 'Consultório de nutrição'
			},
			{
				caption: 'Resultados de pacientes'
			}
		],
		reviews: [
			{
				author: 'Amanda Silva',
				rating: 5,
				date: '23 de Outubro de 2025',
				text: 'Patrícia é incrível! Perdi 12kg de forma saudável com acompanhamento dela. Super indico!'
			},
			{
				author: 'Diego Costa',
				rating: 5,
				date: '16 de Outubro de 2025',
				text: 'Excelente nutricionista! Me ajudou a melhorar minha performance nos treinos.'
			}
		]
	},
	{
		id: 15,
		name: 'Marcos Vinicius',
		avatar: 'advogado',
		category: 'Advogado',
		categorySlug: 'consultoria',
		rating: 4.6,
		reviewsCount: 118,
		location: 'Canaã dos Carajás - PA',
		experience: '10+',
		availability: 'semana',
		memberSince: 'Março 2014',
		summary:
			'Seu direito com a agilidade e clareza que você precisa. Sou Marcos Vinicius (39), Advogado em Canaã dos Carajás, especialista em Direito Trabalhista e Civil. Ofereço consultoria focada em soluções rápidas, eficazes e transparentes. Minha prioridade é lutar pelos seus direitos e te dar a tranquilidade jurídica para focar no que realmente importa. Sua defesa começa aqui!',
		tags: ['Trabalhista', 'Civil', 'Consultoria'],
		about:
			'Advogado especializado em direito trabalhista e civil com 11 anos de experiência. Atuo em defesa de direitos trabalhistas, causas cíveis, contratos e consultoria jurídica. Atendimento personalizado e comprometido com os melhores resultados para meus clientes.',
		skills: ['Trabalhista', 'Civil', 'Consultoria', 'Contratos'],
		services: [
			'Direito trabalhista (reclamações, rescisões)',
			'Direito civil (contratos, indenizações)',
			'Consultoria jurídica empresarial',
			'Elaboração e revisão de contratos',
			'Acompanhamento processual',
			'Orientação jurídica preventiva'
		],
		certifications: [
			'Graduação em Direito - OAB ativo',
			'Pós-graduação em Direito do Trabalho',
			'Especialização em Direito Civil'
		],
		portfolio: [
			{
				caption: 'Escritório de advocacia'
			},
			{
				caption: 'Atendimento personalizado'
			}
		],
		reviews: [
			{
				author: 'Renato Oliveira',
				rating: 5,
				date: '20 de Outubro de 2025',
				text: 'Marcos é um excelente advogado! Me ajudou em uma causa trabalhista complexa e ganhamos. Muito competente!'
			},
			{
				author: 'Silvia Mendes',
				rating: 4,
				date: '13 de Outubro de 2025',
				text: 'Bom advogado, me orientou bem em questões contratuais.'
			}
		]
	}
];

/** @param {number|string} id */
export function getProfissional(id) {
	return profissionais.find((p) => p.id === Number(id)) ?? null;
}
