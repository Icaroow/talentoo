<script>
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { sessao } from '#lib/auth.svelte.js';
	import Notice from '#lib/components/Notice.svelte';

	/** @type {any[]} */
	let notificacoes = $state([]);
	let carregando = $state(true);
	let erro = $state('');
	let permissao = $state(/** @type {string} */ ('indisponivel'));

	const DESTINO = /** @type {Record<string, string>} */ ({
		orcamento_novo: '/cotacoes',
		orcamento_aceito: '/solicitacoes',
		orcamento_recusado: '/solicitacoes',
		orcamento_cancelado: '/cotacoes'
	});

	$effect(() => {
		if (sessao.pronta && !sessao.logado) {
			goto(resolve(`/entrar?proximo=${encodeURIComponent('/notificacoes/')}`), {
				replaceState: true
			});
		}
	});

	onMount(() => {
		carregar();
		if (typeof Notification !== 'undefined') permissao = Notification.permission;
	});

	async function carregar() {
		try {
			const resposta = await fetch('/api/notificacoes', {
				headers: { accept: 'application/json' }
			});
			const dados = await resposta.json();
			if (!resposta.ok) throw new Error(dados.erro ?? 'Não foi possível carregar.');
			notificacoes = dados.notificacoes ?? [];
		} catch (err) {
			erro = err instanceof Error ? err.message : 'Não foi possível carregar.';
		} finally {
			carregando = false;
		}
	}

	async function marcarTodas() {
		await fetch('/api/notificacoes', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({})
		});
		await carregar();
	}

	async function ativarNotificacoes() {
		if (typeof Notification === 'undefined') return;
		permissao = await Notification.requestPermission();
	}
</script>

<svelte:head>
	<title>Notificações | Talentoo</title>
</svelte:head>

{#if !sessao.pronta || !sessao.logado}
	<div class="container secao"><p role="status">Verificando sua conta…</p></div>
{:else}
	<div class="container secao notificacoes">
		<h1>Notificações</h1>

		<div class="barra">
			{#if permissao === 'granted'}
				<p class="texto-2">Avisos do navegador ativados.</p>
			{:else if permissao === 'denied'}
				<p class="texto-2">
					O navegador bloqueou as notificações. Libere nas configurações do site, se quiser.
				</p>
			{:else if permissao === 'default'}
				<button class="botao botao-contorno" type="button" onclick={ativarNotificacoes}>
					Ativar avisos do navegador
				</button>
			{/if}

			{#if notificacoes.some((n) => !n.lida_em)}
				<button class="botao botao-secundario" type="button" onclick={marcarTodas}>
					Marcar todas como lidas
				</button>
			{/if}
		</div>

		<div role="status">
			{#if erro}
				<Notice tipo="erro" titulo={erro}><p>Tente recarregar a página.</p></Notice>
			{/if}
		</div>

		{#if carregando}
			<p role="status">Carregando…</p>
		{:else if notificacoes.length === 0}
			<Notice tipo="info" titulo="Nada por aqui ainda">
				<p>Avisos de novos orçamentos e respostas aparecem nesta página.</p>
			</Notice>
		{:else}
			<ul class="lista">
				{#each notificacoes as n (n.id)}
					<li class:nao-lida={!n.lida_em}>
						<div>
							<p class="titulo">{n.titulo}</p>
							{#if n.texto}<p class="texto-2">{n.texto}</p>{/if}
							<p class="data texto-2">
								{new Intl.DateTimeFormat('pt-BR', {
									dateStyle: 'short',
									timeStyle: 'short'
								}).format(new Date(n.criado_em))}
							</p>
						</div>
						{#if n.orcamento_id}
							<a
								class="botao botao-contorno"
								href={resolve(/** @type {'/cotacoes'} */ (DESTINO[n.tipo] ?? '/cotacoes'))}
							>
								Ver
							</a>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
{/if}

<style>
	.notificacoes {
		max-width: 46rem;
	}

	h1 {
		font-size: var(--t3);
	}

	.barra {
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-3);
		align-items: center;
		justify-content: space-between;
		margin-bottom: var(--esp-4);
	}

	.barra p {
		margin: 0;
	}

	.lista {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.lista li {
		display: flex;
		gap: var(--esp-4);
		align-items: center;
		justify-content: space-between;
		background: var(--branco);
		border: 1px solid var(--borda);
		border-left: 4px solid var(--borda);
		border-radius: var(--raio-p);
		padding: var(--esp-4);
		margin-bottom: var(--esp-3);
	}

	.lista li.nao-lida {
		border-left-color: var(--ipe);
	}

	.titulo {
		font-weight: 700;
		margin: 0;
	}

	.lista p {
		margin: 0;
	}

	.data {
		font-size: 0.85rem;
		margin-top: var(--esp-1);
	}
</style>
