// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	/** Versão do app, injetada pelo Vite a partir de package.json. */
	const __VERSAO_APP__: string;

	namespace App {
		// interface Error {}
		interface Locals {
			usuario: import('#lib/server/sessao.js').UsuarioSessao | null;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
