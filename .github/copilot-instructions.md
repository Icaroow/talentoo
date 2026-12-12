# Instruções para o Copilot

Leia o [`AGENTS.md`](../AGENTS.md) na raiz do repositório.

Resumo:

- Nunca altere direto na `main`: crie uma branch.
- A cada merge na `main`, suba a versão com `npm run versao:patch`.
- Mudanças de banco viram migração idempotente em `database/`.
- Antes do merge: `npm run check`, `npm run lint`, testes unitários e e2e.
