<script>
	import '../app.css';
	import { onMount } from 'svelte';
	import { sessao } from '#lib/auth.svelte.js';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';

	/** @type {{children: import('svelte').Snippet}} */
	let { children } = $props();

	onMount(() => sessao.carregar());
</script>

<a class="pular" href="#conteudo">Pular para o conteúdo</a>

<SiteHeader />

<main id="conteudo" tabindex="-1">
	{@render children()}
</main>

<SiteFooter />

<style>
	/* Link "pular" aparece só ao receber foco pelo teclado (primeiro Tab da página) */
	.pular {
		position: absolute;
		top: var(--esp-2);
		left: var(--esp-2);
		z-index: 100;
		padding: var(--esp-3) var(--esp-4);
		background: var(--ipe);
		color: var(--azul-noite);
		font-weight: 700;
		border: 2px solid var(--azul-noite);
		border-radius: var(--raio-p);
		transform: translateY(-200%);
	}

	.pular:focus {
		transform: none;
	}

	main {
		flex: 1;
	}

	main:focus {
		outline: none;
	}
</style>
