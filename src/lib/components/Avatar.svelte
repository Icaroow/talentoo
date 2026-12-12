<!--
	Foto do profissional. alt vazio por padrão porque o nome sempre aparece ao lado;
	se a foto falhar, mostra as iniciais.
-->
<script>
	import { asset } from '$app/paths';
	import { iniciais } from '#lib/busca.js';

	/** @type {{ name: string, avatar?: string, size?: number, alt?: string }} */
	let { name, avatar, size = 72, alt = '' } = $props();

	let falhou = $state(false);
</script>

{#if avatar && !falhou}
	<img
		class="avatar"
		src={/^(https?:|data:)/.test(avatar)
			? avatar
			: asset(/** @type {any} */ (`img/profissionais/${avatar}.webp`))}
		{alt}
		width={size}
		height={size}
		loading="lazy"
		onerror={() => (falhou = true)}
	/>
{:else}
	<span class="avatar iniciais" style:width="{size}px" style:height="{size}px" aria-hidden="true">
		{iniciais(name)}
	</span>
{/if}

<style>
	.avatar {
		border-radius: 50%;
		object-fit: cover;
		flex-shrink: 0;
		background: var(--azul-nevoa);
		border: 3px solid var(--branco);
		box-shadow: 0 0 0 2px var(--azul);
	}

	.iniciais {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-family: var(--fonte-titulo);
		font-weight: 700;
		color: var(--azul);
	}
</style>
