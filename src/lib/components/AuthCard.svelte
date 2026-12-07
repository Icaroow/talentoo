<!-- Moldura das telas de conta (entrar, cadastro, recuperar senha). -->
<script>
	/** @type {{ titulo: string, subtitulo?: string, children: import('svelte').Snippet, rodape?: import('svelte').Snippet }} */
	let { titulo, subtitulo = '', children, rodape } = $props();
</script>

<div class="container fundo">
	<div class="cartao">
		<h1>{titulo}</h1>
		{#if subtitulo}<p class="sub">{subtitulo}</p>{/if}
		{@render children()}
	</div>
	{#if rodape}
		<div class="rodape">{@render rodape()}</div>
	{/if}
</div>

<style>
	.fundo {
		padding-block: var(--esp-6) var(--esp-8);
		max-width: 36rem;
	}

	.cartao {
		background: var(--branco);
		border: 1px solid var(--borda);
		border-top: 6px solid var(--azul);
		border-radius: var(--raio-m);
		padding: var(--esp-5);
	}

	@media (min-width: 40rem) {
		.cartao {
			padding: var(--esp-6) var(--esp-7);
		}
	}

	h1 {
		font-size: var(--t3);
	}

	.sub {
		color: var(--texto-2);
		margin-bottom: var(--esp-5);
	}

	.rodape {
		margin-top: var(--esp-5);
		text-align: center;
	}

	.rodape :global(p) {
		max-width: none;
	}
</style>
