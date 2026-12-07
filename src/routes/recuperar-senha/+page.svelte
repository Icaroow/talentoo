<script>
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import AuthCard from '#lib/components/AuthCard.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import TextField from '#lib/components/forms/TextField.svelte';
	import ErrorSummary from '#lib/components/forms/ErrorSummary.svelte';
	import * as v from '#lib/validacao.js';

	let email = $state('');
	/** @type {Record<string, string>} */
	let erros = $state({});
	let enviado = $state(false);
	/** @type {HTMLDivElement | undefined} */
	let confirmacao = $state();

	/** @param {SubmitEvent} e */
	async function enviar(e) {
		e.preventDefault();
		erros = { email: v.email(email) };
		if (v.listaDeErros(erros).length) return;
		enviado = true;
		await tick();
		confirmacao?.focus();
	}
</script>

<svelte:head>
	<title>Recuperar senha | Talentoo</title>
</svelte:head>

<AuthCard
	titulo="Recuperar senha"
	subtitulo="Informe o e-mail da sua conta. Vamos enviar um link para você criar uma senha nova."
>
	{#if enviado}
		<div tabindex="-1" bind:this={confirmacao}>
			<Notice tipo="ok" titulo="Pronto. Confira sua caixa de entrada.">
				<p>
					Se existir uma conta com {email}, o link chega em alguns minutos. Olhe também a pasta de
					spam. (Demonstração: nenhum e-mail foi enviado.)
				</p>
			</Notice>
		</div>
		<a class="botao botao-secundario botao-largo" href={resolve('/entrar')}>Voltar para entrar</a>
	{:else}
		<ErrorSummary erros={v.listaDeErros(erros)} />
		<form novalidate onsubmit={enviar}>
			<TextField
				id="email"
				label="E-mail"
				type="email"
				inputmode="email"
				autocomplete="email"
				bind:value={email}
				error={erros.email}
			/>
			<button class="botao botao-principal botao-largo" type="submit">Enviar link</button>
		</form>
	{/if}

	{#snippet rodape()}
		<p>Lembrou a senha? <a href={resolve('/entrar')}>Entrar</a></p>
	{/snippet}
</AuthCard>
