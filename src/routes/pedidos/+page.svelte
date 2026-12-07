<script>
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { sessao } from '#lib/auth.svelte.js';
	import Icon from '#lib/components/Icon.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import ChoiceGroup from '#lib/components/forms/ChoiceGroup.svelte';
	import TextField from '#lib/components/forms/TextField.svelte';
	import SelectField from '#lib/components/forms/SelectField.svelte';
	import ErrorSummary from '#lib/components/forms/ErrorSummary.svelte';
	import { solicitacoes as iniciais } from '#lib/data/solicitacoes.js';
	import { categorias, categoriaPorSlug, faixasOrcamento, urgencias } from '#lib/data/catalogo.js';
	import { filtrarSolicitacoes } from '#lib/busca.js';
	import * as v from '#lib/validacao.js';

	// ---------- Página restrita ----------
	$effect(() => {
		if (sessao.pronta && !sessao.logado) {
			goto(resolve(`/entrar?proximo=${encodeURIComponent('/pedidos/')}`), {
				replaceState: true
			});
		}
	});

	// ---------- Lista e filtros ----------
	let lista = $state([...iniciais]);
	let termo = $state('');
	let categoria = $state('');
	/** @type {string[]} */
	let urgencia = $state([]);
	/** @type {string[]} */
	let orcamento = $state([]);
	/** @type {'recentes' | 'urgentes' | 'orcamento' | 'menos-propostas'} */
	let ordem = $state('recentes');

	const resultado = $derived(
		filtrarSolicitacoes(lista, { termo, categoria, urgencia, orcamento, ordem })
	);
	const contagem = $derived(
		resultado.length === 0
			? 'Nenhum pedido encontrado'
			: resultado.length === 1
				? '1 pedido'
				: `${resultado.length} pedidos`
	);

	function limpar() {
		termo = categoria = '';
		urgencia = [];
		orcamento = [];
	}

	// ---------- Mensagens ----------
	let aviso = $state({ tipo: /** @type {'ok' | 'info'} */ ('ok'), texto: '' });

	/** @param {import('#lib/data/solicitacoes.js').Solicitacao} s */
	function enviarProposta(s) {
		aviso = {
			tipo: 'info',
			texto: `Enviar proposta para "${s.title}" ainda não está disponível nesta versão de demonstração.`
		};
	}

	// ---------- Publicar pedido (janela) ----------
	/** @type {HTMLDialogElement | undefined} */
	let janela = $state();
	let novo = $state({
		titulo: '',
		categoria: '',
		descricao: '',
		orcamento: '',
		urgencia: '',
		bairro: ''
	});
	/** @type {Record<string, string>} */
	let erros = $state({});

	function abrirJanela() {
		erros = {};
		janela?.showModal();
	}

	/** @param {SubmitEvent} e */
	async function publicar(e) {
		e.preventDefault();
		erros = {
			'novo-titulo': v.obrigatorio(novo.titulo, 'Dê um título curto ao pedido'),
			'novo-categoria': v.obrigatorio(novo.categoria, 'Escolha o tipo de serviço'),
			'novo-descricao': v.obrigatorio(novo.descricao, 'Descreva o que precisa ser feito'),
			'novo-orcamento': v.obrigatorio(novo.orcamento, 'Escolha quanto pretende gastar'),
			'novo-urgencia': v.obrigatorio(novo.urgencia, 'Diga para quando precisa'),
			'novo-bairro': v.obrigatorio(novo.bairro, 'Informe o bairro e a cidade')
		};
		if (v.listaDeErros(erros).length) return;

		const id = Math.max(...lista.map((s) => s.id)) + 1;
		lista.unshift({
			id,
			title: novo.titulo.trim(),
			category: categoriaPorSlug(novo.categoria)?.nome ?? '',
			categorySlug: novo.categoria,
			client: sessao.usuario?.nome ?? 'Você',
			description: novo.descricao.trim(),
			budget: faixasOrcamento[novo.orcamento],
			budgetRange: novo.orcamento,
			urgency: /** @type {'high' | 'medium' | 'low'} */ (novo.urgencia),
			deadline: urgencias[novo.urgencia],
			postedDate: 'agora',
			location: novo.bairro.trim(),
			proposalsCount: 0,
			tags: [],
			requirements: []
		});
		// O pedido novo vai para o topo da lista
		ordem = 'recentes';
		limpar();
		janela?.close();
		novo = { titulo: '', categoria: '', descricao: '', orcamento: '', urgencia: '', bairro: '' };
		aviso = {
			tipo: 'ok',
			texto: 'Pedido publicado. Ele aparece no topo da lista (só nesta demonstração).'
		};
		await tick();
		document.getElementById(`pedido-${id}`)?.focus();
	}
</script>

<svelte:head>
	<title>Pedidos de clientes | Talentoo</title>
</svelte:head>

{#if !sessao.pronta || !sessao.logado}
	<div class="container secao"><p role="status">Verificando sua conta…</p></div>
{:else}
	<div class="faixa">
		<div class="container faixa-grade">
			<div>
				<h1>Pedidos de clientes</h1>
				<p>
					Clientes da região publicaram estes pedidos. Envie uma proposta para os que você pode
					atender.
				</p>
			</div>
			<button class="botao botao-principal" type="button" onclick={abrirJanela}>
				<Icon name="plus" /> Publicar um pedido
			</button>
		</div>
	</div>

	<div class="container corpo">
		<aside class="filtros" aria-labelledby="t-filtros">
			<h2 id="t-filtros">Filtros</h2>
			<div class="campo">
				<label for="p-termo">Palavra-chave</label>
				<input id="p-termo" type="search" bind:value={termo} />
			</div>
			<div class="campo">
				<label for="p-cat">Tipo de serviço</label>
				<select id="p-cat" bind:value={categoria}>
					<option value="">Todos os serviços</option>
					{#each categorias as c (c.slug)}<option value={c.slug}>{c.nome}</option>{/each}
				</select>
			</div>
			<ChoiceGroup
				legend="Urgência"
				name="urgencia"
				compact
				bind:selected={urgencia}
				options={Object.entries(urgencias).map(([value, label]) => ({ value, label }))}
			/>
			<ChoiceGroup
				legend="Orçamento do cliente"
				name="orcamento"
				compact
				bind:selected={orcamento}
				options={Object.entries(faixasOrcamento).map(([value, label]) => ({ value, label }))}
			/>
			<button class="botao botao-texto" type="button" onclick={limpar}>Limpar filtros</button>
		</aside>

		<section aria-labelledby="t-lista">
			<div role="status">
				{#if aviso.texto}<Notice tipo={aviso.tipo}><p>{aviso.texto}</p></Notice>{/if}
			</div>

			<div class="lista-cabeca">
				<h2 id="t-lista" aria-live="polite" aria-atomic="true">{contagem}</h2>
				<div class="campo ordem">
					<label for="p-ordem">Ordenar por</label>
					<select id="p-ordem" bind:value={ordem}>
						<option value="recentes">Mais recentes</option>
						<option value="urgentes">Mais urgentes</option>
						<option value="orcamento">Maior orçamento</option>
						<option value="menos-propostas">Menos propostas</option>
					</select>
				</div>
			</div>

			{#if resultado.length}
				<ul class="lista">
					{#each resultado as s (s.id)}
						<li>
							<article class="pedido urg-{s.urgency}" aria-labelledby="pedido-{s.id}">
								<div class="pedido-topo">
									<h3 id="pedido-{s.id}" tabindex="-1">{s.title}</h3>
									<p class="urgencia">{urgencias[s.urgency]}</p>
								</div>
								<p class="categoria">{s.category}</p>
								<p>{s.description}</p>
								<dl class="dados">
									<div>
										<dt>Orçamento</dt>
										<dd>{s.budget}</dd>
									</div>
									<div>
										<dt>Prazo</dt>
										<dd>{s.deadline}</dd>
									</div>
									<div>
										<dt>Local</dt>
										<dd>{s.location}</dd>
									</div>
									<div>
										<dt>Publicado</dt>
										<dd>{s.postedDate}, por {s.client}</dd>
									</div>
								</dl>
								{#if s.requirements.length}
									<h4>O cliente pede</h4>
									<ul class="requisitos">
										{#each s.requirements as r (r)}<li>{r}</li>{/each}
									</ul>
								{/if}
								<div class="pedido-acoes">
									<button
										class="botao botao-secundario"
										type="button"
										onclick={() => enviarProposta(s)}
									>
										<Icon name="send" size={18} /> Enviar proposta<span class="visually-hidden">
											para {s.title}
										</span>
									</button>
									<span class="texto-2">
										{s.proposalsCount === 0
											? 'Nenhuma proposta ainda'
											: s.proposalsCount === 1
												? '1 proposta recebida'
												: `${s.proposalsCount} propostas recebidas`}
									</span>
								</div>
							</article>
						</li>
					{/each}
				</ul>
			{:else}
				<div class="vazio">
					<p><strong>Nenhum pedido combina com esses filtros.</strong></p>
					<button class="botao botao-secundario" type="button" onclick={limpar}>
						Limpar filtros
					</button>
				</div>
			{/if}
		</section>
	</div>

	<!-- <dialog> nativo: prende o foco, fecha com Esc e devolve o foco ao botão que abriu -->
	<dialog bind:this={janela} aria-labelledby="t-janela" class="janela">
		<div class="janela-topo">
			<h2 id="t-janela">Publicar um pedido</h2>
			<button class="fechar" type="button" onclick={() => janela?.close()}>
				<Icon name="close" /><span class="visually-hidden">Fechar</span>
			</button>
		</div>
		<p class="texto-2">Profissionais da região vão ver o pedido e mandar propostas.</p>
		<ErrorSummary erros={v.listaDeErros(erros)} />
		<form novalidate onsubmit={publicar}>
			<TextField
				id="novo-titulo"
				label="Título do pedido"
				hint="Exemplo: Trocar a fiação da cozinha"
				maxlength={80}
				bind:value={novo.titulo}
				error={erros['novo-titulo']}
			/>
			<SelectField
				id="novo-categoria"
				label="Tipo de serviço"
				options={categorias.map((c) => ({ value: c.slug, label: c.nome }))}
				bind:value={novo.categoria}
				error={erros['novo-categoria']}
			/>
			<TextField
				id="novo-descricao"
				label="O que precisa ser feito"
				multiline
				rows={4}
				bind:value={novo.descricao}
				error={erros['novo-descricao']}
			/>
			<SelectField
				id="novo-orcamento"
				label="Quanto pretende gastar"
				options={Object.entries(faixasOrcamento).map(([value, label]) => ({ value, label }))}
				bind:value={novo.orcamento}
				error={erros['novo-orcamento']}
			/>
			<SelectField
				id="novo-urgencia"
				label="Para quando"
				options={Object.entries(urgencias).map(([value, label]) => ({ value, label }))}
				bind:value={novo.urgencia}
				error={erros['novo-urgencia']}
			/>
			<TextField
				id="novo-bairro"
				label="Bairro e cidade"
				hint="Exemplo: Cidade Nova, Parauapebas"
				bind:value={novo.bairro}
				error={erros['novo-bairro']}
			/>
			<div class="janela-acoes">
				<button class="botao botao-principal" type="submit">Publicar pedido</button>
				<button class="botao botao-contorno" type="button" onclick={() => janela?.close()}>
					Cancelar
				</button>
			</div>
		</form>
	</dialog>
{/if}

<style>
	.faixa {
		background: var(--azul);
		color: var(--branco);
		border-bottom: 6px solid var(--ipe);
		padding-block: var(--esp-6);
	}

	.faixa-grade {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: var(--esp-4);
	}

	.faixa h1 {
		font-size: var(--t3);
	}

	.faixa p {
		margin: 0;
		color: #e6edf5;
	}

	.corpo {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--esp-5);
		padding-block: var(--esp-6) var(--esp-8);
	}

	@media (min-width: 60rem) {
		.corpo {
			grid-template-columns: 16rem minmax(0, 1fr);
			align-items: start;
		}
	}

	.filtros {
		background: var(--branco);
		border: 1px solid var(--borda);
		border-radius: var(--raio-m);
		padding: var(--esp-5);
	}

	.filtros h2 {
		font-size: var(--t1);
	}

	.campo {
		margin-bottom: var(--esp-5);
	}

	.campo label {
		display: block;
		font-weight: 700;
		margin-bottom: var(--esp-1);
	}

	.campo input,
	.campo select {
		width: 100%;
		min-height: var(--alvo-min);
		padding: var(--esp-2) var(--esp-3);
		border: 2px solid var(--borda-campo);
		border-radius: var(--raio-p);
		background: var(--branco);
	}

	.lista-cabeca {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: var(--esp-3);
	}

	.lista-cabeca h2 {
		font-size: var(--t2);
	}

	.ordem select {
		width: auto;
	}

	.lista {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: var(--esp-4);
	}

	.pedido {
		background: var(--branco);
		border: 1px solid var(--borda);
		border-left: 6px solid var(--azul-ceu);
		border-radius: var(--raio-p);
		padding: var(--esp-5);
	}

	.pedido.urg-high {
		border-left-color: var(--erro);
	}

	.pedido.urg-medium {
		border-left-color: var(--ipe);
	}

	.pedido-topo {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--esp-2) var(--esp-4);
	}

	.pedido h3 {
		font-size: var(--t1);
		margin: 0;
	}

	.urgencia {
		margin: 0;
		padding: var(--esp-1) var(--esp-3);
		border-radius: 999px;
		font-size: var(--t-1);
		font-weight: 700;
		background: var(--azul-nevoa);
	}

	.urg-high .urgencia {
		background: var(--erro-fundo);
		color: var(--erro);
	}

	.urg-medium .urgencia {
		background: var(--ipe-claro);
	}

	.categoria {
		color: var(--azul);
		font-weight: 700;
		margin-bottom: var(--esp-2);
	}

	.dados {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
		gap: var(--esp-2) var(--esp-4);
		margin: 0 0 var(--esp-4);
		padding: var(--esp-3) var(--esp-4);
		background: var(--papel);
		border-radius: var(--raio-p);
	}

	.dados dt {
		font-size: var(--t-1);
		color: var(--texto-2);
	}

	.dados dd {
		margin: 0;
		font-weight: 700;
	}

	.requisitos {
		padding-left: var(--esp-5);
	}

	.pedido-acoes {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--esp-4);
	}

	.vazio {
		background: var(--branco);
		border: 2px dashed var(--borda-campo);
		border-radius: var(--raio-m);
		padding: var(--esp-6);
	}

	/* ---------- Janela ---------- */
	.janela {
		width: min(36rem, calc(100% - 2rem));
		max-height: calc(100% - 2rem);
		border: 0;
		border-top: 6px solid var(--azul);
		border-radius: var(--raio-m);
		padding: var(--esp-5);
		color: var(--azul-noite);
	}

	.janela::backdrop {
		background: rgb(20 38 61 / 0.6);
	}

	.janela-topo {
		display: flex;
		justify-content: space-between;
		align-items: start;
		gap: var(--esp-3);
	}

	.janela-topo h2 {
		font-size: var(--t2);
	}

	.fechar {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: var(--alvo-min);
		height: var(--alvo-min);
		background: var(--branco);
		border: 2px solid var(--azul);
		border-radius: var(--raio-p);
		color: var(--azul);
		cursor: pointer;
	}

	.janela-acoes {
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-3);
	}
</style>
