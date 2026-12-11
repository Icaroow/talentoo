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

	/** Mensagens devolvidas pelo retorno do Google (?erro=...). */
	const ERROS_GOOGLE = /** @type {Record<string, string>} */ ({
		acesso_negado: 'Você cancelou a entrada com o Google.',
		google_recusou: 'O Google não concluiu a entrada. Tente de novo.',
		sessao_expirada: 'A tentativa de entrada expirou. Clique de novo em "Continuar com o Google".',
		token_invalido: 'Não foi possível confirmar sua conta Google. Tente de novo.',
		erro_servidor: 'Deu um problema no servidor ao entrar. Tente de novo em instantes.'
	});

	onMount(() => {
		pediuLogin = page.url.searchParams.has('proximo');

		const codigoErro = page.url.searchParams.get('erro');
		if (codigoErro)
			falhaLogin = ERROS_GOOGLE[codigoErro] ?? 'Não foi possível entrar com o Google.';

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
			const usuario = await sessao.entrar(identificador, senha, lembrar);
			const destino = usuario.tipo_escolhido ? destinoAposLogin(page.url) : '/completar-perfil';
			await goto(resolve(/** @type {'/'} */ (destino)));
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

	<button class="botao google" type="button" onclick={() => sessao.entrarComGoogle()}>
		<span class="g" aria-hidden="true">G</span>
		Continuar com o Google
	</button>

	<p class="ou" aria-hidden="true"><span>ou entre com e-mail e senha</span></p>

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

	.google {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--esp-3);
		width: 100%;
		margin-top: var(--esp-4);
		background: #fff;
		color: var(--azul-noite);
		border: 2px solid var(--azul-noite);
	}

	.google .g {
		display: inline-grid;
		place-items: center;
		width: 24px;
		height: 24px;
		border-radius: 50%;
		font-weight: 800;
		color: #4285f4;
	}

	.ou {
		display: flex;
		align-items: center;
		gap: var(--esp-3);
		margin: var(--esp-4) 0;
		color: var(--texto-2);
		font-size: 0.9rem;
		max-width: none;
	}

	.ou::before,
	.ou::after {
		content: '';
		flex: 1;
		height: 1px;
		background: currentColor;
		opacity: 0.3;
	}
</style>
