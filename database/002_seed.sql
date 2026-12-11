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

COMMIT;
