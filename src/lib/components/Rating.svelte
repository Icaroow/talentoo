<!--
	Nota em estrelas. As estrelas são só visuais; o leitor de tela ouve
	"Nota 4,8 de 5, 127 avaliações".
-->
<script>
	import { formatarNota } from '#lib/busca.js';

	/** @type {{ rating: number, count?: number, size?: 'p' | 'g' }} */
	let { rating, count, size = 'p' } = $props();

	const preenchido = $derived(`${(rating / 5) * 100}%`);
	const textoAvaliacoes = $derived(
		count === undefined ? '' : count === 1 ? '1 avaliação' : `${count} avaliações`
	);
</script>

<span class="nota tamanho-{size}">
	<span class="estrelas" aria-hidden="true">
		<span class="fundo">★★★★★</span>
		<span class="frente" style:width={preenchido}>★★★★★</span>
	</span>
	<span class="valor" aria-hidden="true">{formatarNota(rating)}</span>
	{#if textoAvaliacoes}<span class="qtd" aria-hidden="true">({textoAvaliacoes})</span>{/if}
	<span class="visually-hidden">
		Nota {formatarNota(rating)} de 5{textoAvaliacoes ? `, ${textoAvaliacoes}` : ''}
	</span>
</span>

<style>
	.nota {
		display: inline-flex;
		align-items: center;
		gap: var(--esp-2);
		flex-wrap: wrap;
	}

	.estrelas {
		position: relative;
		display: inline-block;
		line-height: 1;
		letter-spacing: 0.05em;
	}

	.fundo {
		color: #c5ced8;
	}

	.frente {
		position: absolute;
		inset: 0 auto 0 0;
		overflow: hidden;
		white-space: nowrap;
		color: #b7791f; /* dourado escuro: 3:1 no branco, legível como gráfico */
	}

	.valor {
		font-weight: 700;
	}

	.qtd {
		color: var(--texto-2);
		font-size: var(--t-1);
	}

	.tamanho-g .estrelas {
		font-size: 1.5rem;
	}

	.tamanho-g .valor {
		font-size: var(--t2);
		font-family: var(--fonte-titulo);
	}
</style>
