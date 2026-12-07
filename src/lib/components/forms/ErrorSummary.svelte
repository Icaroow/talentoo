<!--
	Resumo de erros no topo do formulário (padrão GOV.UK).
	Recebe o foco ao aparecer, para o leitor de tela anunciar; cada item leva ao campo.
-->
<script>
	import { tick } from 'svelte';

	/** @type {{ erros: { id: string, mensagem: string }[] }} */
	let { erros } = $props();

	/** @type {HTMLDivElement | undefined} */
	let caixa = $state();

	$effect(() => {
		if (erros.length) tick().then(() => caixa?.focus());
	});

	/** @param {MouseEvent} e @param {string} id */
	function irPara(e, id) {
		e.preventDefault();
		const campo = document.getElementById(id);
		campo?.focus();
		campo?.scrollIntoView({ block: 'center' });
	}
</script>

{#if erros.length}
	<div
		class="resumo"
		bind:this={caixa}
		tabindex="-1"
		role="group"
		aria-labelledby="resumo-erros-titulo"
	>
		<h2 id="resumo-erros-titulo">
			{erros.length === 1
				? 'Corrija 1 item para continuar'
				: `Corrija ${erros.length} itens para continuar`}
		</h2>
		<ul>
			{#each erros as e (e.id)}
				<li><a href="#{e.id}" onclick={(ev) => irPara(ev, e.id)}>{e.mensagem}</a></li>
			{/each}
		</ul>
	</div>
{/if}

<style>
	.resumo {
		border: 3px solid var(--erro);
		border-radius: var(--raio-p);
		background: var(--erro-fundo);
		padding: var(--esp-4) var(--esp-5);
		margin-bottom: var(--esp-6);
	}

	.resumo:focus {
		outline: 3px solid var(--azul-noite);
		outline-offset: 2px;
	}

	h2 {
		font-size: var(--t1);
		color: var(--erro);
	}

	ul {
		margin: 0;
		padding-left: var(--esp-5);
	}

	a {
		color: var(--erro);
		font-weight: 700;
	}
</style>
