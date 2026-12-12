# AGENTS.md

Instruções para agentes de IA que trabalham neste repositório (e para pessoas também).
Leia antes de mexer no código.

## O projeto

Talentoo: plataforma que conecta clientes a profissionais autônomos de Parauapebas e região (PA).

- **SvelteKit 3** + **Svelte 5** (runes), JavaScript com tipos via JSDoc
- **PostgreSQL** (esquema em `database/`)
- `adapter-node` (precisa de servidor Node por causa do login com Google)
- Deploy: qualquer host Node com HTTPS (Vercel, Render, Fly.io, VPS...)

## Comandos

```bash
npm install
npm run dev                      # http://localhost:5173 (precisa do .env)
npm run check                    # svelte-check
npm run lint                     # Prettier + ESLint
npm run test:unit -- --run        # Vitest
npm run test:e2e                # Playwright (precisa do navegador)
npm run build                    # gera o servidor em build/
```

Se já tiver Chrome instalado: `CHROMIUM_PATH=/usr/bin/google-chrome npm run test:e2e`.

## Regras do time

### 1. Nunca trabalhe direto na `main`

Crie uma branch antes de qualquer alteração, mesmo pequena:

```bash
git switch main && git pull
git switch -c feature/nome-curto   # ou fix/, chore/, docs/
```

Ao terminar: commit, push, merge com `--no-ff`, push da `main` e apague a branch
(local e remota).

### 2. Suba a versão a cada merge na `main`

A versão fica em `package.json` e aparece no rodapé do site (`v0.0.x`).
Antes de cada merge, rode:

```bash
npm run versao:patch
```

Isso atualiza `package.json` e `package-lock.json` (`0.0.7` → `0.0.8`).
Inclua essa mudança no commit da branch.

### 3. Banco de dados

- O esquema completo de instalação nova está em `database/001_schema.sql`.
- Cada alteração também vira uma migração numerada e **idempotente**
  (`database/00N_assunto.sql`, com `IF NOT EXISTS` / `ON CONFLICT`), aplicada no banco local:

  ```bash
  psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/00N_assunto.sql
  ```

- Atualize `database/README.md` (tabela de arquivos e modelo quando mudar).

### 4. Segredos

- O `.env` **nunca** vai para o Git (já está no `.gitignore`).
- Não cole senhas, chaves ou tokens em código, docs, commits ou cards públicos.
- Variáveis são declaradas em `src/env.js` e documentadas em `.env.example`.

### 5. Qualidade

Antes de abrir merge, tudo precisa passar:

```bash
npm run check
npm run lint
npm run test:unit -- --run
npm run test:e2e
```

Páginas novas entram na lista de auditoria de acessibilidade em
`e2e/acessibilidade.e2e.js`. Meta: **WCAG 2.2 AA**.

### 6. Estilo

- Português nos textos da interface, nomes de colunas em português no banco.
- Reaproveite os componentes de `src/lib/components/forms/` em vez de `<input>` solto.
- Mensagens de retorno vão em `<Notice>` dentro de um `role="status"`, nunca `alert()`.
- Comentários explicam o porquê, não o óbvio.

## Contexto extra

- `README.md` — visão geral
- `database/README.md` — banco e credenciais locais
- `docs/fluxo-login.md` — login/cadastro
- `docs/branch-login-com-google.md` — decisões do OAuth
- `docs/tunel-publico-dev.md` e `docs/email-remetente.md` — infra de teste
