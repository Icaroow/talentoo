<!--
	Mensagem de retorno (sucesso, erro, informação). Use no lugar de alert().
	Para o leitor de tela anunciar, coloque dentro de um contêiner que já existe na página:
	<div role="status">{#if mensagem}<Notice …/>{/if}</div>
-->
<script>
	import Icon from './Icon.svelte';

	/** @type {{ tipo?: 'ok' | 'erro' | 'info', titulo?: string, children: import('svelte').Snippet }} */
	let { tipo = 'info', titulo = '', children } = $props();

	const icone = $derived(tipo === 'ok' ? 'check' : tipo === 'erro' ? 'alert' : 'info');
</script>

<div class="aviso aviso-{tipo}">
	<Icon name={icone} size={24} />
	<div>
		{#if titulo}<p class="titulo">{titulo}</p>{/if}
		{@render children()}
	</div>
</div>

<style>
	.aviso {
		display: flex;
		gap: var(--esp-3);
		align-items: flex-start;
		padding: var(--esp-4);
		border-radius: var(--raio-p);
		border-left: 6px solid;
		margin-bottom: var(--esp-5);
	}

	.aviso :global(svg) {
		flex-shrink: 0;
		margin-top: 2px;
	}

	.aviso :global(p:last-child) {
		margin-bottom: 0;
	}

	.titulo {
		font-weight: 700;
		margin-bottom: var(--esp-1);
	}

	.aviso-ok {
		background: var(--ok-fundo);
		border-color: var(--ok);
		color: #154d2d;
	}

	.aviso-erro {
		background: var(--erro-fundo);
		border-color: var(--erro);
		color: #7a1a12;
	}

	.aviso-info {
		background: var(--azul-nevoa);
		border-color: var(--azul);
	}
</style>
