<!--
	Grupo de opções (checkbox ou rádio) com <fieldset> e <legend>, como o leitor de tela espera.
	Checkbox: bind:selected (array). Rádio: bind:value (string).
-->
<script>
	/**
	 * @type {{
	 *   legend: string, name: string, type?: 'checkbox' | 'radio',
	 *   options: { value: string, label: string }[],
	 *   selected?: string[], value?: string, hint?: string, onchange?: () => void,
	 *   compact?: boolean
	 * }}
	 */
	let {
		legend,
		name,
		type = 'checkbox',
		options,
		selected = $bindable([]),
		value = $bindable(''),
		hint = '',
		onchange,
		compact = false
	} = $props();
</script>

<fieldset class:compacto={compact} aria-describedby={hint ? `${name}-dica` : undefined}>
	<legend>{legend}</legend>
	{#if hint}<p class="dica" id="{name}-dica">{hint}</p>{/if}
	{#each options as o (o.value)}
		<label class="opcao">
			{#if type === 'checkbox'}
				<input type="checkbox" {name} value={o.value} bind:group={selected} {onchange} />
			{:else}
				<input type="radio" {name} value={o.value} bind:group={value} {onchange} />
			{/if}
			<span>{o.label}</span>
		</label>
	{/each}
</fieldset>

<style>
	fieldset {
		border: 0;
		padding: 0;
		margin: 0 0 var(--esp-5);
		min-width: 0;
	}

	legend {
		font-weight: 700;
		padding: 0;
		margin-bottom: var(--esp-2);
	}

	.dica {
		margin: 0 0 var(--esp-2);
		font-size: var(--t-1);
		color: var(--texto-2);
	}

	.opcao {
		display: flex;
		align-items: center;
		gap: var(--esp-3);
		min-height: var(--alvo-min);
		cursor: pointer;
	}

	.compacto .opcao {
		min-height: 2.25rem;
	}

	input {
		width: 1.375rem;
		height: 1.375rem;
		margin: 0;
		flex-shrink: 0;
		accent-color: var(--azul);
		cursor: pointer;
	}
</style>
