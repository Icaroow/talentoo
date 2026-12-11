<script>
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/Icon.svelte';
	import ProfessionalItem from '#lib/components/ProfessionalItem.svelte';
	import { categorias, cidades } from '#lib/data/catalogo.js';

	/** @type {import('#lib/data/profissionais.js').Profissional[]} */
	let profissionais = $state([]);

	const destaques = $derived(
		[...profissionais]
			.sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount)
			.slice(0, 3)
	);

	const oficios = $derived(new Set(profissionais.map((p) => p.category)).size);

	onMount(async () => {
		try {
			const resposta = await fetch('/api/profissionais', {
				headers: { accept: 'application/json' }
			});
			if (resposta.ok) profissionais = (await resposta.json()).profissionais ?? [];
		} catch {
			/* a página inicial continua funcionando sem os destaques */
		}
	});
</script>

<svelte:head>
	<title>Talentoo: profissionais autônomos em Parauapebas e região</title>
	<meta
		name="description"
		content="Encontre eletricistas, manicures, professores, encanadores e outros profissionais autônomos em Parauapebas, Canaã dos Carajás, Curionópolis e Marabá."
	/>
</svelte:head>

<section class="topo" aria-labelledby="titulo-inicio">
	<div class="container topo-grade">
		<div class="chamada">
			<h1 id="titulo-inicio">Encontre quem faz o serviço, perto de você.</h1>
			<p class="sub">
				{oficios} tipos de profissionais autônomos em Parauapebas, Canaã dos Carajás, Curionópolis e Marabá.
				Veja avaliações de outros clientes e fale direto com quem vai fazer o trabalho.
			</p>
		</div>

		<!-- Funciona até sem JavaScript: envia para /buscar?q=...&cidade=... -->
		<form
			class="busca"
			action={resolve('/buscar')}
			method="get"
			role="search"
			aria-label="Buscar profissionais"
		>
			<div class="busca-campo">
				<label for="busca-q">O que você precisa?</label>
				<input
					id="busca-q"
					name="q"
					type="search"
					autocomplete="off"
					aria-describedby="busca-q-dica"
				/>
				<p id="busca-q-dica" class="dica">Exemplos: eletricista, manicure, aula de matemática</p>
			</div>
			<div class="busca-campo">
				<label for="busca-cidade">Cidade</label>
				<select id="busca-cidade" name="cidade">
					<option value="">Todas as cidades</option>
					{#each cidades as c (c)}<option value={c}>{c}</option>{/each}
				</select>
			</div>
			<button class="botao botao-principal" type="submit">
				<Icon name="search" /> Buscar profissionais
			</button>
		</form>
	</div>
</section>

<section class="container secao" aria-labelledby="titulo-servicos">
	<h2 id="titulo-servicos">Escolha pelo tipo de serviço</h2>
	<ul class="servicos">
		{#each categorias as c (c.slug)}
			<li>
				<a href={resolve(`/buscar?categoria=${c.slug}`)}>
					<span class="servico-icone"><Icon name={c.icon} size={26} /></span>
					{c.nome}
				</a>
			</li>
		{/each}
	</ul>
</section>

<section class="faixa" aria-labelledby="titulo-destaques">
	<div class="container secao">
		<div class="cabeca">
			<h2 id="titulo-destaques">Profissionais mais bem avaliados</h2>
			<a href={resolve('/buscar?ordem=nota')}>Ver todos os profissionais</a>
		</div>
		{#if destaques.length}
			<ul class="lista">
				{#each destaques as p (p.id)}
					<li><ProfessionalItem {p} compact /></li>
				{/each}
			</ul>
		{:else}
			<p class="texto-2">
				Nenhum profissional cadastrado ainda.
				<a href={resolve('/cadastro?tipo=profissional')}>
					Seja o primeiro a oferecer seus serviços
				</a>.
			</p>
		{/if}
	</div>
</section>

<section class="container secao" aria-labelledby="titulo-como">
	<h2 id="titulo-como">Como contratar pelo Talentoo</h2>
	<ol class="passos">
		<li>
			<h3>Busque</h3>
			<p>Diga o serviço e a cidade. Filtre por nota, experiência e quando a pessoa pode atender.</p>
		</li>
		<li>
			<h3>Compare</h3>
			<p>
				Veja no perfil os serviços oferecidos, os trabalhos feitos e o que outros clientes disseram.
			</p>
		</li>
		<li>
			<h3>Combine direto</h3>
			<p>
				Peça um orçamento pelo perfil. Preço, data e forma de pagamento são acertados entre vocês.
			</p>
		</li>
	</ol>
	<p><a href={resolve('/como-funciona')}>Saiba mais sobre como funciona</a></p>
</section>

<section class="profissional" aria-labelledby="titulo-profissional">
	<div class="container profissional-grade">
		<div>
			<h2 id="titulo-profissional">Trabalha por conta própria?</h2>
			<p>
				Crie um perfil gratuito, mostre seus trabalhos e receba pedidos de orçamento de clientes da
				sua cidade. Você decide preço, horário e quais serviços aceita.
			</p>
		</div>
		<a class="botao botao-principal" href={resolve('/cadastro?tipo=profissional')}>
			Criar meu perfil de profissional
		</a>
	</div>
</section>

<style>
	/* ---------- Topo: título + busca ---------- */
	.topo {
		background: var(--azul);
		color: var(--branco);
		padding-block: var(--esp-7) var(--esp-8);
		/* faixa ipê na base: assinatura visual */
		border-bottom: 10px solid var(--ipe);
	}

	.topo-grade {
		display: grid;
		gap: var(--esp-6);
		align-items: end;
	}

	@media (min-width: 64rem) {
		.topo-grade {
			grid-template-columns: 1.15fr 1fr;
			gap: var(--esp-7);
		}
	}

	h1 {
		font-size: var(--t4);
		font-weight: 800;
		line-height: 1.05;
		max-width: 14ch;
		margin-bottom: var(--esp-4);
	}

	.sub {
		font-size: var(--t1);
		color: #e6edf5;
		margin: 0;
	}

	.busca {
		background: var(--branco);
		color: var(--azul-noite);
		border-radius: var(--raio-m);
		padding: var(--esp-5);
		box-shadow: 0 6px 0 var(--azul-noite);
	}

	.busca-campo {
		margin-bottom: var(--esp-4);
	}

	.busca label {
		display: block;
		font-weight: 700;
		margin-bottom: var(--esp-1);
	}

	.busca input,
	.busca select {
		width: 100%;
		min-height: 3rem;
		padding: var(--esp-2) var(--esp-3);
		border: 2px solid var(--borda-campo);
		border-radius: var(--raio-p);
		background: var(--branco);
		font-size: var(--t1);
	}

	.dica {
		margin: var(--esp-1) 0 0;
		font-size: var(--t-1);
		color: var(--texto-2);
	}

	.busca .botao {
		width: 100%;
		min-height: 3.25rem;
		font-size: var(--t1);
	}

	/* ---------- Serviços ---------- */
	.servicos {
		list-style: none;
		padding: 0;
		margin: var(--esp-5) 0 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: var(--esp-3);
	}

	.servicos a {
		display: flex;
		align-items: center;
		gap: var(--esp-3);
		height: 100%;
		min-height: 4rem;
		padding: var(--esp-3) var(--esp-4);
		background: var(--branco);
		border: 2px solid var(--borda);
		border-radius: var(--raio-p);
		color: var(--azul-noite);
		font-weight: 700;
		text-decoration: none;
	}

	.servicos a:hover {
		border-color: var(--azul);
		background: var(--azul-nevoa);
	}

	.servico-icone {
		display: inline-flex;
		color: var(--azul);
	}

	/* ---------- Destaques ---------- */
	.faixa {
		background: var(--azul-nevoa);
	}

	.cabeca {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--esp-2) var(--esp-5);
		margin-bottom: var(--esp-5);
	}

	.cabeca h2 {
		margin: 0;
	}

	.cabeca a {
		font-weight: 700;
	}

	.lista {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: var(--esp-3);
	}

	/* ---------- Passos (sequência real: por isso numerados) ---------- */
	.passos {
		list-style: none;
		counter-reset: passo;
		padding: 0;
		margin: var(--esp-5) 0;
		display: grid;
		gap: var(--esp-5);
	}

	@media (min-width: 48rem) {
		.passos {
			grid-template-columns: repeat(3, 1fr);
		}
	}

	.passos li {
		counter-increment: passo;
		border-top: 4px solid var(--azul);
		padding-top: var(--esp-4);
	}

	.passos h3::before {
		content: counter(passo) '. ';
		color: var(--azul);
	}

	.passos p {
		margin: 0;
		color: var(--texto-2);
	}

	/* ---------- Chamada para profissionais ---------- */
	.profissional {
		background: var(--ipe-claro);
		border-top: 4px solid var(--ipe);
	}

	.profissional-grade {
		display: grid;
		gap: var(--esp-4);
		align-items: center;
		padding-block: var(--esp-7);
	}

	.profissional p {
		margin: 0;
	}

	@media (min-width: 48rem) {
		.profissional-grade {
			grid-template-columns: 1fr auto;
			gap: var(--esp-7);
		}
	}
</style>
