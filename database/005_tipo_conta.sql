-- =============================================================================
-- Talentoo — tipo de conta e experiência do profissional (migração)
-- =============================================================================
-- O esquema novo (001_schema.sql) já traz estas colunas. Este arquivo atualiza
-- um banco criado antes delas, sem perder os dados.
--
--   psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/005_tipo_conta.sql
--
-- É seguro rodar mais de uma vez (IF NOT EXISTS).
-- =============================================================================

BEGIN;

ALTER TABLE usuarios
	ADD COLUMN IF NOT EXISTS tipo text NOT NULL DEFAULT 'cliente'
		CHECK (tipo IN ('cliente', 'profissional'));

ALTER TABLE usuarios
	ADD COLUMN IF NOT EXISTS tipo_escolhido boolean NOT NULL DEFAULT false;

ALTER TABLE profissionais
	ADD COLUMN IF NOT EXISTS experiencia text
		CHECK (experiencia IN ('0-1', '1-3', '3-5', '5-10', '10+'));

COMMENT ON COLUMN usuarios.tipo IS 'cliente = quer contratar; profissional = oferece serviços.';
COMMENT ON COLUMN usuarios.tipo_escolhido IS 'true depois que a pessoa respondeu o que quer fazer (inclusive pelo Google).';
COMMENT ON COLUMN profissionais.experiencia IS 'Faixa de tempo de trabalho: 0-1, 1-3, 3-5, 5-10 ou 10+.';

COMMIT;
