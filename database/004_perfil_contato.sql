-- =============================================================================
-- Talentoo — contato do usuário (migração para bancos já existentes)
-- =============================================================================
-- O esquema novo (001_schema.sql) já traz estas colunas. Este arquivo existe
-- para atualizar um banco criado antes delas, sem perder os dados.
--
--   psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/004_perfil_contato.sql
--
-- É seguro rodar mais de uma vez (IF NOT EXISTS).
-- =============================================================================

BEGIN;

ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS telefone text;
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS cidade text;

COMMENT ON COLUMN usuarios.telefone IS 'Telefone/WhatsApp informado no cadastro (opcional).';
COMMENT ON COLUMN usuarios.cidade IS 'Cidade informada no cadastro (opcional).';

COMMIT;
