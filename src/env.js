// Variáveis de ambiente do Talentoo (SvelteKit 3).
//
// As declaradas aqui ficam disponíveis em:
//   $app/env/private  (só no servidor)  → import { DATABASE_URL } from '$app/env/private';
//   $app/env/public   (cliente e servidor, se public: true)
//
// Os valores vêm do .env (desenvolvimento) ou do ambiente do servidor (produção).

import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'String de conexão do PostgreSQL.',
		schema: (valor) => valor ?? 'postgresql://talentoo:123@127.0.0.1:5432/talentoo'
	},
	GOOGLE_CLIENT_ID: {
		description: 'Client ID do OAuth no Google Cloud Console.'
	},
	GOOGLE_CLIENT_SECRET: {
		description: 'Client secret do OAuth (nunca vai para o navegador).'
	},
	GOOGLE_REDIRECT_URI: {
		description: 'Opcional: sobrescreve a URL de retorno do Google.',
		schema: (valor) => valor || undefined
	},
	EMAIL_FROM: {
		description: 'E-mail que envia os códigos de recuperação de senha.',
		schema: (valor) => valor || 'talysonoficial12@gmail.com'
	},
	EMAIL_NOME: {
		description: 'Nome que aparece como remetente.',
		schema: (valor) => valor || 'Talentoo'
	},
	SMTP_URL: {
		description:
			'Servidor de e-mail (ex.: smtp://usuario:senha@smtp.brevo.com:587). Sem isso, o código aparece no console.',
		schema: (valor) => valor || undefined
	}
});
