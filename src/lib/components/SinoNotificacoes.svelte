<!--
	Sino de notificações. Consulta o servidor a cada 30 s e mostra um popup do
	navegador para avisos novos (se a pessoa autorizou).
-->
<script>
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Icon from './Icon.svelte';
	import { sessao } from '#lib/auth.svelte.js';

	const CHAVE = 'talentoo.ultimaNotificacao';
	const INTERVALO = 30_000;

	let naoLidas = $state(0);
	/** @type {ReturnType<typeof setInterval> | undefined} */
	let timer;

	/**
	 * @param {boolean} mostrarPopup
	 */
	async function buscar(mostrarPopup = true) {
		if (!sessao.logado) {
			naoLidas = 0;
			return;
		}

		try {
			const resposta = await fetch('/api/notificacoes', {
				headers: { accept: 'application/json' }
			});
			if (!resposta.ok) return;
			const dados = await resposta.json();
			naoLidas = dados.naoLidas ?? 0;

			const ultima = Number(localStorage.getItem(CHAVE) ?? 0);
			const novas = /** @type {{id:number,titulo:string,texto:string|null}[]} */ (
				dados.notificacoes ?? []
			)
				.filter((n) => Number(n.id) > ultima)
				.sort((a, b) => Number(a.id) - Number(b.id));

			if (!novas.length) return;

			localStorage.setItem(CHAVE, String(Math.max(...novas.map((n) => Number(n.id)))));

			if (
				mostrarPopup &&
				typeof Notification !== 'undefined' &&
				Notification.permission === 'granted'
			) {
				for (const n of novas.slice(-3)) {
					new Notification(n.titulo, { body: n.texto ?? '', tag: `talentoo-${n.id}` });
				}
			}
		} catch {
			/* sem rede: tenta de novo no próximo ciclo */
		}
	}

	onMount(() => {
		buscar(false);
		timer = setInterval(() => buscar(true), INTERVALO);
		return () => clearInterval(timer);
	});

	// Atualiza ao trocar de página (ex.: depois de marcar como lida).
	$effect(() => {
		page.url.pathname;
		if (sessao.logado) buscar(false);
	});
</script>

<a
	class="sino"
	href={resolve('/notificacoes')}
	aria-label={naoLidas ? `Notificações, ${naoLidas} não lidas` : 'Notificações'}
>
	<Icon name="bell" size={20} />
	{#if naoLidas}
		<span class="contador" aria-hidden="true">{naoLidas > 9 ? '9+' : naoLidas}</span>
	{/if}
</a>

<style>
	.sino {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border-radius: var(--raio-p);
		color: inherit;
	}

	.contador {
		position: absolute;
		top: 2px;
		right: 2px;
		min-width: 18px;
		height: 18px;
		padding: 0 4px;
		border-radius: 999px;
		background: var(--ipe);
		color: var(--azul-noite);
		font-size: 0.7rem;
		font-weight: 800;
		display: grid;
		place-items: center;
	}
</style>
