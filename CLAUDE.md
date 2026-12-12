# CLAUDE.md

Este projeto centraliza as instruções para agentes de IA em [`AGENTS.md`](AGENTS.md).
Leia o `AGENTS.md` antes de qualquer alteração.

Resumo:

- Nunca trabalhe direto na `main`: crie uma branch.
- A cada merge na `main`, suba a versão com `npm run versao:patch`.
- Alterações de banco viram migração idempotente em `database/`.
- Antes do merge: `npm run check`, `npm run lint`, testes unitários e e2e.
