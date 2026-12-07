<!-- Faixa de título usada nas páginas institucionais. -->
<script>
	/** @type {{ titulo: string, texto?: string }} */
	let { titulo, texto = '' } = $props();
</script>

<div class="cabeca">
	<div class="container">
		<h1>{titulo}</h1>
		{#if texto}<p>{texto}</p>{/if}
	</div>
</div>

<style>
	.cabeca {
		background: var(--azul);
		color: var(--branco);
		border-bottom: 6px solid var(--ipe);
		padding-block: var(--esp-6);
	}

	h1 {
		font-size: var(--t3);
	}

	p {
		margin: 0;
		font-size: var(--t1);
		color: #e6edf5;
	}
</style>
