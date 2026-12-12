# GEMINI.md

As instruções deste projeto estão em [`AGENTS.md`](AGENTS.md). Leia antes de alterar qualquer coisa.

Pontos principais:

- Nunca trabalhe direto na `main`: crie uma branch.
- A cada merge na `main`, rode `npm run versao:patch`.
- Mudanças no banco viram migração idempotente em `database/`.
- Antes do merge: `npm run check`, `npm run lint`, testes unitários e e2e.
