<script>
	import { resolve } from '$app/paths';
	import { tick } from 'svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import Rating from '#lib/components/Rating.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import TextField from '#lib/components/forms/TextField.svelte';
	import SelectField from '#lib/components/forms/SelectField.svelte';
	import ErrorSummary from '#lib/components/forms/ErrorSummary.svelte';
	import { onMount } from 'svelte';
	import { disponibilidades, experiencias } from '#lib/data/catalogo.js';
	import { mascararTelefone } from '#lib/busca.js';
	import { sessao } from '#lib/auth.svelte.js';
	import * as v from '#lib/validacao.js';

	/** @type {import('./$types').PageProps} */
	let { data } = $props();
	const p = $derived(data.profissional);
	const primeiroNome = $derived(p.name.split(' ')[0]);
	// Serviços cadastrados; se não houver, usa as profissões (ou a categoria).
	const opcoesServico = $derived(
		p.services.length ? p.services : p.skills.length ? p.skills : [p.category]
	);

	// ---------- Compartilhar ----------
	let avisoCompartilhar = $state('');

	async function compartilhar() {
		const url = window.location.href;
		try {
			if (navigator.share) {
				await navigator.share({ title: `${p.name} no Talentoo`, url });
				return;
			}
			await navigator.clipboard.writeText(url);
			avisoCompartilhar = 'Link do perfil copiado. Cole onde quiser enviar.';
		} catch {
			// Pessoa cancelou o compartilhamento: nada a fazer.
		}
	}

	// ---------- Pedido de orçamento ----------
	let form = $state({
		nome: '',
		email: '',
		telefone: '',
		servico: '',
		mensagem: '',
		valor: ''
	});
	/** @type {Record<string, string>} */
	let erros = $state({});
	let enviando = $state(false);
	let enviado = $state(false);
	/** @type {HTMLHeadingElement | undefined} */
	let tituloEnviado = $state();

	// Já preenche com os dados da conta logada; a pessoa pode editar.
	onMount(() => {
		if (!sessao.usuario) return;
		form = {
			...form,
			nome: sessao.usuario.nome ?? '',
			email: sessao.usuario.email ?? '',
			telefone: sessao.usuario.telefone ?? ''
		};
	});

	function validar() {
		erros = {
			'orc-nome': v.nome(form.nome),
			'orc-email': v.email(form.email),
			'orc-telefone': v.telefone(form.telefone, { opcional: true }),
			'orc-servico': v.obrigatorio(form.servico, 'Escolha o serviço que você precisa'),
			'orc-mensagem': v.obrigatorio(form.mensagem, 'Conte o que precisa ser feito'),
			'orc-valor':
				form.valor.trim() && !/^\d{1,3}(\.\d{3})*,\d{2}$/.test(form.valor.trim())
					? 'Digite um valor como 250 ou 1.250,00'
					: ''
		};
		return v.listaDeErros(erros).length === 0;
	}

	/** @param {SubmitEvent} e */
	async function enviar(e) {
		e.preventDefault();
		if (!validar()) return;
		enviando = true;
		try {
			const resposta = await fetch('/api/orcamentos', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					profissionalId: p.id,
					servico: form.servico,
					mensagem: form.mensagem,
					valorEstimado: form.valor,
					contatoNome: form.nome,
					contatoEmail: form.email,
					contatoTelefone: form.telefone
				})
			});
			const dados = await resposta.json().catch(() => ({}));
			if (!resposta.ok) throw new Error(dados.erro ?? 'Não foi possível enviar o pedido.');

			enviado = true;
			await tick();
			tituloEnviado?.focus();
		} catch (err) {
			erros = {
				...erros,
				'orc-mensagem': err instanceof Error ? err.message : 'Não foi possível enviar o pedido.'
			};
		} finally {
			enviando = false;
		}
	}

	/**
	 * Máscara de dinheiro: só dígitos, preenchendo os centavos da direita para a
	 * esquerda (1234 -> 12,34). Vazio continua vazio, porque o campo é opcional.
	 * @param {Event & { currentTarget: HTMLInputElement | HTMLTextAreaElement }} e
	 */
	function aoDigitarValor(e) {
		const digitos = e.currentTarget.value.replace(/\D/g, '').slice(0, 12);
		let formatado = '';
		if (digitos) {
			const comCentavos = digitos.padStart(3, '0');
			const inteiro = comCentavos
				.slice(0, -2)
				.replace(/^0+(?=\d)/, '')
				.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
			formatado = `${inteiro},${comCentavos.slice(-2)}`;
		}
		// Corrige o campo na hora, mesmo quando o valor formatado é igual ao anterior.
		e.currentTarget.value = formatado;
		form.valor = formatado;
	}

	function novoPedido() {
		form = {
			nome: sessao.usuario?.nome ?? '',
			email: sessao.usuario?.email ?? '',
			telefone: sessao.usuario?.telefone ?? '',
			servico: '',
			mensagem: '',
			valor: ''
		};
		erros = {};
		enviado = false;
	}
</script>

<svelte:head>
	<title>{p.name}, {p.category.toLowerCase()} em {p.location} | Talentoo</title>
	<meta name="description" content={p.summary} />
</svelte:head>

<div class="container">
	<nav class="trilha" aria-label="Você está aqui">
		<ol>
			<li><a href={resolve('/')}>Início</a></li>
			<li><a href={resolve('/buscar')}>Encontrar profissionais</a></li>
			<li><span aria-current="page">{p.name}</span></li>
		</ol>
	</nav>
</div>

<header class="perfil-topo">
	<div class="container topo-grade">
		<Avatar name={p.name} avatar={p.avatar} size={144} alt="Foto de {p.name}" />
		<div>
			<h1>{p.name}</h1>
			<p class="oficio">{p.category}</p>
			<Rating rating={p.rating} count={p.reviewsCount} size="g" />
			<dl class="fatos">
				<div>
					<dt>Cidade</dt>
					<dd>{p.location}</dd>
				</div>
				<div>
					<dt>Experiência</dt>
					<dd>{experiencias[p.experience]}</dd>
				</div>
				<div>
					<dt>Agenda</dt>
					<dd>{disponibilidades[p.availability]}</dd>
				</div>
				<div>
					<dt>No Talentoo desde</dt>
					<dd>{p.memberSince}</dd>
				</div>
			</dl>
			<div class="acoes">
				<a class="botao botao-principal" href="#orcamento">Pedir orçamento a {primeiroNome}</a>
				<button class="botao botao-contorno" type="button" onclick={compartilhar}>
					<Icon name="share" /> Compartilhar perfil
				</button>
			</div>
			<div role="status" class="status">
				{#if avisoCompartilhar}<Notice tipo="ok"><p>{avisoCompartilhar}</p></Notice>{/if}
			</div>
		</div>
	</div>
</header>

<div class="container conteudo">
	<nav class="indice" aria-label="Nesta página">
		<h2 class="indice-titulo">Nesta página</h2>
		<ul>
			<li><a href="#sobre">Sobre</a></li>
			<li><a href="#servicos">Serviços</a></li>
			<li><a href="#trabalhos">Trabalhos feitos</a></li>
			<li><a href="#avaliacoes">Avaliações</a></li>
			<li><a href="#orcamento">Pedir orçamento</a></li>
		</ul>
	</nav>

	<div class="secoes">
		<section id="sobre" aria-labelledby="t-sobre">
			<h2 id="t-sobre">Sobre {primeiroNome}</h2>
			<p class="bio">{p.about}</p>
			<h3>Especialidades</h3>
			{#if p.skills.length}
				<ul class="etiquetas">
					{#each p.skills as s (s)}<li>{s}</li>{/each}
				</ul>
			{:else}
				<p class="texto-2">Nenhuma especialidade cadastrada ainda.</p>
			{/if}
			{#if p.certifications.length}
				<h3>Cursos e certificações</h3>
				<ul class="certificados">
					{#each p.certifications as c (c)}
						<li><Icon name="verified" size={20} /> {c}</li>
					{/each}
				</ul>
			{/if}
		</section>

		<section id="servicos" aria-labelledby="t-servicos">
			<h2 id="t-servicos">Serviços oferecidos</h2>
			{#if p.services.length}
				<ul class="servicos">
					{#each p.services as s (s)}<li>{s}</li>{/each}
				</ul>
			{:else}
				<p class="texto-2">
					Nenhum serviço detalhado ainda. Fale com {primeiroNome} para saber o que ele atende.
				</p>
			{/if}
		</section>

		<section id="trabalhos" aria-labelledby="t-trabalhos">
			<h2 id="t-trabalhos">Trabalhos feitos</h2>
			{#if p.portfolio.length}
				<p class="texto-2">
					{primeiroNome} ainda não enviou fotos. Estes são trabalhos que já fez:
				</p>
				<ul class="trabalhos">
					{#each p.portfolio as t, i (i)}
						<li><Icon name="image" size={22} /> {t.caption}</li>
					{/each}
				</ul>
			{:else}
				<p>Nenhum trabalho cadastrado ainda.</p>
			{/if}
		</section>

		<section id="avaliacoes" aria-labelledby="t-avaliacoes">
			<h2 id="t-avaliacoes">Avaliações de clientes</h2>
			<div class="resumo-nota">
				<Rating rating={p.rating} count={p.reviewsCount} size="g" />
				<p class="texto-2">
					Mostrando as {p.reviews.length} avaliações mais recentes de {p.reviewsCount}.
				</p>
			</div>
			<ul class="avaliacoes">
				{#each p.reviews as r, i (i)}
					<li>
						<article aria-labelledby="av-{i}">
							<header class="avaliacao-topo">
								<h3 id="av-{i}">{r.author}</h3>
								<Rating rating={r.rating} />
							</header>
							<p class="data texto-2">{r.date}</p>
							<p>{r.text}</p>
						</article>
					</li>
				{/each}
			</ul>
		</section>

		<section id="orcamento" class="orcamento" aria-labelledby="t-orcamento">
			{#if enviado}
				<h2 id="t-orcamento" tabindex="-1" bind:this={tituloEnviado}>Pedido enviado</h2>
				<Notice tipo="ok" titulo="{primeiroNome} recebeu seu pedido de orçamento.">
					<p>
						Acompanhe a resposta em <a href={resolve('/solicitacoes')}>Solicitações</a> e no e-mail
						{form.email}.
					</p>
				</Notice>
				<button class="botao botao-contorno" type="button" onclick={novoPedido}>
					Fazer outro pedido
				</button>
			{:else}
				<h2 id="t-orcamento">Pedir orçamento a {primeiroNome}</h2>
				<p class="texto-2">
					Conte o que precisa. {primeiroNome} responde pelo e-mail ou telefone que você informar. O preço
					e a data são combinados entre vocês.
				</p>

				{#if !sessao.logado}
					<Notice tipo="info" titulo="Entre para pedir orçamento">
						<p>
							<a href={resolve('/entrar')}>Entre na sua conta</a> ou
							<a href={resolve('/cadastro')}>crie uma</a> para enviar o pedido e acompanhar a resposta.
						</p>
					</Notice>
				{:else}
					<ErrorSummary erros={v.listaDeErros(erros)} />

					<form novalidate onsubmit={enviar}>
						<TextField
							id="orc-nome"
							label="Seu nome"
							autocomplete="name"
							bind:value={form.nome}
							error={erros['orc-nome']}
						/>
						<TextField
							id="orc-email"
							label="Seu e-mail"
							type="email"
							autocomplete="email"
							inputmode="email"
							bind:value={form.email}
							error={erros['orc-email']}
						/>
						<TextField
							id="orc-telefone"
							label="Telefone ou WhatsApp"
							type="tel"
							autocomplete="tel"
							inputmode="tel"
							optional
							hint="Com DDD, por exemplo (94) 99999-8888"
							bind:value={form.telefone}
							oninput={(e) => (form.telefone = mascararTelefone(e.currentTarget.value))}
							error={erros['orc-telefone']}
						/>
						<SelectField
							id="orc-servico"
							label="Serviço"
							placeholder="Escolha o serviço"
							options={opcoesServico.map((s) => ({ value: s, label: s }))}
							bind:value={form.servico}
							error={erros['orc-servico']}
						/>
						<TextField
							id="orc-valor"
							label="Valor estimado (opcional)"
							inputmode="numeric"
							optional
							hint="Só números: digite 25000 para R$ 250,00"
							bind:value={form.valor}
							oninput={aoDigitarValor}
							maxlength={16}
							error={erros['orc-valor']}
						/>
						<TextField
							id="orc-mensagem"
							label="O que precisa ser feito"
							multiline
							maxlength={1000}
							hint="Diga onde é, para quando precisa e outros detalhes que ajudem no orçamento."
							bind:value={form.mensagem}
							error={erros['orc-mensagem']}
						/>
						<button class="botao botao-principal" type="submit" disabled={enviando}>
							<Icon name="send" />
							{enviando ? 'Enviando pedido…' : 'Enviar pedido de orçamento'}
						</button>
					</form>
				{/if}
			{/if}
		</section>
	</div>
</div>

<style>
	.trilha ol {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-2);
		padding: 0;
		margin: var(--esp-4) 0;
		font-size: var(--t-1);
	}

	.trilha li:not(:last-child)::after {
		content: '/';
		margin-left: var(--esp-2);
		color: var(--texto-2);
	}

	.trilha a,
	.trilha span {
		display: inline-block;
		padding-block: var(--esp-2);
	}

	.perfil-topo {
		background: var(--branco);
		border-block: 1px solid var(--borda);
		padding-block: var(--esp-6);
	}

	.topo-grade {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--esp-5);
	}

	@media (min-width: 48rem) {
		.topo-grade {
			grid-template-columns: auto minmax(0, 1fr);
			gap: var(--esp-6);
		}
	}

	h1 {
		font-size: var(--t4);
		margin-bottom: var(--esp-1);
	}

	.oficio {
		font-size: var(--t1);
		font-weight: 700;
		color: var(--azul);
		margin-bottom: var(--esp-3);
	}

	.fatos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: var(--esp-3) var(--esp-5);
		margin: var(--esp-5) 0;
		max-width: 44rem;
	}

	.fatos dt {
		font-size: var(--t-1);
		color: var(--texto-2);
	}

	.fatos dd {
		margin: 0;
		font-weight: 700;
	}

	.acoes {
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-3);
	}

	.status {
		margin-top: var(--esp-4);
	}

	/* ---------- Conteúdo ---------- */
	.conteudo {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--esp-5);
		padding-block: var(--esp-6) var(--esp-8);
	}

	@media (min-width: 60rem) {
		.conteudo {
			grid-template-columns: 13rem minmax(0, 1fr);
			gap: var(--esp-7);
		}

		.indice {
			position: sticky;
			top: var(--esp-4);
			align-self: start;
		}
	}

	.indice-titulo {
		font-size: var(--t0);
		margin-bottom: var(--esp-2);
	}

	.indice ul {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--esp-4);
	}

	@media (min-width: 60rem) {
		.indice ul {
			display: block;
			border-left: 3px solid var(--azul-ceu);
			padding-left: var(--esp-3);
		}
	}

	.indice a {
		display: inline-flex;
		align-items: center;
		min-height: var(--alvo-min);
	}

	.secoes {
		min-width: 0;
		max-width: 48rem;
	}

	section {
		padding-bottom: var(--esp-6);
		margin-bottom: var(--esp-6);
		border-bottom: 1px solid var(--borda);
		scroll-margin-top: var(--esp-4);
	}

	section:last-child {
		border-bottom: 0;
	}

	h3 {
		margin-top: var(--esp-5);
	}

	.bio {
		white-space: pre-line;
	}

	.etiquetas {
		list-style: none;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-2);
	}

	.etiquetas li {
		padding: var(--esp-1) var(--esp-3);
		background: var(--azul-nevoa);
		border-radius: 999px;
		font-weight: 700;
		font-size: var(--t-1);
	}

	.certificados,
	.trabalhos {
		list-style: none;
		padding: 0;
	}

	.certificados li,
	.trabalhos li {
		display: flex;
		gap: var(--esp-3);
		align-items: flex-start;
		padding-block: var(--esp-2);
	}

	.certificados :global(svg),
	.trabalhos :global(svg) {
		color: var(--azul);
		flex-shrink: 0;
		margin-top: 3px;
	}

	.servicos {
		padding-left: var(--esp-5);
	}

	.servicos li {
		padding-block: var(--esp-1);
	}

	.servicos li::marker {
		color: var(--azul);
	}

	.resumo-nota {
		background: var(--branco);
		border: 1px solid var(--borda);
		border-radius: var(--raio-p);
		padding: var(--esp-4) var(--esp-5);
		margin-bottom: var(--esp-5);
	}

	.resumo-nota p {
		margin: var(--esp-2) 0 0;
	}

	.avaliacoes {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.avaliacoes article {
		padding-block: var(--esp-4);
		border-top: 1px solid var(--borda);
	}

	.avaliacao-topo {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--esp-2);
	}

	.avaliacao-topo h3 {
		margin: 0;
		font-size: var(--t0);
	}

	.data {
		font-size: var(--t-1);
		margin-bottom: var(--esp-2);
	}

	.orcamento {
		background: var(--branco);
		border: 2px solid var(--azul);
		border-radius: var(--raio-m);
		padding: var(--esp-5);
	}

	@media (min-width: 48rem) {
		.orcamento {
			padding: var(--esp-6);
		}
	}
</style>
