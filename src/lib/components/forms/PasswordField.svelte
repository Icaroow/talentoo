<script>
	import TextField from './TextField.svelte';
	import Icon from '../Icon.svelte';

	/**
	 * @type {{
	 *   id: string, label: string, value?: string, hint?: string, error?: string,
	 *   autocomplete?: 'current-password' | 'new-password', onblur?: () => void
	 * }}
	 */
	let {
		id,
		label,
		value = $bindable(''),
		hint = '',
		error = '',
		autocomplete = 'current-password',
		onblur
	} = $props();

	let visivel = $state(false);
</script>

<TextField {id} {label} {hint} {error}>
	{#snippet field({ describedby, invalid })}
		<div class="senha">
			<input
				{id}
				name={id}
				type={visivel ? 'text' : 'password'}
				{autocomplete}
				bind:value
				required
				aria-invalid={invalid ? 'true' : undefined}
				aria-describedby={describedby || undefined}
				{onblur}
			/>
			<button
				type="button"
				class="mostrar"
				aria-pressed={visivel}
				aria-controls={id}
				onclick={() => (visivel = !visivel)}
			>
				<Icon name={visivel ? 'eye-off' : 'eye'} size={18} />
				<span>{visivel ? 'Ocultar' : 'Mostrar'}<span class="visually-hidden"> senha</span></span>
			</button>
		</div>
	{/snippet}
</TextField>

<style>
	.senha {
		display: flex;
		gap: var(--esp-2);
	}

	.senha input {
		flex: 1;
		min-width: 0;
	}

	.mostrar {
		display: inline-flex;
		align-items: center;
		gap: var(--esp-1);
		min-height: var(--alvo-min);
		padding: 0 var(--esp-3);
		background: var(--branco);
		border: 2px solid var(--azul);
		border-radius: var(--raio-p);
		color: var(--azul);
		font-weight: 700;
		cursor: pointer;
	}
</style>
