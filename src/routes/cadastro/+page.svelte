<script>
	import { onMount, tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AuthCard from '#lib/components/AuthCard.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import TextField from '#lib/components/forms/TextField.svelte';
	import SelectField from '#lib/components/forms/SelectField.svelte';
	import PasswordField from '#lib/components/forms/PasswordField.svelte';
	import ChoiceGroup from '#lib/components/forms/ChoiceGroup.svelte';
	import Checkbox from '#lib/components/forms/Checkbox.svelte';
	import ErrorSummary from '#lib/components/forms/ErrorSummary.svelte';
	import { categorias, cidades, experiencias } from '#lib/data/catalogo.js';
	import { mascararTelefone } from '#lib/busca.js';
	import { sessao } from '#lib/auth.svelte.js';
	import * as v from '#lib/validacao.js';

	let f = $state({
		tipo: 'cliente',
		nome: '',
		email: '',
		telefone: '',
		cidade: '',
		categoria: '',
		experiencia: '',
		senha: '',
		confirmar: '',
		termos: false
	});
	/** @type {Record<string, string>} */
	let erros = $state({});
	let criando = $state(false);
	let criado = $state(false);
	let falhaCadastro = $state('');
	/** @type {HTMLHeadingElement | undefined} */
	let tituloSucesso = $state();

	const profissional = $derived(f.tipo === 'profissional');

	onMount(() => {
		if (page.url.searchParams.get('tipo') === 'profissional') f.tipo = 'profissional';
	});

	function validar() {
		erros = {
			nome: v.nomeCompleto(f.nome),
			email: v.email(f.email),
			telefone: v.telefone(f.telefone),
			cidade: v.obrigatorio(f.cidade, 'Escolha sua cidade'),
			categoria: profissional
				? v.obrigatorio(f.categoria, 'Escolha o tipo de serviço que você faz')
				: '',
			experiencia: profissional
				? v.obrigatorio(f.experiencia, 'Diga há quanto tempo você trabalha nisso')
				: '',
			senha: v.senhaNova(f.senha),
			confirmar: !f.confirmar
				? 'Digite a senha de novo'
				: f.confirmar !== f.senha
					? 'As duas senhas estão diferentes. Digite a mesma senha nos dois campos'
					: '',
			termos: f.termos ? '' : 'Marque que você leu e aceita os termos para criar a conta'
		};
		return v.listaDeErros(erros).length === 0;
	}

	/** @param {SubmitEvent} e */
	async function enviar(e) {
		e.preventDefault();
		falhaCadastro = '';
		if (!validar()) return;
		criando = true;
		try {
			await sessao.cadastrar({
				nome: f.nome,
				email: f.email,
				senha: f.senha,
				telefone: f.telefone,
				cidade: f.cidade,
				tipo: f.tipo === 'profissional' ? 'profissional' : 'cliente',
				categoria: profissional ? f.categoria : '',
				experiencia: profissional ? f.experiencia : ''
			});
			criado = true;
			await tick();
			tituloSucesso?.focus();
		} catch (err) {
			falhaCadastro = err instanceof Error ? err.message : 'Não foi possível criar a conta.';
		} finally {
			criando = false;
		}
	}
</script>

<svelte:head>
	<title>Criar conta | Talentoo</title>
</svelte:head>

{#if criado}
	<AuthCard titulo="Conta criada">
		<h2 class="visually-hidden" tabindex="-1" bind:this={tituloSucesso}>
			Conta criada com sucesso
		</h2>
		<Notice tipo="ok" titulo="Bem-vindo ao Talentoo, {f.nome.split(' ')[0]}!">
			<p>
				Sua conta foi criada e você já está conectado com o e-mail {f.email}. Foto, descrição e
				serviços você completa depois, no seu perfil.
			</p>
		</Notice>
		<a class="botao botao-principal botao-largo" href={resolve('/')}>Ir para o início</a>
	</AuthCard>
{:else}
	<AuthCard titulo="Criar conta" subtitulo="É grátis. Leva uns 2 minutos.">
		<ErrorSummary erros={v.listaDeErros(erros)} />

		<div role="status">
			{#if falhaCadastro}
				<Notice tipo="erro" titulo={falhaCadastro}>
					<p>Se já tem conta, tente entrar com seu e-mail e senha.</p>
				</Notice>
			{/if}
		</div>

		<form novalidate onsubmit={enviar}>
			<ChoiceGroup
				legend="O que você quer fazer no Talentoo?"
				name="tipo"
				type="radio"
				bind:value={f.tipo}
				options={[
					{ value: 'cliente', label: 'Contratar serviços' },
					{ value: 'profissional', label: 'Oferecer meus serviços como profissional' }
				]}
			/>

			<TextField
				id="nome"
				label="Nome completo"
				autocomplete="name"
				bind:value={f.nome}
				error={erros.nome}
			/>
			<TextField
				id="email"
				label="E-mail"
				type="email"
				inputmode="email"
				autocomplete="email"
				bind:value={f.email}
				error={erros.email}
			/>
			<TextField
				id="telefone"
				label="Telefone ou WhatsApp"
				type="tel"
				inputmode="tel"
				autocomplete="tel"
				hint="Com DDD, por exemplo (94) 99999-8888"
				bind:value={f.telefone}
				oninput={(e) => (f.telefone = mascararTelefone(e.currentTarget.value))}
				error={erros.telefone}
			/>
			<SelectField
				id="cidade"
				label="Cidade"
				placeholder="Escolha sua cidade"
				options={cidades.map((c) => ({ value: c, label: c }))}
				bind:value={f.cidade}
				error={erros.cidade}
			/>

			{#if profissional}
				<div class="bloco-profissional">
					<h2>Sobre o seu trabalho</h2>
					<SelectField
						id="categoria"
						label="Tipo de serviço que você faz"
						placeholder="Escolha o tipo de serviço"
						options={categorias.map((c) => ({ value: c.slug, label: c.nome }))}
						bind:value={f.categoria}
						error={erros.categoria}
					/>
					<SelectField
						id="experiencia"
						label="Há quanto tempo você trabalha nisso?"
						placeholder="Escolha uma opção"
						options={Object.entries(experiencias).map(([value, label]) => ({ value, label }))}
						bind:value={f.experiencia}
						error={erros.experiencia}
					/>
					<p class="texto-2">Foto, descrição e serviços você completa depois, no seu perfil.</p>
				</div>
			{/if}

			<PasswordField
				id="senha"
				label="Crie uma senha"
				hint="Pelo menos 8 caracteres, com letras e números."
				autocomplete="new-password"
				bind:value={f.senha}
				error={erros.senha}
			/>
			<PasswordField
				id="confirmar"
				label="Digite a senha de novo"
				autocomplete="new-password"
				bind:value={f.confirmar}
				error={erros.confirmar}
			/>

			<Checkbox id="termos" bind:checked={f.termos} error={erros.termos}>
				Li e aceito os <a href={resolve('/termos')} target="_blank" rel="noopener">
					Termos de uso<span class="visually-hidden"> (abre em nova aba)</span>
				</a>
				e a
				<a href={resolve('/privacidade')} target="_blank" rel="noopener">
					Política de privacidade<span class="visually-hidden"> (abre em nova aba)</span>
				</a>.
			</Checkbox>

			<button class="botao botao-principal botao-largo" type="submit" disabled={criando}>
				{criando ? 'Criando conta…' : 'Criar conta'}
			</button>
		</form>

		{#snippet rodape()}
			<p>Já tem conta? <a href={resolve('/entrar')}>Entrar</a></p>
		{/snippet}
	</AuthCard>
{/if}

<style>
	.bloco-profissional {
		border-left: 4px solid var(--ipe);
		background: var(--ipe-claro);
		padding: var(--esp-4) var(--esp-4) var(--esp-1);
		margin-bottom: var(--esp-5);
		border-radius: 0 var(--raio-p) var(--raio-p) 0;
	}

	.bloco-profissional h2 {
		font-size: var(--t1);
	}
</style>
