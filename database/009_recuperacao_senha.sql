-- =============================================================================
-- Talentoo — recuperação de senha por código (migração)
-- =============================================================================
--   psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/009_recuperacao_senha.sql
--
-- É seguro rodar mais de uma vez.
-- =============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS recuperacao_senha (
	id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	usuario_id  uuid NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	codigo_hash text NOT NULL,
	expira_em   timestamptz NOT NULL,
	tentativas  smallint NOT NULL DEFAULT 0 CHECK (tentativas >= 0),
	usado_em    timestamptz,
	criado_em   timestamptz NOT NULL DEFAULT now(),
	ip          inet
);

CREATE INDEX IF NOT EXISTS recuperacao_senha_usuario_idx
	ON recuperacao_senha (usuario_id, criado_em DESC);

-- Novos tipos de evento de autenticação.
ALTER TABLE eventos_auth DROP CONSTRAINT IF EXISTS eventos_auth_tipo_valido;
ALTER TABLE eventos_auth
	ADD CONSTRAINT eventos_auth_tipo_valido CHECK (
		tipo IN ('login_google_ok', 'login_google_falha', 'login_senha_ok',
		         'login_senha_falha', 'logout', 'conta_criada', 'conta_vinculada',
		         'recuperacao_solicitada', 'senha_recuperada')
	);

COMMIT;
