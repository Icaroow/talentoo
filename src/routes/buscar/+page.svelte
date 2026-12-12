<script>
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { replaceState } from '$app/navigation';
	import Icon from '#lib/components/Icon.svelte';
	import ProfessionalItem from '#lib/components/ProfessionalItem.svelte';
	import ChoiceGroup from '#lib/components/forms/ChoiceGroup.svelte';
	import { categorias, cidades, disponibilidades, experiencias } from '#lib/data/catalogo.js';
	import { filtrarProfissionais, normalizar } from '#lib/busca.js';

	const POR_VEZ = 8;

	// Profissionais vêm do banco (GET /api/profissionais)
	let profissionais = $state(
		/** @type {import('#lib/data/profissionais.js').Profissional[]} */ ([])
	);
	let carregando = $state(true);
	let erroBusca = $state('');

	// Estado dos filtros
	let termoDigitado = $state('');
	let termo = $state('');
	let cidade = $state('');
	let categoria = $state('');
	let notaMinima = $state('0');
	/** @type {string[]} */
	let experiencia = $state([]);
	/** @type {string[]} */
	let disponibilidade = $state([]);
	/** @type {'relevancia' | 'nota' | 'experiencia' | 'recentes'} */
	let ordem = $state('relevancia');

	let mostrando = $state(POR_VEZ);
	let filtrosAbertos = $state(false);
	let pronto = $state(false);

	const resultado = $derived(
		filtrarProfissionais(profissionais, {
			termo,
			cidade,
			categoria,
			notaMinima: Number(notaMinima),
			experiencia,
			disponibilidade,
			ordem
		})
	);
	const visiveis = $derived(resultado.slice(0, mostrando));

	const filtrosAtivos = $derived(
		[cidade, categoria, notaMinima !== '0' ? notaMinima : ''].filter(Boolean).length +
			experiencia.length +
			disponibilidade.length
	);

	const contagem = $derived(
		resultado.length === 0
			? 'Nenhum profissional encontrado'
			: resultado.length === 1
				? '1 profissional encontrado'
				: `${resultado.length} profissionais encontrados`
	);

	// Lê os filtros do endereço (ex.: vindo da página inicial) ao abrir a página
	onMount(() => {
		// Só preenche o que veio no endereço, sem apagar o que a pessoa já escolheu
		const q = page.url.searchParams;
		const t = q.get('q');
		if (t) termo = termoDigitado = t;
		const c = normalizar(q.get('cidade'));
		if (c) cidade = cidades.find((x) => normalizar(x).startsWith(c)) ?? '';
		const cat = q.get('categoria') ?? '';
		if (categorias.some((x) => x.slug === cat)) categoria = cat;
		const o = q.get('ordem');
		if (o === 'nota' || o === 'experiencia' || o === 'recentes') ordem = o;
		pronto = true;

		carregarProfissionais();
	});

	async function carregarProfissionais() {
		try {
			const resposta = await fetch('/api/profissionais', {
				headers: { accept: 'application/json' }
			});
			const dados = await resposta.json();
			if (!resposta.ok)
				throw new Error(dados.erro ?? 'Não foi possível carregar os profissionais.');
			profissionais = dados.profissionais ?? [];
		} catch (err) {
			erroBusca =
				err instanceof Error ? err.message : 'Não foi possível carregar os profissionais.';
		} finally {
			carregando = false;
		}
	}

	// Mantém o endereço igual aos filtros, para dar para compartilhar o link
	$effect(() => {
		if (!pronto) return;
		const partes = Object.entries({
			q: termo,
			cidade,
			categoria,
			ordem: ordem === 'relevancia' ? '' : ordem
		})
			.filter(([, valor]) => valor)
			.map(([chave, valor]) => `${chave}=${encodeURIComponent(valor)}`);
		const busca = partes.join('&');
		if (`?${busca}` !== page.url.search && (busca || page.url.search)) {
			replaceState(busca ? resolve(`/buscar?${busca}`) : resolve('/buscar'), {});
		}
	});

	function aoMudarFiltro() {
		mostrando = POR_VEZ;
	}

	/** @param {SubmitEvent} e */
	function buscar(e) {
		e.preventDefault();
		termo = termoDigitado.trim();
		aoMudarFiltro();
	}

	function limpar() {
		termo = termoDigitado = '';
		cidade = categoria = '';
		notaMinima = '0';
		experiencia = [];
		disponibilidade = [];
		ordem = 'relevancia';
		aoMudarFiltro();
	}

	async function mostrarMais() {
		const primeiroNovo = mostrando;
		mostrando += POR_VEZ;
		await tick();
		// Leva o foco ao primeiro item novo, para quem usa teclado continuar dali
		/** @type {HTMLAnchorElement | null} */
		const link = document.querySelector(`#resultados > li:nth-child(${primeiroNovo + 1}) h2 a`);
		link?.focus();
	}
</script>

<svelte:head>
	<title>Encontrar profissionais | Talentoo</title>
	<meta
		name="description"
		content="Busque profissionais autônomos por serviço, cidade, nota e disponibilidade em Parauapebas e região."
	/>
</svelte:head>

<div class="faixa-busca">
	<div class="container">
		<h1>Encontrar profissionais</h1>
		<form
			class="barra-busca"
			role="search"
			aria-label="Buscar por serviço ou nome"
			onsubmit={buscar}
		>
			<label for="termo">Serviço ou nome do profissional</label>
			<div class="linha">
				<input id="termo" type="search" bind:value={termoDigitado} autocomplete="off" />
				<button class="botao botao-principal" type="submit"><Icon name="search" /> Buscar</button>
			</div>
		</form>
	</div>
</div>

<div class="container corpo">
	<button
		class="botao botao-contorno abrir-filtros"
		type="button"
		aria-expanded={filtrosAbertos}
		aria-controls="filtros"
		onclick={() => (filtrosAbertos = !filtrosAbertos)}
	>
		<Icon name="filters" />
		{filtrosAbertos ? 'Esconder filtros' : 'Mostrar filtros'}
		{#if filtrosAtivos}<span class="contador">({filtrosAtivos} ativos)</span>{/if}
	</button>

	<aside
		id="filtros"
		class="filtros"
		class:aberto={filtrosAbertos}
		aria-labelledby="titulo-filtros"
	>
		<div class="filtros-cabeca">
			<h2 id="titulo-filtros">Filtros</h2>
			{#if filtrosAtivos || termo}
				<button class="botao botao-texto" type="button" onclick={limpar}>Limpar tudo</button>
			{/if}
		</div>

		<div class="filtro">
			<label for="f-cidade">Cidade</label>
			<select id="f-cidade" bind:value={cidade} onchange={aoMudarFiltro}>
				<option value="">Todas as cidades</option>
				{#each cidades as c (c)}<option value={c}>{c}</option>{/each}
			</select>
		</div>

		<div class="filtro">
			<label for="f-categoria">Tipo de serviço</label>
			<select id="f-categoria" bind:value={categoria} onchange={aoMudarFiltro}>
				<option value="">Todos os serviços</option>
				{#each categorias as c (c.slug)}<option value={c.slug}>{c.nome}</option>{/each}
			</select>
		</div>

		<ChoiceGroup
			legend="Nota mínima"
			name="nota"
			type="radio"
			compact
			bind:value={notaMinima}
			onchange={aoMudarFiltro}
			options={[
				{ value: '0', label: 'Qualquer nota' },
				{ value: '4', label: '4 estrelas ou mais' },
				{ value: '4.5', label: '4,5 estrelas ou mais' },
				{ value: '4.8', label: '4,8 estrelas ou mais' }
			]}
		/>

		<ChoiceGroup
			legend="Quando pode atender"
			name="disponibilidade"
			compact
			bind:selected={disponibilidade}
			onchange={aoMudarFiltro}
			options={Object.entries(disponibilidades).map(([value, label]) => ({ value, label }))}
		/>

		<ChoiceGroup
			legend="Experiência"
			name="experiencia"
			compact
			bind:selected={experiencia}
			onchange={aoMudarFiltro}
			options={Object.entries(experiencias).map(([value, label]) => ({ value, label }))}
		/>

		<button
			class="botao botao-secundario botao-largo fechar-filtros"
			type="button"
			onclick={() => (filtrosAbertos = false)}
		>
			Ver {contagem.toLowerCase()}
		</button>
	</aside>

	<section class="resultados" aria-labelledby="titulo-resultados">
		<div class="resultados-cabeca">
			<!-- aria-live: o leitor de tela anuncia a contagem quando os filtros mudam -->
			<h2 id="titulo-resultados" aria-live="polite" aria-atomic="true">{contagem}</h2>
			<div class="ordem">
				<label for="ordem">Ordenar por</label>
				<select id="ordem" bind:value={ordem}>
					<option value="relevancia">Relevância</option>
					<option value="nota">Melhor nota</option>
					<option value="experiencia">Mais experiência</option>
					<option value="recentes">Chegaram por último</option>
				</select>
			</div>
		</div>

		{#if carregando}
			<div class="vazio"><p role="status">Carregando profissionais…</p></div>
		{:else if erroBusca}
			<div class="vazio">
				<p><strong>{erroBusca}</strong></p>
				<button class="botao botao-secundario" type="button" onclick={carregarProfissionais}>
					Tentar de novo
				</button>
			</div>
		{:else if resultado.length}
			<ul id="resultados" class="lista">
				{#each visiveis as p (p.id)}
					<li><ProfessionalItem {p} headingLevel={2} /></li>
				{/each}
			</ul>

			{#if resultado.length > mostrando}
				<p class="mais">
					<span class="texto-2">Mostrando {visiveis.length} de {resultado.length}.</span>
					<button class="botao botao-contorno" type="button" onclick={mostrarMais}>
						Mostrar mais profissionais
					</button>
				</p>
			{/if}
		{:else}
			<div class="vazio">
				<p><strong>Nenhum profissional combina com essa busca.</strong></p>
				<p>Tente outra palavra, escolha "Todas as cidades" ou tire alguns filtros.</p>
				<button class="botao botao-secundario" type="button" onclick={limpar}>
					Limpar busca e filtros
				</button>
			</div>
		{/if}
	</section>
</div>

<style>
	.faixa-busca {
		background: var(--azul);
		color: var(--branco);
		padding-block: var(--esp-6);
		border-bottom: 6px solid var(--ipe);
	}

	h1 {
		font-size: var(--t3);
	}

	.barra-busca label {
		display: block;
		font-weight: 700;
		margin-bottom: var(--esp-1);
	}

	.linha {
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-2);
		max-width: 44rem;
	}

	.linha input {
		flex: 1 1 14rem;
		min-height: 3rem;
		padding: var(--esp-2) var(--esp-3);
		border: 2px solid var(--azul-noite);
		border-radius: var(--raio-p);
		background: var(--branco);
		color: var(--azul-noite);
		font-size: var(--t1);
	}

	.linha .botao {
		min-height: 3rem;
	}

	.corpo {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--esp-5);
		padding-block: var(--esp-6) var(--esp-7);
	}

	/* ---------- Filtros ---------- */
	.abrir-filtros {
		justify-self: start;
	}

	.contador {
		font-weight: 400;
	}

	.filtros {
		display: none;
		background: var(--branco);
		border: 1px solid var(--borda);
		border-radius: var(--raio-m);
		padding: var(--esp-5);
		align-self: start;
	}

	.filtros.aberto {
		display: block;
	}

	.filtros-cabeca {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: var(--esp-3);
	}

	.filtros-cabeca h2 {
		font-size: var(--t1);
		margin: 0;
	}

	.filtro {
		margin-bottom: var(--esp-5);
	}

	.filtro label,
	.ordem label {
		display: block;
		font-weight: 700;
		margin-bottom: var(--esp-1);
	}

	select {
		width: 100%;
		min-height: var(--alvo-min);
		padding: var(--esp-2) var(--esp-3);
		border: 2px solid var(--borda-campo);
		border-radius: var(--raio-p);
		background: var(--branco);
	}

	@media (min-width: 60rem) {
		.corpo {
			grid-template-columns: 17rem minmax(0, 1fr);
			align-items: start;
		}

		.abrir-filtros,
		.fechar-filtros {
			display: none;
		}

		.filtros {
			display: block;
			position: sticky;
			top: var(--esp-4);
		}
	}

	/* ---------- Resultados ---------- */
	.resultados {
		min-width: 0;
	}

	.resultados-cabeca {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: var(--esp-3);
		margin-bottom: var(--esp-4);
	}

	.resultados-cabeca h2 {
		font-size: var(--t2);
		margin: 0;
	}

	.ordem select {
		width: auto;
	}

	.lista {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: var(--esp-3);
	}

	.mais {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--esp-4);
		margin-top: var(--esp-5);
	}

	.vazio {
		background: var(--branco);
		border: 2px dashed var(--borda-campo);
		border-radius: var(--raio-m);
		padding: var(--esp-6);
	}
</style>
