# Branch: implementação de login com Google

**Branch:** `implementacao-login-com-google`
**Base:** `main`
**Autor:** —
**Criada em:** 10/12/2026

## Propósito

Esta branch existe para implementar a entrada na plataforma **Talentoo** usando uma
**conta Google** (Google Sign-In), como alternativa — e não substituta — ao login
por e-mail/usuário e senha que já existe hoje.

O objetivo é reduzir o atrito no cadastro e no acesso: o visitante entra com a conta
Google que já tem, sem criar senha nova e sem esperar e-mail de confirmação.

## Situação atual do projeto

Hoje o login é **simulado no navegador**. Toda a lógica fica em
`src/lib/auth.svelte.js` (`sessao.entrar()`), que apenas compara com a conta de
demonstração `demo` / `talentoo123`. O site é gerado como estático
(`@sveltejs/adapter-static`), ou seja, **não há servidor** rodando.

Isso significa que o login com Google **não pode ser concluído só no front-end**:
um fluxo OAuth 2.0 seguro exige um componente de servidor para trocar o código de
autorização pelo token (o `client_secret` nunca pode ir para o navegador).

## Escopo

### Dentro do escopo

1. **Fluxo OAuth 2.0 / OpenID Connect** com o Google, usando
   _Authorization Code Flow_ + **PKCE**.
2. **Tela de entrada** (`src/routes/entrar/`): botão "Continuar com o Google" acima
   ou abaixo do formulário atual, com o mesmo padrão visual (`AuthCard`, `Notice`).
3. **Endpoint de retorno** (`/api/auth/google/callback`) para receber o `code`,
   validar o `state` e trocar o código por um `id_token`.
4. **Sessão**: validar o `id_token` (assinatura, emissor `accounts.google.com`,
   `aud` = nosso client ID, `exp`), extrair `sub`, `email`, `email_verified`,
   `name` e `picture`, e emitir a sessão da Talentoo.
5. **Vínculo de conta**: se já existir usuário com o mesmo e-mail, vincular o
   `sub` do Google a ele; se não existir, criar a conta.
6. **Botão de sair** e integração com `sessao.sair()`.
7. **Acessibilidade**: botão com nome acessível, foco visível, contraste ≥ 4,5:1,
   mensagens de erro em `<Notice>` dentro de `role="status"` — como no resto do site.

### Fora do escopo

- Trocar o login por senha (ele continua funcionando).
- Login com Apple, Facebook, GitHub etc.
- Recuperação de senha, verificação de e-mail, 2FA.
- Redesenho das páginas de perfil ou de pedidos.

## Mudanças técnicas previstas

| Arquivo / área                                          | Mudança                                                                |
| ------------------------------------------------------- | ---------------------------------------------------------------------- |
| `src/lib/auth.svelte.js`                                | `entrar()` passa a chamar a API; novo `entrarComGoogle()`              |
| `src/routes/entrar/+page.svelte`                        | Botão "Continuar com o Google" + tratamento de `?erro=` do callback    |
| `src/hooks.server.js` (novo)                            | Verificação de sessão no servidor                                      |
| `src/routes/api/auth/google/+server.js` (novo)          | Redireciona para o consentimento do Google                             |
| `src/routes/api/auth/google/callback/+server.js` (novo) | Troca `code` por token, cria sessão, redireciona                       |
| `.env` / `.env.example`                                 | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ORIGIN`, `SESSION_SECRET` |
| `README.md`                                             | Seção "Login com Google" e como configurar as credenciais              |

**Dependência de arquitetura:** o projeto hoje é 100% estático. Para esta branch
será preciso escolher um adaptador com servidor (`adapter-node`, Vercel, Netlify
Functions ou Cloudflare) **ou** um serviço de autenticação de terceiros que rode
fora do build. Essa decisão deve ser tomada no início da implementação.

## Configuração no Google Cloud Console

1. Criar um projeto (ou usar um existente) em <https://console.cloud.google.com>.
2. **APIs e serviços → Tela de consentimento OAuth**: tipo "Externo", nome do app
   "Talentoo", e-mail de suporte, logo e links de política de privacidade/termos.
3. **Credenciais → Criar credenciais → ID do cliente OAuth → Aplicativo da Web**.
4. URIs de redirecionamento autorizados:
   - `http://localhost:5173/api/auth/google/callback` (desenvolvimento)
   - `https://<domínio-de-produção>/api/auth/google/callback`
5. Guardar `Client ID` e `Client Secret` **fora do repositório** (variáveis de
   ambiente / secrets do provedor de hospedagem).

## Critérios de aceite

- [ ] Consigo entrar na Talentoo com uma conta Google em menos de 3 cliques.
- [ ] A sessão persiste recarregando a página e respeita "manter conectado".
- [ ] E-mail já cadastrado por senha é vinculado, não duplicado.
- [ ] `state` é validado; requisições forjadas no callback são rejeitadas.
- [ ] Erro do usuário (ex.: consentimento negado) mostra mensagem clara e volta
      para `/entrar` sem quebrar a página.
- [ ] Nenhum segredo (`client_secret`, `id_token`) aparece no bundle do cliente.
- [ ] `npm run check`, `npm run lint` e `npm run test:e2e` passam.
- [ ] Auditoria axe sem violações novas na página de entrada.

## Segurança — pontos de atenção

- Nunca expor `GOOGLE_CLIENT_SECRET` no front-end.
- Sempre usar `state` + PKCE e conferir o `redirect_uri`.
- Validar o `id_token` no servidor; não confiar no que o navegador envia.
- Guardar a sessão em cookie `HttpOnly`, `Secure`, `SameSite=Lax`.
- Só aceitar `email_verified === true`.
- Registrar em log as falhas de autenticação, sem gravar tokens.

## Referências

- Google Identity — OpenID Connect: <https://developers.google.com/identity/openid-connect/openid-connect>
- OAuth 2.0 para aplicativos da Web: <https://developers.google.com/identity/protocols/oauth2/web-server>
- SvelteKit — Hooks e cookies: <https://svelte.dev/docs/kit/hooks>

## Andamento

Implementado nesta branch:

- [x] Banco PostgreSQL `talentoo` com esquema em `database/` (usuarios, contas_google, sessoes, eventos_auth)
- [x] Cliente OAuth criado no Google Cloud (`Talentoo Web`)
- [x] Rotas `/api/auth/google`, `/callback`, `/login`, `/logout`, `/sessao`
- [x] `hooks.server.js` carregando a sessão do cookie
- [x] Botão "Continuar com o Google" na página de entrada
- [x] Login por senha usando a conta de demonstração do banco
- [x] `npm run check`, `npm run lint` e testes e2e (computador e celular) passando

Pendente / próximo passo:

- [ ] Cadastrar a URI de retorno de produção no Google Cloud Console
- [x] Cadastro de novos usuários (`/api/auth/register`)
- [ ] Imagem/logotipo no consentimento e publicação do app (fora do modo de teste)
