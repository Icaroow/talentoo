<script>
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import AuthCard from '#lib/components/AuthCard.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import TextField from '#lib/components/forms/TextField.svelte';
	import PasswordField from '#lib/components/forms/PasswordField.svelte';
	import Checkbox from '#lib/components/forms/Checkbox.svelte';
	import ErrorSummary from '#lib/components/forms/ErrorSummary.svelte';
	import { sessao, destinoAposLogin, CONTA_DEMO } from '#lib/auth.svelte.js';
	import * as v from '#lib/validacao.js';

	let identificador = $state('');
	let senha = $state('');
	let lembrar = $state(false);
	/** @type {Record<string, string>} */
	let erros = $state({});
	let falhaLogin = $state('');
	let entrando = $state(false);
	let pediuLogin = $state(false);

	onMount(() => {
		pediuLogin = page.url.searchParams.has('proximo');
		if (sessao.logado)
			goto(resolve(/** @type {'/'} */ (destinoAposLogin(page.url))), { replaceState: true });
	});

	/** @param {SubmitEvent} e */
	async function enviar(e) {
		e.preventDefault();
		falhaLogin = '';
		erros = { identificador: v.emailOuUsuario(identificador), senha: v.senha(senha) };
		if (v.listaDeErros(erros).length) return;

		entrando = true;
		try {
			await sessao.entrar(identificador, senha, lembrar);
			await goto(resolve(/** @type {'/'} */ (destinoAposLogin(page.url))));
		} catch (err) {
			falhaLogin = err instanceof Error ? err.message : 'Não foi possível entrar.';
			entrando = false;
		}
	}
</script>

<svelte:head>
	<title>Entrar | Talentoo</title>
</svelte:head>

<AuthCard titulo="Entrar na sua conta">
	{#if pediuLogin}
		<Notice tipo="info"><p>Entre na sua conta para ver essa página.</p></Notice>
	{/if}

	<Notice tipo="info" titulo="Esta é uma versão de demonstração">
		<p>
			Use o usuário <strong>{CONTA_DEMO.usuario}</strong> e a senha
			<strong>{CONTA_DEMO.senha}</strong>.
		</p>
	</Notice>

	<ErrorSummary erros={v.listaDeErros(erros)} />

	<div role="status">
		{#if falhaLogin}
			<Notice tipo="erro" titulo={falhaLogin}><p>Confira os dados e tente de novo.</p></Notice>
		{/if}
	</div>

	<form novalidate onsubmit={enviar}>
		<TextField
			id="identificador"
			label="E-mail ou nome de usuário"
			autocomplete="username"
			bind:value={identificador}
			error={erros.identificador}
		/>
		<PasswordField id="senha" label="Senha" bind:value={senha} error={erros.senha} />
		<Checkbox id="lembrar" bind:checked={lembrar}>Continuar conectado neste aparelho</Checkbox>

		<button class="botao botao-principal botao-largo" type="submit" disabled={entrando}>
			{entrando ? 'Entrando…' : 'Entrar'}
		</button>
	</form>

	<p class="esqueci"><a href={resolve('/recuperar-senha')}>Esqueci minha senha</a></p>

	{#snippet rodape()}
		<p>Ainda não tem conta? <a href={resolve('/cadastro')}>Criar conta grátis</a></p>
	{/snippet}
</AuthCard>

<style>
	.esqueci {
		margin: var(--esp-4) 0 0;
		text-align: center;
		max-width: none;
	}
</style>
