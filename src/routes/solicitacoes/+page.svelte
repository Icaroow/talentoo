<script>
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { sessao } from '#lib/auth.svelte.js';
	import Notice from '#lib/components/Notice.svelte';
	import OrcamentoItem from '#lib/components/OrcamentoItem.svelte';

	/** @type {any[]} */
	let enviados = $state([]);
	let carregando = $state(true);
	let erro = $state('');
	let respondendo = $state(/** @type {number | null} */ (null));

	$effect(() => {
		if (sessao.pronta && !sessao.logado) {
			goto(resolve(`/entrar?proximo=${encodeURIComponent('/solicitacoes/')}`), {
				replaceState: true
			});
		}
	});

	onMount(carregar);

	async function carregar() {
		try {
			const resposta = await fetch('/api/orcamentos', { headers: { accept: 'application/json' } });
			const dados = await resposta.json();
			if (!resposta.ok) throw new Error(dados.erro ?? 'Não foi possível carregar.');
			enviados = dados.enviados ?? [];
		} catch (err) {
			erro = err instanceof Error ? err.message : 'Não foi possível carregar.';
		} finally {
			carregando = false;
		}
	}

	/**
	 * @param {number} id
	 * @param {'aceitar' | 'recusar' | 'cancelar'} acao
	 * @param {string} [motivo]
	 */
	async function responder(id, acao, motivo = '') {
		respondendo = id;
		try {
			const resposta = await fetch(`/api/orcamentos/${id}/status`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ acao, motivo })
			});
			if (!resposta.ok) {
				const dados = await resposta.json().catch(() => ({}));
				throw new Error(dados.erro ?? 'Não foi possível salvar.');
			}
			await carregar();
		} catch (err) {
			erro = err instanceof Error ? err.message : 'Não foi possível salvar.';
		} finally {
			respondendo = null;
		}
	}
</script>

<svelte:head>
	<title>Minhas solicitações | Talentoo</title>
</svelte:head>

{#if !sessao.pronta || !sessao.logado}
	<div class="container secao"><p role="status">Verificando sua conta…</p></div>
{:else}
	<div class="faixa">
		<div class="container">
			<h1>Minhas solicitações</h1>
			<p>Pedidos de orçamento que você enviou para os profissionais.</p>
		</div>
	</div>

	<div class="container secao">
		<div role="status">
			{#if erro}
				<Notice tipo="erro" titulo={erro}><p>Tente recarregar a página.</p></Notice>
			{/if}
		</div>

		{#if carregando}
			<p role="status">Carregando seus pedidos…</p>
		{:else if enviados.length === 0}
			<Notice tipo="info" titulo="Você ainda não pediu orçamento">
				<p>
					Encontre um profissional em <a href={resolve('/buscar')}>buscar profissionais</a> e peça um
					orçamento pelo perfil dele.
				</p>
			</Notice>
		{:else}
			{#each enviados as o (o.id)}
				<OrcamentoItem {o} modo="enviado" {respondendo} onresponder={responder} />
			{/each}
		{/if}
	</div>
{/if}

<style>
	.faixa {
		background: var(--azul);
		color: var(--branco);
		padding-block: var(--esp-6);
		border-bottom: 6px solid var(--ipe);
	}

	h1 {
		font-size: var(--t3);
		margin: 0;
	}

	.faixa p {
		margin: var(--esp-2) 0 0;
	}
</style>
