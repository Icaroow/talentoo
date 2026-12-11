-- =============================================================================
-- Talentoo — dados iniciais (listas fixas do site)
-- =============================================================================
-- Aplicar depois do esquema:
--   psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/002_seed.sql
--
-- Usa ON CONFLICT DO NOTHING para poder rodar mais de uma vez sem erro.
-- =============================================================================

BEGIN;

INSERT INTO categorias (slug, nome) VALUES
	('construcao',  'Construção e reformas'),
	('manutencao',  'Manutenção e reparos'),
	('beleza',      'Beleza e estética'),
	('saude',       'Saúde e bem-estar'),
	('educacao',    'Aulas e reforço'),
	('tecnologia',  'Tecnologia e informática'),
	('design',      'Design e arte'),
	('eventos',     'Eventos e fotografia'),
	('consultoria', 'Consultoria e jurídico')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO cidades (slug, nome, uf) VALUES
	('parauapebas',   'Parauapebas',   'PA'),
	('canaa',         'Canaã dos Carajás', 'PA'),
	('curionopolis',  'Curionópolis',  'PA'),
	('maraba',        'Marabá',        'PA')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO profissoes (slug, nome, categoria_slug) VALUES
	-- Construção e reformas
	('pedreiro',            'Pedreiro',            'construcao'),
	('marceneiro',          'Marceneiro',          'construcao'),
	('pintor',              'Pintor',              'construcao'),
	('eletricista',         'Eletricista',         'construcao'),
	('encanador',           'Encanador',           'construcao'),
	('azulejista',          'Azulejista',          'construcao'),
	('gesseiro',            'Gesseiro',            'construcao'),
	('serralheiro',         'Serralheiro',         'construcao'),
	('vidraceiro',          'Vidraceiro',          'construcao'),
	('soldador',            'Soldador',            'construcao'),
	-- Manutenção
	('mecanico',            'Mecânico',            'manutencao'),
	('chaveiro',            'Chaveiro',            'manutencao'),
	('tecnico-refrigeracao','Técnico em refrigeração', 'manutencao'),
	('jardineiro',          'Jardineiro',          'manutencao'),
	('montador-moveis',     'Montador de móveis',  'manutencao'),
	-- Beleza
	('cabeleireiro',        'Cabeleireiro',        'beleza'),
	('barbeiro',            'Barbeiro',            'beleza'),
	('manicure',            'Manicure',            'beleza'),
	('maquiador',           'Maquiador',           'beleza'),
	('esteticista',         'Esteticista',         'beleza'),
	-- Saúde e bem-estar
	('fisioterapeuta',      'Fisioterapeuta',      'saude'),
	('psicologo',           'Psicólogo',           'saude'),
	('nutricionista',       'Nutricionista',       'saude'),
	('personal-trainer',    'Personal trainer',    'saude'),
	('massoterapeuta',      'Massoterapeuta',      'saude'),
	-- Aulas
	('professor-particular','Professor particular','educacao'),
	('professor-musica',    'Professor de música', 'educacao'),
	('tradutor',            'Tradutor',            'educacao'),
	-- Tecnologia
	('desenvolvedor',       'Desenvolvedor',       'tecnologia'),
	('suporte-tecnico',     'Suporte técnico',     'tecnologia'),
	-- Design e arte
	('designer-grafico',    'Designer gráfico',    'design'),
	('ilustrador',          'Ilustrador',          'design'),
	-- Eventos
	('fotografo',           'Fotógrafo',           'eventos'),
	('confeiteiro',         'Confeiteiro',         'eventos'),
	('cozinheiro',          'Cozinheiro',          'eventos'),
	('dj',                  'DJ',                  'eventos'),
	-- Consultoria
	('advogado',            'Advogado',            'consultoria'),
	('contador',            'Contador',            'consultoria'),
	('consultor-financeiro','Consultor financeiro','consultoria'),
	-- Outros
	('diarista',            'Diarista',            NULL),
	('motorista',           'Motorista',           NULL),
	('costureira',          'Costureira',          NULL)
ON CONFLICT (slug) DO NOTHING;

COMMIT;
