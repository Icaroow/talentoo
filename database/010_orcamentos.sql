-- =============================================================================
-- Talentoo — orçamentos e notificações (migração)
-- =============================================================================
--   psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/010_orcamentos.sql
--
-- É seguro rodar mais de uma vez.
-- =============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS orcamentos (
	id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	cliente_id       uuid NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	profissional_id  bigint NOT NULL REFERENCES profissionais (id) ON DELETE CASCADE,
	servico          text NOT NULL,
	mensagem         text NOT NULL,
	valor_estimado   numeric(12,2) CHECK (valor_estimado IS NULL OR valor_estimado >= 0),
	status           text NOT NULL DEFAULT 'novo'
		CHECK (status IN ('novo', 'em_conversa', 'aceito', 'recusado', 'cancelado')),
	criado_em        timestamptz NOT NULL DEFAULT now(),
	atualizado_em    timestamptz NOT NULL DEFAULT now(),
	respondido_em    timestamptz
);

-- Contato como foi preenchido no pedido (o cliente pode editar na hora).
ALTER TABLE orcamentos ADD COLUMN IF NOT EXISTS contato_nome text;
ALTER TABLE orcamentos ADD COLUMN IF NOT EXISTS contato_email text;
ALTER TABLE orcamentos ADD COLUMN IF NOT EXISTS contato_telefone text;
ALTER TABLE orcamentos ADD COLUMN IF NOT EXISTS motivo_recusa text;

CREATE INDEX IF NOT EXISTS orcamentos_cliente_idx      ON orcamentos (cliente_id, criado_em DESC);
CREATE INDEX IF NOT EXISTS orcamentos_profissional_idx ON orcamentos (profissional_id, criado_em DESC);

DROP TRIGGER IF EXISTS orcamentos_atualizado_em ON orcamentos;
CREATE TRIGGER orcamentos_atualizado_em
	BEFORE UPDATE ON orcamentos
	FOR EACH ROW EXECUTE FUNCTION definir_atualizado_em();

CREATE TABLE IF NOT EXISTS notificacoes (
	id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	usuario_id   uuid NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	tipo         text NOT NULL CHECK (tipo IN (
		'orcamento_novo', 'orcamento_aceito', 'orcamento_recusado', 'orcamento_cancelado'
	)),
	orcamento_id bigint REFERENCES orcamentos (id) ON DELETE CASCADE,
	titulo       text NOT NULL,
	texto        text,
	lida_em      timestamptz,
	criado_em    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS notificacoes_usuario_idx ON notificacoes (usuario_id, criado_em DESC);

COMMIT;
