# Talentoo

Plataforma que conecta quem precisa de um serviço a profissionais autônomos de Parauapebas, Canaã dos Carajás, Curionópolis e Marabá (PA). Projeto acadêmico da FADESA.

> **Estado atual:** front-end completo, **sem backend**. Login, cadastro, pedidos de orçamento e contato são simulados no navegador; nada é enviado ou salvo em servidor.

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo.

```bash
npm install
npm run dev          # abre em http://localhost:5173
```

**Conta de demonstração:** usuário `demo`, senha `talentoo123`.

## Comandos

| Comando                     | O que faz                                                                    |
| --------------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`               | Servidor de desenvolvimento com recarga automática                           |
| `npm run build`             | Gera o site estático em `build/`                                             |
| `npm run preview`           | Abre o site gerado, como ficará publicado                                    |
| `npm run check`             | Confere tipos e os avisos de acessibilidade do Svelte                        |
| `npm run lint`              | Confere formatação (Prettier) e regras de código (ESLint)                    |
| `npm run format`            | Formata todo o código                                                        |
| `npm run test:unit`         | Testes das regras de busca e formatação (Vitest)                             |
| `npm run test:e2e:instalar` | Baixa o navegador dos testes (só na primeira vez)                            |
| `npm run test:e2e`          | Testes de ponta a ponta + auditoria WCAG com axe, no computador e no celular |

Se já tiver o Chrome/Chromium instalado, dá para usá-lo nos testes:
`CHROMIUM_PATH=/caminho/do/chrome npm run test:e2e`.

## Stack

- [SvelteKit](https://svelte.dev/docs/kit) 3 com Svelte 5 (runes), JavaScript com tipos via JSDoc
- `@sveltejs/adapter-static`: cada página vira um `.html` pronto; funciona em qualquer hospedagem de arquivos
- Fonte self-hosted (sem Google Fonts): **Atkinson Hyperlegible Next**, criada pelo Braille Institute para leitura com baixa visão, em texto e títulos
- Ícones: `@lucide/svelte`
- Qualidade: svelte-check, ESLint, Prettier, Vitest, Playwright + axe-core, GitHub Actions

## Estrutura

```
src/
├── app.css                       Tokens (cores, tipografia, espaços), botões, foco
├── app.html                      Documento base (lang="pt-BR")
├── lib/
│   ├── auth.svelte.js            Sessão (login demo). Troque por API aqui.
│   ├── busca.js                  Filtros, ordenação e formatação (funções puras, testadas)
│   ├── validacao.js              Regras e mensagens de erro dos formulários
│   ├── data/
│   │   ├── profissionais.js      Os 15 profissionais (fonte única)
│   │   ├── solicitacoes.js       Pedidos de clientes
│   │   └── catalogo.js           Categorias, cidades, rótulos de filtros
│   └── components/
│       ├── SiteHeader / SiteFooter / PageHeader / AuthCard
│       ├── ProfessionalItem, Avatar, Rating, Notice, Icon
│       └── forms/                TextField, PasswordField, SelectField, ChoiceGroup,
│                                 Checkbox, ErrorSummary
└── routes/                       Uma pasta por página
    ├── +page.svelte              Início
    ├── buscar/                   Busca com filtros
    ├── profissional/[id]/        Perfil (15 páginas geradas no build)
    ├── entrar/ cadastro/ recuperar-senha/
    ├── pedidos/                  Pedidos de clientes (exige login)
    ├── como-funciona/ contato/ termos/ privacidade/
    └── +error.svelte             Página não encontrada
static/img/profissionais/         Fotos 300×300 em WebP
e2e/                              Testes de ponta a ponta e de acessibilidade
```

## Acessibilidade

Meta: **WCAG 2.2 nível AA**. Verificado automaticamente pelo axe em todas as páginas (`e2e/acessibilidade.e2e.js`), no computador e no celular, e pelos avisos de acessibilidade do compilador do Svelte.

O que já está feito:

- **Teclado:** link "Pular para o conteúdo"; foco sempre visível (contorno escuro + halo amarelo, visível em fundo claro e escuro); menu do celular fecha com Esc e devolve o foco; a janela de "Publicar pedido" usa `<dialog>` nativo, que prende o foco.
- **Leitor de tela:** um `h1` por página e títulos em ordem; regiões (`header`, `nav`, `main`, `footer`) nomeadas; título da aba muda a cada página; contagem de resultados anunciada quando os filtros mudam; estrelas lidas como "Nota 4,8 de 5, 127 avaliações"; ícones decorativos escondidos.
- **Formulários:** rótulo sempre visível (nada de placeholder no lugar do rótulo); dicas e erros ligados ao campo (`aria-describedby`, `aria-invalid`); resumo de erros no topo que recebe o foco e leva a cada campo; mensagens que dizem como corrigir; campos opcionais marcados como "(opcional)"; `autocomplete` certo para o navegador preencher sozinho.
- **Visual:** contraste de texto de pelo menos 4,5:1; bordas de campos com 3:1; áreas de toque de 44 px ou mais; nada rola para o lado em 320 px; texto cresce com o zoom do navegador; respeita "reduzir movimento" e o modo de alto contraste do Windows.
- **Linguagem:** texto simples, verbos de ação nos botões ("Buscar profissionais", "Enviar pedido de orçamento"), sem emojis no conteúdo (leitores de tela os leem em voz alta).

Ao criar uma página nova:

1. Use os componentes de `lib/components/forms/` em vez de `<input>` solto.
2. Toda imagem com significado precisa de `alt`; imagem decorativa usa `alt=""`.
3. Mensagens de retorno vão em `<Notice>` dentro de um `<div role="status">` que já exista na página. Nada de `alert()`.
4. Adicione a página à lista em `e2e/acessibilidade.e2e.js`.

## Publicar

```bash
npm run build      # gera build/, pronto para Netlify, Vercel, Cloudflare Pages etc.
```

- **GitHub Pages:** ative _Settings > Pages > Source: GitHub Actions_ e rode o workflow _Publicar no GitHub Pages_. Ele já define `BASE_PATH` com o nome do repositório.
- **Hospedagem sem configuração de rotas:** `npm run build:previa` gera uma versão com endereços do tipo `#/buscar`, que funciona em qualquer servidor de arquivos.

## Ligar a um backend

Os pontos de troca estão isolados:

| Hoje (simulado)                                       | Trocar por                              |
| ----------------------------------------------------- | --------------------------------------- |
| `sessao.entrar()` em `src/lib/auth.svelte.js`         | `POST /api/auth/login`                  |
| `src/lib/data/profissionais.js`                       | `GET /api/profissionais` num `+page.js` |
| `enviar()` em `routes/cadastro/+page.svelte`          | `POST /api/auth/register`               |
| `enviar()` em `routes/profissional/[id]/+page.svelte` | `POST /api/orcamentos`                  |
| `publicar()` em `routes/pedidos/+page.svelte`         | `POST /api/pedidos`                     |

O modelo do banco (MySQL) está na versão anterior do projeto, em `database/schema.sql`.

## Identidade visual

| Token          | Cor       | Uso                                             |
| -------------- | --------- | ----------------------------------------------- |
| `--azul`       | `#274C77` | Marca, links, botões secundários                |
| `--azul-noite` | `#14263D` | Texto principal, rodapé                         |
| `--ipe`        | `#F5C542` | Ação principal e foco (sempre com texto escuro) |
| `--azul-ceu`   | `#A3CEF1` | Só decoração, nunca atrás de texto branco       |
| `--papel`      | `#F6F8FA` | Fundo                                           |
| `--texto-2`    | `#4A5563` | Texto secundário                                |
