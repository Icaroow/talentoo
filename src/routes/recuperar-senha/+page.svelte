<script>
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import AuthCard from '#lib/components/AuthCard.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import TextField from '#lib/components/forms/TextField.svelte';
	import PasswordField from '#lib/components/forms/PasswordField.svelte';
	import ErrorSummary from '#lib/components/forms/ErrorSummary.svelte';
	import * as v from '#lib/validacao.js';

	/** @typedef {'email' | 'codigo' | 'senha' | 'pronto'} Etapa */

	/** @type {Etapa} */
	let etapa = $state('email');
	let email = $state('');
	let codigo = $state('');
	let nova = $state('');
	let confirmar = $state('');
	/** @type {Record<string, string>} */
	let erros = $state({});
	let falha = $state('');
	let ocupado = $state(false);
	/** @type {HTMLElement | undefined} */
	let foco = $state();

	/** @param {Etapa} proxima */
	async function irPara(proxima) {
		etapa = proxima;
		erros = {};
		await tick();
		foco?.focus();
	}

	/**
	 * @param {string} url
	 * @param {Record<string, string>} dados
	 */
	async function pedir(url, dados) {
		const resposta = await fetch(url, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(dados)
		});
		const corpo = await resposta.json().catch(() => ({}));
		if (!resposta.ok) throw new Error(corpo.erro ?? 'Não foi possível continuar. Tente de novo.');
		return corpo;
	}

	/** @param {SubmitEvent | MouseEvent} [e] */
	async function enviarEmail(e) {
		e?.preventDefault();
		falha = '';
		erros = { email: v.email(email) };
		if (v.listaDeErros(erros).length) return;

		ocupado = true;
		try {
			await pedir('/api/auth/recuperar', { email });
			codigo = '';
			await irPara('codigo');
		} catch (err) {
			falha = err instanceof Error ? err.message : 'Não foi possível enviar o código.';
		} finally {
			ocupado = false;
		}
	}

	/** @param {SubmitEvent} e */
	async function enviarCodigo(e) {
		e.preventDefault();
		falha = '';
		erros = {
			codigo: /^\d{6}$/.test(codigo) ? '' : 'Digite os 6 números do código'
		};
		if (v.listaDeErros(erros).length) return;

		ocupado = true;
		try {
			await pedir('/api/auth/verificar-codigo', { email, codigo });
			await irPara('senha');
		} catch (err) {
			falha = err instanceof Error ? err.message : 'Código inválido.';
		} finally {
			ocupado = false;
		}
	}

	/** @param {SubmitEvent} e */
	async function enviarSenha(e) {
		e.preventDefault();
		falha = '';
		erros = {
			nova: v.senhaNova(nova),
			confirmar: !confirmar
				? 'Digite a senha de novo'
				: confirmar !== nova
					? 'As duas senhas estão diferentes'
					: ''
		};
		if (v.listaDeErros(erros).length) return;

		ocupado = true;
		try {
			await pedir('/api/auth/redefinir', { email, codigo, nova, confirmar });
			await irPara('pronto');
		} catch (err) {
			falha = err instanceof Error ? err.message : 'Não foi possível salvar a senha.';
		} finally {
			ocupado = false;
		}
	}
</script>

<svelte:head>
	<title>Recuperar senha | Talentoo</title>
</svelte:head>

<AuthCard
	titulo="Recuperar senha"
	subtitulo="Informe o e-mail da sua conta, receba um código e crie uma senha nova."
>
	<div class="etapa" tabindex="-1" bind:this={foco}>
		{#if etapa === 'codigo'}
			<Notice tipo="info" titulo="Confira seu e-mail">
				<p>
					Se existir uma conta com <strong>{email}</strong>, enviamos um código de 6 números. Ele
					vale por 15 minutos. Olhe também a pasta de spam.
				</p>
			</Notice>
		{:else if etapa === 'pronto'}
			<Notice tipo="ok" titulo="Senha alterada">
				<p>Você já pode entrar com a senha nova. Por segurança, encerramos as sessões antigas.</p>
			</Notice>
		{/if}
	</div>

	<div role="status">
		{#if falha}
			<Notice tipo="erro" titulo={falha}><p>Confira os dados e tente de novo.</p></Notice>
		{/if}
	</div>

	{#if etapa === 'email'}
		<ErrorSummary erros={v.listaDeErros(erros)} />
		<form novalidate onsubmit={enviarEmail}>
			<TextField
				id="email"
				label="E-mail"
				type="email"
				inputmode="email"
				autocomplete="email"
				bind:value={email}
				error={erros.email}
			/>
			<button class="botao botao-principal botao-largo" type="submit" disabled={ocupado}>
				{ocupado ? 'Enviando…' : 'Enviar código'}
			</button>
		</form>
	{:else if etapa === 'codigo'}
		<ErrorSummary erros={v.listaDeErros(erros)} />
		<form novalidate onsubmit={enviarCodigo}>
			<TextField
				id="codigo"
				label="Código de 6 números"
				inputmode="numeric"
				autocomplete="one-time-code"
				maxlength={6}
				hint="O código chegou no e-mail {email}."
				bind:value={codigo}
				error={erros.codigo}
			/>
			<button class="botao botao-principal botao-largo" type="submit" disabled={ocupado}>
				{ocupado ? 'Conferindo…' : 'Confirmar código'}
			</button>
		</form>
		<p class="outra-vez">
			<button class="link" type="button" onclick={enviarEmail} disabled={ocupado}>
				Não recebeu? Enviar outro código
			</button>
			· <button class="link" type="button" onclick={() => irPara('email')}>Trocar e-mail</button>
		</p>
	{:else if etapa === 'senha'}
		<ErrorSummary erros={v.listaDeErros(erros)} />
		<form novalidate onsubmit={enviarSenha}>
			<PasswordField
				id="nova"
				label="Nova senha"
				hint="Pelo menos 8 caracteres, com letras e números."
				autocomplete="new-password"
				bind:value={nova}
				error={erros.nova}
			/>
			<PasswordField
				id="confirmar"
				label="Digite a senha de novo"
				autocomplete="new-password"
				bind:value={confirmar}
				error={erros.confirmar}
			/>
			<button class="botao botao-principal botao-largo" type="submit" disabled={ocupado}>
				{ocupado ? 'Salvando…' : 'Salvar nova senha'}
			</button>
		</form>
	{:else}
		<a class="botao botao-principal botao-largo" href={resolve('/entrar')}>Ir para entrar</a>
	{/if}

	{#snippet rodape()}
		<p>Lembrou a senha? <a href={resolve('/entrar')}>Entrar</a></p>
	{/snippet}
</AuthCard>

<style>
	.link {
		border: 0;
		background: transparent;
		padding: 0;
		font: inherit;
		color: var(--azul);
		text-decoration: underline;
		cursor: pointer;
	}

	.outra-vez {
		margin-top: var(--esp-4);
		text-align: center;
	}
</style>
