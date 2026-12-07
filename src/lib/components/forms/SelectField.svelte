<script>
	import TextField from './TextField.svelte';

	/**
	 * @type {{
	 *   id: string, label: string, value?: string, hint?: string, error?: string,
	 *   optional?: boolean, placeholder?: string,
	 *   options: { value: string, label: string }[],
	 *   onchange?: () => void
	 * }}
	 */
	let {
		id,
		label,
		value = $bindable(''),
		hint = '',
		error = '',
		optional = false,
		placeholder = 'Escolha uma opção',
		options,
		onchange
	} = $props();
</script>

<TextField {id} {label} {hint} {error} {optional}>
	{#snippet field({ describedby, invalid })}
		<select
			{id}
			name={id}
			bind:value
			required={!optional}
			aria-invalid={invalid ? 'true' : undefined}
			aria-describedby={describedby || undefined}
			{onchange}
		>
			{#if placeholder}<option value="">{placeholder}</option>{/if}
			{#each options as o (o.value)}
				<option value={o.value}>{o.label}</option>
			{/each}
		</select>
	{/snippet}
</TextField>
