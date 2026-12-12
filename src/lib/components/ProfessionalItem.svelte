<!--
	Linha de um profissional em listas. O nome é o único link; a área inteira é clicável
	(o link "estica" sobre o item), mas o leitor de tela ouve um link só, sem repetição.
-->
<script>
	import { resolve } from '$app/paths';
	import Avatar from './Avatar.svelte';
	import Rating from './Rating.svelte';
	import Icon from './Icon.svelte';
	import { disponibilidades, experiencias } from '#lib/data/catalogo.js';

	/** @type {{ p: import('#lib/data/profissionais.js').Profissional, headingLevel?: 2 | 3, compact?: boolean }} */
	let { p, headingLevel = 3, compact = false } = $props();
</script>

<article class="item" class:compacto={compact}>
	<Avatar name={p.name} avatar={p.avatar} size={compact ? 64 : 80} />

	<div class="corpo">
		<svelte:element this={`h${headingLevel}`} class="nome">
			<a href={resolve('/profissional/[id]', { id: String(p.id) })}>{p.name}</a>
		</svelte:element>
		<p class="oficio">{p.category}</p>

		<ul class="fatos">
			<li><Rating rating={p.rating} count={p.reviewsCount} /></li>
			<li><Icon name="pin" size={16} /> {p.location}</li>
			{#if !compact && p.experience && experiencias[p.experience]}
				<li><Icon name="clock" size={16} /> {experiencias[p.experience]} de experiência</li>
			{/if}
		</ul>

		{#if !compact}
			<p class="resumo">{p.summary}</p>
			{#if p.bio && p.bio !== p.summary}
				<p class="bio">{p.bio}</p>
			{/if}
		{/if}
	</div>

	{#if p.availability && disponibilidades[p.availability]}
		<p class="agenda agenda-{p.availability}">{disponibilidades[p.availability]}</p>
	{/if}
</article>

<style>
	.item {
		position: relative;
		display: grid;
		grid-template-columns: auto 1fr;
		gap: var(--esp-2) var(--esp-4);
		align-items: start;
		padding: var(--esp-5);
		background: var(--branco);
		border: 1px solid var(--borda);
		border-left: 6px solid var(--azul);
		border-radius: var(--raio-p);
	}

	.item:hover {
		border-left-color: var(--ipe);
	}

	/* Foco no link destaca o item inteiro */
	.item:has(.nome a:focus-visible) {
		outline: 3px solid var(--azul-noite);
		outline-offset: 2px;
		box-shadow: 0 0 0 6px var(--ipe);
	}

	.corpo {
		min-width: 0;
	}

	@media (max-width: 30rem) {
		.item {
			padding: var(--esp-4);
		}

		.item > :global(.avatar) {
			width: 56px;
			height: 56px;
		}

		.resumo {
			margin-left: calc(-56px - var(--esp-4));
		}
	}

	.nome {
		font-size: var(--t1);
		margin-bottom: 0;
	}

	.nome a {
		color: var(--azul-noite);
		text-decoration: underline;
		text-decoration-color: var(--azul-ceu);
		text-decoration-thickness: 2px;
	}

	.nome a:hover {
		text-decoration-color: var(--azul);
	}

	.nome a:focus-visible {
		outline: none;
		box-shadow: none;
	}

	/* Link esticado: área clicável do item todo */
	.nome a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.oficio {
		margin: 0 0 var(--esp-2);
		color: var(--azul);
		font-weight: 700;
	}

	.fatos {
		list-style: none;
		padding: 0;
		margin: 0 0 var(--esp-2);
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-1) var(--esp-4);
		font-size: var(--t-1);
	}

	.fatos li {
		display: inline-flex;
		align-items: center;
		gap: var(--esp-1);
	}

	.resumo {
		margin: 0;
		color: var(--texto-2);
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.bio {
		margin: 0;
		font-size: 0.9rem;
		color: var(--texto-2);
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.agenda {
		grid-column: 1 / -1;
		justify-self: start;
		margin: 0;
		padding: var(--esp-1) var(--esp-3);
		border-radius: 999px;
		font-size: var(--t-1);
		font-weight: 700;
		background: var(--azul-nevoa);
		color: var(--azul-noite);
	}

	.agenda-imediata {
		background: var(--ok-fundo);
		color: #154d2d;
	}

	@media (min-width: 40rem) {
		.item {
			grid-template-columns: auto 1fr auto;
		}

		.agenda {
			grid-column: 3;
			grid-row: 1;
		}
	}
</style>
