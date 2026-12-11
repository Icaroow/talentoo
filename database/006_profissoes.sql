-- =============================================================================
-- Talentoo — profissões específicas do profissional (migração)
-- =============================================================================
-- O esquema novo (001_schema.sql) já traz estas tabelas. Este arquivo atualiza
-- um banco criado antes delas, sem perder os dados.
--
--   psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/006_profissoes.sql
--   psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/002_seed.sql
--
-- É seguro rodar mais de uma vez (IF NOT EXISTS / ON CONFLICT).
-- =============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS profissoes (
	slug           text PRIMARY KEY,
	nome           text NOT NULL UNIQUE,
	categoria_slug text REFERENCES categorias (slug) ON DELETE SET NULL,
	CONSTRAINT profissoes_slug_formato CHECK (slug ~ '^[a-z0-9-]+$')
);

CREATE TABLE IF NOT EXISTS profissionais_profissoes (
	profissional_id bigint NOT NULL REFERENCES profissionais (id) ON DELETE CASCADE,
	profissao_slug  text NOT NULL REFERENCES profissoes (slug) ON DELETE CASCADE,
	PRIMARY KEY (profissional_id, profissao_slug)
);

CREATE INDEX IF NOT EXISTS profissionais_profissoes_slug_idx
	ON profissionais_profissoes (profissao_slug);

CREATE OR REPLACE FUNCTION limite_profissoes_profissional()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
	IF (SELECT count(*) FROM profissionais_profissoes WHERE profissional_id = NEW.profissional_id) >= 4 THEN
		RAISE EXCEPTION 'Um profissional pode ter no máximo 4 profissões';
	END IF;
	RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profissionais_profissoes_limite ON profissionais_profissoes;
CREATE TRIGGER profissionais_profissoes_limite
	BEFORE INSERT ON profissionais_profissoes
	FOR EACH ROW EXECUTE FUNCTION limite_profissoes_profissional();

COMMIT;
