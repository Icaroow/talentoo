-- =============================================================================
-- Talentoo — serviços oferecidos pelo profissional (migração)
-- =============================================================================
-- Separa "especialidades" (profissões) de "serviços oferecidos" (lista livre).
--
--   psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/008_servicos.sql
--
-- É seguro rodar mais de uma vez.
-- =============================================================================

BEGIN;

ALTER TABLE profissionais
	ADD COLUMN IF NOT EXISTS servicos text[] NOT NULL DEFAULT '{}';

COMMENT ON COLUMN profissionais.servicos IS
	'Lista livre de serviços oferecidos (ex.: "Instalação de chuveiro"). Diferente das profissões.';

COMMIT;
