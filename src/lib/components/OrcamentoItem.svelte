<!--
	Um pedido de orçamento nas listas de Solicitações (enviado) e Cotações (recebido).
-->
<script>
	import Icon from './Icon.svelte';
	import TextField from './forms/TextField.svelte';

	/**
	 * @type {{
	 *   o: any,
	 *   modo: 'enviado' | 'recebido',
	 *   respondendo?: number | null,
	 *   onresponder?: (id: number, acao: 'aceitar' | 'recusar' | 'cancelar', motivo?: string) => void
	 * }}
	 */
	let { o, modo, respondendo = null, onresponder } = $props();

	let recusando = $state(false);
	let motivo = $state('');

	const ROTULOS = /** @type {Record<string, string>} */ ({
		novo: 'Aguardando resposta',
		em_conversa: 'Em conversa',
		aceito: 'Aceito',
		recusado: 'Recusado',
		cancelado: 'Cancelado'
	});

	const valor = $derived(
		o.valor_estimado == null
			? ''
			: o.valor_estimado.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
	);

	const data = $derived(
		new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(
			new Date(o.criado_em)
		)
	);

	const ocupado = $derived(respondendo === o.id);
</script>

<article class="pedido">
	<header>
		<h2>{o.servico}</h2>
		<p class="selo selo-{o.status}">{ROTULOS[o.status] ?? o.status}</p>
	</header>

	<p class="quem">
		{#if modo === 'enviado'}
			Para <strong>{o.profissional_nome}</strong> · {o.profissional_cidade}
		{:else}
			De <strong>{o.cliente_nome}</strong>
			{#if o.cliente_email}
				· <a href="mailto:{o.cliente_email}">{o.cliente_email}</a>
			{/if}
			{#if o.cliente_telefone}
				· <a href="tel:{o.cliente_telefone}">{o.cliente_telefone}</a>
			{/if}
		{/if}
	</p>

	<p class="mensagem">{o.mensagem}</p>

	<ul class="fatos">
		<li>{data}</li>
		{#if valor}<li><Icon name="wallet" size={16} /> Valor estimado: {valor}</li>{/if}
	</ul>

	{#if o.motivo_recusa}
		<p class="motivo"><strong>Motivo da recusa:</strong> {o.motivo_recusa}</p>
	{/if}

	{#if onresponder && o.status === 'novo'}
		{#if recusando}
			<div class="recusa">
				<TextField
					id="motivo-recusa-{o.id}"
					label="Motivo da recusa (opcional)"
					optional
					multiline
					rows={3}
					maxlength={500}
					hint="Se quiser, diga por que não vai atender. O cliente vai ver."
					bind:value={motivo}
				/>
				<div class="acoes">
					<button
						class="botao botao-contorno"
						type="button"
						disabled={ocupado}
						onclick={() => onresponder(o.id, 'recusar', motivo)}
					>
						{ocupado ? 'Salvando…' : 'Confirmar recusa'}
					</button>
					<button class="botao botao-contorno" type="button" onclick={() => (recusando = false)}>
						Voltar
					</button>
				</div>
			</div>
		{:else}
			<div class="acoes">
				{#if modo === 'recebido'}
					<button
						class="botao botao-principal"
						type="button"
						disabled={ocupado}
						onclick={() => onresponder(o.id, 'aceitar')}
					>
						{ocupado ? 'Salvando…' : 'Aceitar'}
					</button>
					<button
						class="botao botao-contorno"
						type="button"
						disabled={ocupado}
						onclick={() => (recusando = true)}
					>
						Recusar
					</button>
				{:else}
					<button
						class="botao botao-contorno"
						type="button"
						disabled={ocupado}
						onclick={() => onresponder(o.id, 'cancelar')}
					>
						{ocupado ? 'Cancelando…' : 'Cancelar pedido'}
					</button>
				{/if}
			</div>
		{/if}
	{/if}
</article>

<style>
	.pedido {
		background: var(--branco);
		border: 1px solid var(--borda);
		border-radius: var(--raio-m);
		padding: var(--esp-5);
		margin-bottom: var(--esp-4);
	}

	header {
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-2) var(--esp-4);
		align-items: center;
		justify-content: space-between;
	}

	h2 {
		font-size: var(--t2);
		margin: 0;
	}

	.selo {
		margin: 0;
		font-size: 0.8rem;
		font-weight: 700;
		padding: var(--esp-1) var(--esp-3);
		border-radius: 999px;
		background: var(--azul-nevoa);
		color: var(--azul-noite);
	}

	.selo-aceito {
		background: #d7f0dd;
		color: #14532d;
	}

	.selo-recusado,
	.selo-cancelado {
		background: #fde2e1;
		color: #7f1d1d;
	}

	.quem {
		color: var(--texto-2);
		margin: var(--esp-2) 0;
	}

	.mensagem {
		white-space: pre-line;
		margin: var(--esp-2) 0;
	}

	.fatos {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-2) var(--esp-4);
		padding: 0;
		margin: var(--esp-2) 0 0;
		color: var(--texto-2);
		font-size: 0.9rem;
	}

	.fatos li {
		display: flex;
		align-items: center;
		gap: var(--esp-1);
	}

	.acoes {
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-3);
		margin-top: var(--esp-4);
	}

	.recusa {
		margin-top: var(--esp-4);
	}

	.motivo {
		margin: var(--esp-3) 0 0;
		padding: var(--esp-3);
		background: var(--azul-nevoa);
		border-radius: var(--raio-p);
	}
</style>
