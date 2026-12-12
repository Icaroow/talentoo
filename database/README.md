# Banco de dados (PostgreSQL)

Banco local usado pelo Talentoo: **PostgreSQL 19** em `127.0.0.1:5432`.

## Credenciais locais

| Item    | Valor      |
| ------- | ---------- |
| Banco   | `talentoo` |
| Usuário | `talentoo` |
| Senha   | `123`      |

```
postgresql://talentoo:123@127.0.0.1:5432/talentoo
```

> A senha fraca é só para desenvolvimento local (o servidor escuta apenas em
> `127.0.0.1`). Em produção, use uma senha forte e defina `DATABASE_URL`.

## Criar do zero

```sql
CREATE ROLE talentoo LOGIN PASSWORD '123' NOSUPERUSER NOCREATEDB NOCREATEROLE;
CREATE DATABASE talentoo OWNER talentoo ENCODING 'UTF8' TEMPLATE template0;
```

## Aplicar o esquema

```bash
export PGPASSWORD=123
psql -h 127.0.0.1 -U talentoo -d talentoo -f database/001_schema.sql
psql -h 127.0.0.1 -U talentoo -d talentoo -f database/002_seed.sql
psql -h 127.0.0.1 -U talentoo -d talentoo -f database/003_demo.sql
```

## Arquivos

| Arquivo                     | Conteúdo                                         |
| --------------------------- | ------------------------------------------------ |
| `001_schema.sql`            | Tabelas, índices, chaves estrangeiras e triggers |
| `002_seed.sql`              | Categorias, cidades e profissões do site         |
| `003_demo.sql`              | Conta de demonstração (`demo` / `talentoo123`)   |
| `004_perfil_contato.sql`    | Migração: `telefone` e `cidade` em `usuarios`    |
| `005_tipo_conta.sql`        | Migração: tipo de conta e experiência            |
| `006_profissoes.sql`        | Migração: profissões específicas (até 4)         |
| `007_perfil_cascata.sql`    | Migração: perfil profissional acompanha a conta  |
| `008_servicos.sql`          | Migração: serviços oferecidos pelo profissional  |
| `009_recuperacao_senha.sql` | Migração: códigos de recuperação de senha        |

## Modelo

```
usuarios ──1:1── contas_google        (identidade Google)
    │
    ├──1:N── sessoes                 (token do cookie = hash SHA-256)
    ├──1:N── eventos_auth            (auditoria de login/logout)
    ├──1:N── profissionais
    └──1:N── solicitacoes

categorias ──1:N── profissionais
cidades    ──1:N── profissionais
```

### O que vem do Google (`contas_google`)

| Coluna             | Claim do `id_token`            |
| ------------------ | ------------------------------ |
| `google_sub`       | `sub` (identificador estável)  |
| `email`            | `email`                        |
| `email_verificado` | `email_verified`               |
| `nome`             | `name`                         |
| `avatar_url`       | `picture`                      |
| `locale`           | `locale`                       |
| `dominio_hosted`   | `hd` (contas Google Workspace) |

O `id_token` é validado no servidor (assinatura, emissor, `aud`, validade) antes de gravar.
