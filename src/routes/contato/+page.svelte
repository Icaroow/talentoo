<script>
	import { tick } from 'svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import TextField from '#lib/components/forms/TextField.svelte';
	import SelectField from '#lib/components/forms/SelectField.svelte';
	import ErrorSummary from '#lib/components/forms/ErrorSummary.svelte';
	import { mascararTelefone } from '#lib/busca.js';
	import * as v from '#lib/validacao.js';

	const assuntos = [
		{ value: 'duvida', label: 'Dúvida sobre como usar' },
		{ value: 'problema', label: 'Algo não está funcionando' },
		{ value: 'profissional', label: 'Problema com um profissional' },
		{ value: 'sugestao', label: 'Sugestão' },
		{ value: 'parceria', label: 'Parceria' },
		{ value: 'outro', label: 'Outro assunto' }
	];

	let f = $state({ nome: '', email: '', telefone: '', assunto: '', mensagem: '' });
	/** @type {Record<string, string>} */
	let erros = $state({});
	let enviado = $state(false);
	/** @type {HTMLHeadingElement | undefined} */
	let tituloEnviado = $state();

	/** @param {SubmitEvent} e */
	async function enviar(e) {
		e.preventDefault();
		erros = {
			'c-nome': v.nome(f.nome),
			'c-email': v.email(f.email),
			'c-telefone': v.telefone(f.telefone, { opcional: true }),
			'c-assunto': v.obrigatorio(f.assunto, 'Escolha o assunto'),
			'c-mensagem': v.obrigatorio(f.mensagem, 'Escreva sua mensagem')
		};
		if (v.listaDeErros(erros).length) return;
		enviado = true;
		await tick();
		tituloEnviado?.focus();
	}
</script>

<svelte:head>
	<title>Contato | Talentoo</title>
</svelte:head>

<PageHeader
	titulo="Fale com o Talentoo"
	texto="Dúvidas, problemas ou sugestões. Respondemos em até 1 dia útil."
/>

<div class="container secao grade">
	<section aria-labelledby="t-canais">
		<h2 id="t-canais">Outros jeitos de falar com a gente</h2>
		<ul class="canais">
			<li>
				<Icon name="mail" size={24} />
				<div>
					<h3>E-mail</h3>
					<p><a href="mailto:contato.talentoo@outlook.com">contato.talentoo@outlook.com</a></p>
				</div>
			</li>
			<li>
				<Icon name="phone" size={24} />
				<div>
					<h3>Telefone e WhatsApp</h3>
					<p><a href="tel:+5594992547334">(94) 99254-7334</a></p>
				</div>
			</li>
			<li>
				<Icon name="clock" size={24} />
				<div>
					<h3>Horário de atendimento</h3>
					<p>Segunda a sexta, das 19h às 22h</p>
				</div>
			</li>
			<li>
				<Icon name="pin" size={24} />
				<div>
					<h3>Onde estamos</h3>
					<p>Parauapebas, Pará</p>
				</div>
			</li>
		</ul>
	</section>

	<section class="formulario" aria-labelledby="t-form">
		{#if enviado}
			<h2 id="t-form" tabindex="-1" bind:this={tituloEnviado}>Mensagem enviada</h2>
			<Notice tipo="ok" titulo="Obrigado, {f.nome.split(' ')[0]}.">
				<p>
					Vamos responder no e-mail {f.email}. (Demonstração: a mensagem não foi enviada de
					verdade.)
				</p>
			</Notice>
		{:else}
			<h2 id="t-form">Mande uma mensagem</h2>
			<ErrorSummary erros={v.listaDeErros(erros)} />
			<form novalidate onsubmit={enviar}>
				<TextField
					id="c-nome"
					label="Seu nome"
					autocomplete="name"
					bind:value={f.nome}
					error={erros['c-nome']}
				/>
				<TextField
					id="c-email"
					label="Seu e-mail"
					type="email"
					inputmode="email"
					autocomplete="email"
					bind:value={f.email}
					error={erros['c-email']}
				/>
				<TextField
					id="c-telefone"
					label="Telefone"
					type="tel"
					inputmode="tel"
					autocomplete="tel"
					optional
					bind:value={f.telefone}
					oninput={(e) => (f.telefone = mascararTelefone(e.currentTarget.value))}
					error={erros['c-telefone']}
				/>
				<SelectField
					id="c-assunto"
					label="Assunto"
					options={assuntos}
					bind:value={f.assunto}
					error={erros['c-assunto']}
				/>
				<TextField
					id="c-mensagem"
					label="Mensagem"
					multiline
					maxlength={2000}
					bind:value={f.mensagem}
					error={erros['c-mensagem']}
				/>
				<button class="botao botao-principal" type="submit">
					<Icon name="send" /> Enviar mensagem
				</button>
			</form>
		{/if}
	</section>
</div>

<style>
	.grade {
		display: grid;
		gap: var(--esp-7);
	}

	@media (min-width: 60rem) {
		.grade {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
		}
	}

	h2 {
		font-size: var(--t2);
	}

	.canais {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.canais li {
		display: flex;
		gap: var(--esp-4);
		align-items: flex-start;
		padding-block: var(--esp-4);
		border-bottom: 1px solid var(--borda);
	}

	.canais :global(svg) {
		color: var(--azul);
		flex-shrink: 0;
		margin-top: 2px;
	}

	.canais div {
		min-width: 0;
	}

	.canais h3 {
		font-size: var(--t0);
		margin-bottom: 0;
	}

	.canais p {
		margin: 0;
		overflow-wrap: anywhere;
	}

	.formulario {
		background: var(--branco);
		border: 1px solid var(--borda);
		border-top: 6px solid var(--azul);
		border-radius: var(--raio-m);
		padding: var(--esp-5);
	}

	@media (min-width: 48rem) {
		.formulario {
			padding: var(--esp-6);
		}
	}
</style>
