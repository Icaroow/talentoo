-- =============================================================================
-- Talentoo — perfil profissional acompanha a conta (migração)
-- =============================================================================
-- Antes: apagar um usuário deixava o perfil em `profissionais` órfão (SET NULL),
-- o que fazia "fantasmas" aparecerem na busca. Agora o perfil é apagado junto.
--
--   psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/007_perfil_cascata.sql
--
-- É seguro rodar mais de uma vez.
-- =============================================================================

BEGIN;

ALTER TABLE profissionais DROP CONSTRAINT IF EXISTS profissionais_usuario_id_fkey;

ALTER TABLE profissionais
	ADD CONSTRAINT profissionais_usuario_id_fkey
	FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE;

COMMIT;
