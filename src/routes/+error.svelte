<script>
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { categorias } from '#lib/data/catalogo.js';

	const naoEncontrada = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{naoEncontrada ? 'Página não encontrada' : 'Algo deu errado'} | Talentoo</title>
</svelte:head>

<div class="container secao erro">
	{#if naoEncontrada}
		<h1>Não encontramos esta página</h1>
		<p>
			O endereço pode estar errado, ou o perfil que você procura não está mais no Talentoo. Confira
			o endereço ou siga por um dos caminhos abaixo.
		</p>
	{:else}
		<h1>Algo deu errado</h1>
		<p>Tente carregar a página de novo. Se continuar, fale com a gente pela página de contato.</p>
	{/if}

	<div class="acoes">
		<a class="botao botao-principal" href={resolve('/buscar')}>Encontrar profissionais</a>
		<a class="botao botao-contorno" href={resolve('/')}>Ir para o início</a>
	</div>

	<h2>Serviços mais procurados</h2>
	<ul class="servicos">
		{#each categorias.slice(0, 6) as c (c.slug)}
			<li><a href={resolve(`/buscar?categoria=${c.slug}`)}>{c.nome}</a></li>
		{/each}
	</ul>
</div>

<style>
	.erro {
		max-width: 48rem;
	}

	h1 {
		font-size: var(--t4);
	}

	.acoes {
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-3);
		margin-block: var(--esp-5) var(--esp-7);
	}

	h2 {
		font-size: var(--t1);
	}

	.servicos {
		padding-left: var(--esp-5);
	}

	.servicos a {
		display: inline-block;
		padding-block: var(--esp-2);
	}
</style>
