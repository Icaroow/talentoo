-- =============================================================================
-- Talentoo — esquema do banco de dados (PostgreSQL 13+)
-- =============================================================================
-- Aplicar com:
--   psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/001_schema.sql
--
-- Organização:
--   1. Funções auxiliares
--   2. Autenticação  — usuarios, contas_google, sessoes, eventos_auth
--   3. Domínio       — categorias, cidades, profissionais, solicitacoes
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Funções auxiliares
-- -----------------------------------------------------------------------------

-- Mantém `atualizado_em` sempre coerente, sem depender da aplicação.
CREATE OR REPLACE FUNCTION definir_atualizado_em()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
	NEW.atualizado_em := now();
	RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 2. Autenticação
-- -----------------------------------------------------------------------------

-- Pessoa que usa a plataforma. Pode ter senha (login por e-mail) e/ou uma
-- conta Google vinculada. `senha_hash` fica NULL para quem só entra com Google.
CREATE TABLE usuarios (
	id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	nome             text NOT NULL,
	apelido          text,
	email            text NOT NULL,
	email_verificado boolean NOT NULL DEFAULT false,
	avatar_url       text,
	telefone         text,
	cidade           text,
	tipo             text NOT NULL DEFAULT 'cliente' CHECK (tipo IN ('cliente', 'profissional')),
	tipo_escolhido   boolean NOT NULL DEFAULT false,
	senha_hash       text,
	criado_em        timestamptz NOT NULL DEFAULT now(),
	atualizado_em    timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT usuarios_email_formato
		CHECK (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
	CONSTRAINT usuarios_nome_nao_vazio
		CHECK (length(btrim(nome)) > 0)
);

-- E-mail é único sem diferenciar maiúsculas de minúsculas.
CREATE UNIQUE INDEX usuarios_email_unico ON usuarios (lower(email));

-- Apelido (nome de usuário) é opcional, mas único quando existe.
CREATE UNIQUE INDEX usuarios_apelido_unico ON usuarios (lower(apelido)) WHERE apelido IS NOT NULL;

CREATE TRIGGER usuarios_atualizado_em
	BEFORE UPDATE ON usuarios
	FOR EACH ROW EXECUTE FUNCTION definir_atualizado_em();

COMMENT ON TABLE usuarios IS 'Pessoas que entram na plataforma (login por senha e/ou Google).';
COMMENT ON COLUMN usuarios.senha_hash IS 'Hash da senha (nunca texto puro). NULL quando a conta só usa Google.';

-- Vínculo entre um usuário e a identidade Google dele.
-- `google_sub` é o identificador estável da conta Google (claim `sub` do id_token).
CREATE TABLE contas_google (
	google_sub       text PRIMARY KEY,
	usuario_id       uuid NOT NULL UNIQUE REFERENCES usuarios (id) ON DELETE CASCADE,
	email            text NOT NULL,             -- e-mail informado pelo Google
	email_verificado boolean NOT NULL DEFAULT false,
	nome             text,                      -- claim `name`
	avatar_url       text,                      -- claim `picture`
	locale           text,                      -- claim `locale`
	dominio_hosted   text,                      -- claim `hd` (Google Workspace), quando houver
	criado_em        timestamptz NOT NULL DEFAULT now(),
	atualizado_em    timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT contas_google_sub_nao_vazio CHECK (length(btrim(google_sub)) > 0)
);

CREATE INDEX contas_google_email_idx ON contas_google (lower(email));

CREATE TRIGGER contas_google_atualizado_em
	BEFORE UPDATE ON contas_google
	FOR EACH ROW EXECUTE FUNCTION definir_atualizado_em();

COMMENT ON TABLE contas_google IS 'Identidade Google vinculada a um usuário (OAuth 2.0 / OpenID Connect).';

-- Sessão aberta no navegador. Guardamos apenas o hash SHA-256 do token;
-- o token em si existe só no cookie do cliente.
CREATE TABLE sessoes (
	token_hash       text PRIMARY KEY,
	usuario_id       uuid NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	criado_em        timestamptz NOT NULL DEFAULT now(),
	expira_em        timestamptz NOT NULL,
	ultimo_acesso_em timestamptz,
	user_agent       text,
	ip               inet,
	CONSTRAINT sessoes_expira_depois_de_criar CHECK (expira_em > criado_em)
);

CREATE INDEX sessoes_usuario_idx ON sessoes (usuario_id);
CREATE INDEX sessoes_expira_idx   ON sessoes (expira_em);

COMMENT ON TABLE sessoes IS 'Sessões ativas. O cookie carrega um token aleatório; aqui fica só o hash.';

-- Códigos de recuperação de senha (6 dígitos, enviados por e-mail).
-- Guardamos apenas o hash do código; ele vale 15 minutos e poucas tentativas.
CREATE TABLE recuperacao_senha (
	id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	usuario_id  uuid NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	codigo_hash text NOT NULL,
	expira_em   timestamptz NOT NULL,
	tentativas  smallint NOT NULL DEFAULT 0 CHECK (tentativas >= 0),
	usado_em    timestamptz,
	criado_em   timestamptz NOT NULL DEFAULT now(),
	ip          inet
);

CREATE INDEX recuperacao_senha_usuario_idx ON recuperacao_senha (usuario_id, criado_em DESC);

-- Trilha de auditoria da autenticação. Nunca guarda tokens nem senhas.
CREATE TABLE eventos_auth (
	id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	tipo       text NOT NULL,
	email      text,
	usuario_id uuid REFERENCES usuarios (id) ON DELETE SET NULL,
	ip         inet,
	user_agent text,
	detalhe    text,
	criado_em  timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT eventos_auth_tipo_valido CHECK (
		tipo IN ('login_google_ok', 'login_google_falha', 'login_senha_ok',
		         'login_senha_falha', 'logout', 'conta_criada', 'conta_vinculada',
		         'recuperacao_solicitada', 'senha_recuperada')
	)
);

CREATE INDEX eventos_auth_criado_idx ON eventos_auth (criado_em DESC);

-- -----------------------------------------------------------------------------
-- 3. Domínio
-- -----------------------------------------------------------------------------

CREATE TABLE categorias (
	slug text PRIMARY KEY,
	nome text NOT NULL UNIQUE,
	CONSTRAINT categorias_slug_formato CHECK (slug ~ '^[a-z0-9-]+$')
);

CREATE TABLE cidades (
	slug text PRIMARY KEY,
	nome text NOT NULL,
	uf   char(2) NOT NULL,
	CONSTRAINT cidades_slug_formato CHECK (slug ~ '^[a-z0-9-]+$'),
	UNIQUE (nome, uf)
);

CREATE TABLE profissionais (
	id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	usuario_id       uuid UNIQUE REFERENCES usuarios (id) ON DELETE CASCADE,
	slug             text NOT NULL UNIQUE,
	nome             text NOT NULL,
	categoria_slug   text NOT NULL REFERENCES categorias (slug),
	cidade_slug      text NOT NULL REFERENCES cidades (slug),
	avatar           text,
	nota             numeric(2,1) NOT NULL DEFAULT 0 CHECK (nota BETWEEN 0 AND 5),
	total_avaliacoes integer NOT NULL DEFAULT 0 CHECK (total_avaliacoes >= 0),
	resumo           text,
	sobre            text,
	servicos         text[] NOT NULL DEFAULT '{}',
	desde            date,
	experiencia      text CHECK (experiencia IN ('0-1', '1-3', '3-5', '5-10', '10+')),
	disponibilidade  text CHECK (disponibilidade IN ('imediata', 'semana', 'mes')),
	criado_em        timestamptz NOT NULL DEFAULT now(),
	atualizado_em    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX profissionais_categoria_idx ON profissionais (categoria_slug);
CREATE INDEX profissionais_cidade_idx    ON profissionais (cidade_slug);

CREATE TRIGGER profissionais_atualizado_em
	BEFORE UPDATE ON profissionais
	FOR EACH ROW EXECUTE FUNCTION definir_atualizado_em();

-- Profissões específicas (ex.: pedreiro, pintor), mais fáceis de buscar do que a
-- categoria ampla (ex.: construção). Um profissional pode ter até 4.
CREATE TABLE profissoes (
	slug           text PRIMARY KEY,
	nome           text NOT NULL UNIQUE,
	categoria_slug text REFERENCES categorias (slug) ON DELETE SET NULL,
	CONSTRAINT profissoes_slug_formato CHECK (slug ~ '^[a-z0-9-]+$')
);

CREATE TABLE profissionais_profissoes (
	profissional_id bigint NOT NULL REFERENCES profissionais (id) ON DELETE CASCADE,
	profissao_slug  text NOT NULL REFERENCES profissoes (slug) ON DELETE CASCADE,
	PRIMARY KEY (profissional_id, profissao_slug)
);

CREATE INDEX profissionais_profissoes_slug_idx ON profissionais_profissoes (profissao_slug);

-- Garante o limite de 4 também no banco, não só na aplicação.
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

CREATE TRIGGER profissionais_profissoes_limite
	BEFORE INSERT ON profissionais_profissoes
	FOR EACH ROW EXECUTE FUNCTION limite_profissoes_profissional();

CREATE TABLE solicitacoes (
	id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	cliente_usuario_id uuid REFERENCES usuarios (id) ON DELETE SET NULL,
	titulo             text NOT NULL,
	categoria_slug     text NOT NULL REFERENCES categorias (slug),
	cidade_slug        text REFERENCES cidades (slug),
	descricao          text,
	orcamento          text,
	urgencia           text CHECK (urgencia IN ('alta', 'media', 'baixa')),
	prazo              text,
	local              text,
	criado_em          timestamptz NOT NULL DEFAULT now(),
	atualizado_em      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX solicitacoes_categoria_idx ON solicitacoes (categoria_slug);
CREATE INDEX solicitacoes_criado_idx    ON solicitacoes (criado_em DESC);

CREATE TRIGGER solicitacoes_atualizado_em
	BEFORE UPDATE ON solicitacoes
	FOR EACH ROW EXECUTE FUNCTION definir_atualizado_em();

-- Pedidos de orçamento enviados por um cliente a um profissional.
CREATE TABLE orcamentos (
	id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	cliente_id       uuid NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	profissional_id  bigint NOT NULL REFERENCES profissionais (id) ON DELETE CASCADE,
	servico          text NOT NULL,
	mensagem         text NOT NULL,
	valor_estimado   numeric(12,2) CHECK (valor_estimado IS NULL OR valor_estimado >= 0),
	contato_nome     text,
	contato_email    text,
	contato_telefone text,
	motivo_recusa    text,
	status           text NOT NULL DEFAULT 'novo'
		CHECK (status IN ('novo', 'em_conversa', 'aceito', 'recusado', 'cancelado')),
	criado_em        timestamptz NOT NULL DEFAULT now(),
	atualizado_em    timestamptz NOT NULL DEFAULT now(),
	respondido_em    timestamptz
);

CREATE INDEX orcamentos_cliente_idx      ON orcamentos (cliente_id, criado_em DESC);
CREATE INDEX orcamentos_profissional_idx ON orcamentos (profissional_id, criado_em DESC);

CREATE TRIGGER orcamentos_atualizado_em
	BEFORE UPDATE ON orcamentos
	FOR EACH ROW EXECUTE FUNCTION definir_atualizado_em();

-- Avisos para o sino do site (novo orçamento, resposta etc.).
CREATE TABLE notificacoes (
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

CREATE INDEX notificacoes_usuario_idx ON notificacoes (usuario_id, criado_em DESC);

COMMIT;
