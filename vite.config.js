import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';

// Versão exibida no rodapé: vem de package.json (um só lugar para atualizar).
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
	define: {
		__VERSAO_APP__: JSON.stringify(version)
	},
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Servidor Node: necessário para o login com Google (as rotas /api
			// trocam o código OAuth pelo token e gravam a sessão).
			// As páginas públicas continuam sendo pré-renderizadas em build/.
			adapter: adapter(),

			// Pasta dos arquivos gerados (JS/CSS). "app" em vez de "_app" porque algumas
			// hospedagens reservam nomes que começam com "_".
			appDir: 'app',

			// ROUTER=hash gera uma versão que funciona até sem configurar o servidor
			// (as rotas ficam como #/buscar). Usado na prévia; o padrão é URL normal.
			router: { type: process.env.ROUTER === 'hash' ? 'hash' : 'pathname' },

			// BASE_PATH permite publicar em subpasta, ex.: GitHub Pages em /talentoo
			paths: { base: /** @type {'' | `/${string}`} */ (process.env.BASE_PATH ?? '') }
		})
	],
	// Permite acessar o servidor de desenvolvimento pelo túnel público
	// (cloudflared quick tunnel). Só afeta o `npm run dev`.
	server: {
		allowedHosts: ['.trycloudflare.com']
	},
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.js',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
