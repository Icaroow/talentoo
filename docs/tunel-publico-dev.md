# Expor o servidor local na internet (túnel HTTPS)

Objetivo: alguém em **outra rede** (outro celular/computador, fora do Wi-Fi) acessa o
Talentoo rodando na máquina de desenvolvimento, **com o login do Google funcionando**.

> Resumo: `npm run dev` + túnel da Cloudflare (`cloudflared`) + a URL do túnel
> cadastrada como URI de retorno no Google Cloud Console.

## Por que túnel e não IP público?

- O Google **só aceita `http` para `localhost`**. Uma URI de retorno em IP público ou
  domínio precisa ser **HTTPS** (`redirect_uri_mismatch` caso contrário).
- A máquina está atrás de roteador (NAT) com IP público dinâmico; abrir porta exigiria
  acesso ao roteador, IP fixo/DNS dinâmico e um certificado TLS.
- O túnel resolve tudo: cria uma URL `https://<algo>.trycloudflare.com` que aponta
  para `http://localhost:<porta>`, sem configurar roteador.

## Ambiente onde foi feito

- Fedora Linux, projeto em `~/Documents/GitHub/talentoo`
- `cloudflared` instalado em `~/.local/bin/cloudflared`
- PostgreSQL local (ver `database/README.md`)
- `.env` (não versionado) com `DATABASE_URL`, `GOOGLE_CLIENT_ID`,
  `GOOGLE_CLIENT_SECRET` e `GOOGLE_REDIRECT_URI`

## Passo a passo

### 1. Instalar o cloudflared (uma vez)

```bash
mkdir -p ~/.local/bin
curl -sL -o ~/.local/bin/cloudflared \
  https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64
chmod +x ~/.local/bin/cloudflared
~/.local/bin/cloudflared --version
```

### 2. Liberar o domínio do túnel no Vite

Em `vite.config.js` já existe:

```js
server: {
	allowedHosts: ['.trycloudflare.com'];
}
```

Sem isso o Vite responde "Blocked request. This host is not allowed."

### 3. Subir o servidor de desenvolvimento

```bash
cd ~/Documents/GitHub/talentoo

# Se já houver outro Vite rodando no mesmo projeto (ex.: na 5173),
# use outra porta + --bypass-lock:
setsid nohup npm run dev -- --port 5174 --bypass-lock \
  > /tmp/talentoo-dev.log 2>&1 < /dev/null &

sleep 8 && grep -E "ready|Local|error" /tmp/talentoo-dev.log
```

### 4. Subir o túnel

```bash
setsid nohup ~/.local/bin/cloudflared tunnel --url http://localhost:5174 \
  --no-autoupdate > /tmp/cloudflared.log 2>&1 < /dev/null &

sleep 12
grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' /tmp/cloudflared.log | head -1
```

Guarde essa URL. Exemplo (temporário): `https://legacy-spas-defendant-surf.trycloudflare.com`

Teste:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://<url-do-tunel>/
```

### 5. Cadastrar a URI de retorno no Google

1. Abra <https://console.cloud.google.com/auth/clients?project=talento-460023>
2. **Talentoo Web** → editar → **URIs de redirecionamento autorizados** → **Adicionar URI**
3. Cole: `https://<url-do-tunel>/api/auth/google/callback`
4. **Salvar** (pode levar alguns minutos para valer)

### 6. Dizer ao app qual é a URL pública

No `.env`:

```bash
GOOGLE_REDIRECT_URI=https://<url-do-tunel>/api/auth/google/callback
```

Reinicie o servidor (variáveis só são lidas na inicialização):

```bash
pkill -f "vite dev --port 5174" ; sleep 1
cd ~/Documents/GitHub/talentoo
setsid nohup npm run dev -- --port 5174 --bypass-lock \
  > /tmp/talentoo-dev.log 2>&1 < /dev/null &
```

Conferir:

```bash
curl -s -o /dev/null -w '%{redirect_url}\n' https://<url-do-tunel>/api/auth/google \
  | sed 's/.*redirect_uri=\([^&]*\).*/\1/'
# deve mostrar https%3A%2F%2F<url-do-tunel>%2Fapi%2Fauth%2Fgoogle%2Fcallback
```

Abra `https://<url-do-tunel>/api/auth/google` no navegador: deve aparecer a escolha de
conta do Google (sem erro 400).

### 7. Usuários de teste

Enquanto o app estiver em **"Testando"** (Público-alvo no console), só contas listadas
em **Usuários de teste** conseguem entrar com Google:

<https://console.cloud.google.com/auth/audience?project=talento-460023>

O e-mail precisa estar associado a uma Conta Google real; contas de outros provedores
ou domínios não elegíveis são recusadas ("As contas não qualificadas não foram adicionadas").
Alternativa para teste: entrar com `demo` / `talentoo123`.

## Recomendações

- **Só para teste.** É um servidor de desenvolvimento exposto: qualquer pessoa com o
  link acessa. Não coloque dados reais.
- **A URL do túnel rápido muda a cada reinício.** Se mudar, repita os passos 5 e 6.
- Para um **endereço fixo**, use um túnel nomeado da Cloudflare com um domínio próprio
  (ex.: `talentoo.exemplo.com.br`) ou publique num serviço de hospedagem Node
  (`node build` com `adapter-node`).
- O computador precisa ficar **ligado** e os processos rodando.
- Não versione o `.env` (contém o segredo do cliente OAuth). O `.gitignore` já cobre.
- Se for expor de verdade, rode o build de produção (`npm run build` +
  `ORIGIN=https://... node build`) em vez do servidor de desenvolvimento.
- O HMR (recarga automática) pode não funcionar pelo túnel; a página em si funciona.

## Desligar / verificar

```bash
pgrep -af cloudflared          # túnel
pgrep -af "vite dev"           # servidor
pkill -f "cloudflared tunnel"  # para o túnel
pkill -f "vite dev --port 5174"
```

## Contexto para a próxima IA

- Arquitetura e banco: `docs/branch-login-com-google.md` e `database/README.md`
- Rotas de login: `src/routes/api/auth/*`, sessão em `src/lib/server/sessao.js`
- Variáveis de ambiente declaradas em `src/env.js`
- O log do túnel fica em `/tmp/cloudflared.log` e o do servidor em `/tmp/talentoo-dev.log`
