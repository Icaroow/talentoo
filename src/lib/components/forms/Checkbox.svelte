<script>
	/**
	 * @type {{
	 *   id: string, checked?: boolean, error?: string,
	 *   children: import('svelte').Snippet
	 * }}
	 */
	let { id, checked = $bindable(false), error = '', children } = $props();
</script>

<div class="caixa" class:com-erro={error}>
	{#if error}
		<p class="erro" id="{id}-erro"><span class="visually-hidden">Erro:</span> {error}</p>
	{/if}
	<div class="linha">
		<input
			type="checkbox"
			{id}
			name={id}
			bind:checked
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={error ? `${id}-erro` : undefined}
		/>
		<label for={id}>{@render children()}</label>
	</div>
</div>

<style>
	.caixa {
		margin-bottom: var(--esp-5);
	}

	.com-erro {
		border-left: 4px solid var(--erro);
		padding-left: var(--esp-4);
	}

	.erro {
		margin: 0 0 var(--esp-2);
		color: var(--erro);
		font-weight: 700;
	}

	.linha {
		display: flex;
		align-items: flex-start;
		gap: var(--esp-3);
	}

	input {
		width: 1.375rem;
		height: 1.375rem;
		margin: 0.2rem 0 0;
		flex-shrink: 0;
		accent-color: var(--azul);
	}
</style>
