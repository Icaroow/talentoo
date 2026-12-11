# Fluxo de login — Talentoo

## Entrar (`/entrar`)

Duas portas: **Continuar com o Google** ou **e-mail/senha**.

- **Google** → `/api/auth/google` → consentimento → `/api/auth/google/callback`
  - conta Google já vinculada → entra
  - mesmo e-mail já cadastrado → vincula à conta
  - nada existe → cria `usuarios` + `contas_google`
- **Senha** → `POST /api/auth/login` (e-mail ou apelido)

Nos dois casos abre uma sessão (cookie HttpOnly; no banco só o hash do token).

## Escolha de tipo

- Se a pessoa **nunca escolheu** (ex.: primeiro login com Google), o site manda
  para `/completar-perfil`.
- Lá ela escolhe **Contratar serviços** (cliente) ou **Oferecer meus serviços**
  (profissional). Profissional mostra cidade, tipo de serviço e experiência.
- Isso grava `usuarios.tipo` e, se profissional, cria/atualiza a linha em
  `profissionais` (`POST /api/auth/tipo`).

## Cadastro (`/cadastro`)

O formulário já pergunta o tipo; os campos de profissional aparecem na hora.
`POST /api/auth/register` cria o usuário (senha em hash scrypt), o perfil
profissional quando for o caso, e já entra na conta.

## Banco

`usuarios` · `contas_google` · `sessoes` · `eventos_auth` · `profissionais`

## Contas de teste

- Senha: `demo` / `talentoo123`
- Google: só os e-mails em **Usuários de teste** do Google Cloud Console conseguem
  entrar com Google.
- **Quer testar o login com Google?** Comente neste card com o seu e-mail e marque o
  Talyson (`@talyson17`), que ele adiciona o seu e-mail à lista de usuários de teste.
