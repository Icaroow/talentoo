# Quem envia os e-mails (remetente)

Os códigos de recuperação de senha saem do endereço configurado em **`EMAIL_FROM`**.

## Hoje

| Onde                   | Valor                                   |
| ---------------------- | --------------------------------------- |
| `.env`                 | `EMAIL_FROM=talysonoficial12@gmail.com` |
| Padrão em `src/env.js` | `talysonoficial12@gmail.com`            |

> O `.env` não vai para o Git. Se ele não existir, o padrão de `src/env.js` é usado.

## Quando criar o e-mail corporativo

Basta alterar o `.env` (e as variáveis de ambiente do servidor em produção):

```bash
EMAIL_FROM=contato@seudominio.com.br
EMAIL_NOME=Talentoo
SMTP_URL=smtp://usuario:senha@smtp.seuprovedor.com:587
```

- **`EMAIL_FROM`**: endereço que aparece como remetente.
- **`EMAIL_NOME`**: nome exibido (padrão "Talentoo").
- **`SMTP_URL`**: servidor que realmente envia. Sem ele, o código aparece no console do servidor e nada é enviado.

## Onde isso está no código

| Arquivo                   | Para quê                                        |
| ------------------------- | ----------------------------------------------- |
| `src/env.js`              | Declara `EMAIL_FROM`, `EMAIL_NOME` e `SMTP_URL` |
| `src/lib/server/email.js` | Envia via Nodemailer (ou imprime no console)    |
| `.env` / `.env.example`   | Valores locais                                  |

## Para testar de verdade agora

Com uma conta Gmail:

1. Ative a verificação em duas etapas na conta.
2. Gere uma **senha de app** (Conta Google → Segurança → Senhas de app).
3. No `.env`:
   ```bash
   SMTP_URL=smtp://talysonoficial12@gmail.com:SUA_SENHA_DE_APP@smtp.gmail.com:587
   ```
4. Reinicie o `npm run dev`.

Para produção, o ideal é um provedor de e-mail (Brevo, Resend, Mailgun) com o domínio verificado (SPF/DKIM), porque Gmail tem limite de envio.
