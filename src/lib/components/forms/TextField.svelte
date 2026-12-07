<!--
	Campo de texto acessível: rótulo sempre visível, dica e erro ligados ao campo
	por aria-describedby, e aria-invalid quando há erro.
	Campos são obrigatórios por padrão; marque os outros com `optional`.
-->
<script>
	/**
	 * @typedef {Object} Props
	 * @property {string} id
	 * @property {string} label
	 * @property {string} [value]
	 * @property {string} [type]
	 * @property {string} [hint]
	 * @property {string} [error]
	 * @property {boolean} [optional]
	 * @property {boolean} [multiline]
	 * @property {number} [rows]
	 * @property {import('svelte/elements').FullAutoFill} [autocomplete]
	 * @property {'text'|'email'|'tel'|'numeric'|'search'} [inputmode]
	 * @property {number} [maxlength]
	 * @property {(e: Event & { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => void} [oninput]
	 * @property {() => void} [onblur]
	 * @property {import('svelte').Snippet<[{ describedby: string, invalid: boolean }]>} [field]
	 *   substitui o <input> (usado pelo PasswordField)
	 */

	/** @type {Props} */
	let {
		id,
		label,
		value = $bindable(''),
		type = 'text',
		hint = '',
		error = '',
		optional = false,
		multiline = false,
		rows = 5,
		autocomplete,
		inputmode,
		maxlength,
		oninput,
		onblur,
		field
	} = $props();

	const describedby = $derived(
		[hint && `${id}-dica`, error && `${id}-erro`].filter(Boolean).join(' ')
	);
</script>

<div class="campo" class:com-erro={error}>
	<label for={id}>
		{label}
		{#if optional}<span class="opcional">(opcional)</span>{/if}
	</label>

	{#if hint}<p class="dica" id="{id}-dica">{hint}</p>{/if}

	{#if error}
		<p class="erro" id="{id}-erro"><span class="visually-hidden">Erro:</span> {error}</p>
	{/if}

	{#if field}
		{@render field({ describedby, invalid: !!error })}
	{:else if multiline}
		<textarea
			{id}
			name={id}
			{rows}
			{maxlength}
			bind:value
			required={!optional}
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={describedby || undefined}
			{oninput}
			{onblur}></textarea>
	{:else}
		<input
			{id}
			name={id}
			{type}
			{autocomplete}
			{inputmode}
			{maxlength}
			bind:value
			required={!optional}
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={describedby || undefined}
			{oninput}
			{onblur}
		/>
	{/if}
</div>

<style>
	.campo {
		margin-bottom: var(--esp-5);
	}

	.campo.com-erro {
		border-left: 4px solid var(--erro);
		padding-left: var(--esp-4);
	}

	label {
		display: block;
		font-weight: 700;
		margin-bottom: var(--esp-1);
	}

	.opcional {
		font-weight: 400;
		color: var(--texto-2);
	}

	.dica {
		margin: 0 0 var(--esp-2);
		font-size: var(--t-1);
		color: var(--texto-2);
	}

	.erro {
		margin: 0 0 var(--esp-2);
		color: var(--erro);
		font-weight: 700;
	}

	.campo :global(input),
	.campo :global(select),
	textarea {
		display: block;
		width: 100%;
		min-height: var(--alvo-min);
		padding: var(--esp-2) var(--esp-3);
		background: var(--branco);
		border: 2px solid var(--borda-campo);
		border-radius: var(--raio-p);
	}

	textarea {
		resize: vertical;
		min-height: 8rem;
	}

	.campo :global([aria-invalid='true']) {
		border-color: var(--erro);
		border-width: 3px;
	}
</style>
