<script>
	import { resolve } from '$app/paths';
	import { categorias } from '#lib/data/catalogo.js';
</script>

<footer class="rodape">
	<div class="container grade">
		<div class="sobre">
			<p class="nome">Talentoo</p>
			<p>
				Conecta quem precisa de um serviço a profissionais autônomos de Parauapebas, Canaã dos
				Carajás, Curionópolis e Marabá.
			</p>
			<p class="nota">
				O Talentoo é um intermediário: não contrata os profissionais e não tem vínculo de emprego
				com eles (Art. 442-B da CLT). Cada profissional define seus preços e condições.
			</p>
		</div>

		<nav aria-label="Serviços">
			<h2>Serviços</h2>
			<ul>
				{#each categorias.slice(0, 6) as c (c.slug)}
					<li><a href={resolve(`/buscar?categoria=${c.slug}`)}>{c.curto}</a></li>
				{/each}
			</ul>
		</nav>

		<nav aria-label="Institucional">
			<h2>Talentoo</h2>
			<ul>
				<li><a href={resolve('/como-funciona')}>Como funciona</a></li>
				<li><a href={resolve('/cadastro?tipo=profissional')}>Oferecer meus serviços</a></li>
				<li><a href={resolve('/contato')}>Contato</a></li>
				<li><a href={resolve('/termos')}>Termos de uso</a></li>
				<li><a href={resolve('/privacidade')}>Política de privacidade</a></li>
			</ul>
		</nav>
	</div>
	<div class="container base">
		<p>© 2025–2026 Talentoo. Projeto acadêmico da FADESA, Parauapebas (PA).</p>
		<p class="versao">v{__VERSAO_APP__}</p>
	</div>
</footer>

<style>
	.rodape {
		margin-top: auto;
		background: var(--azul-noite);
		color: #e6edf5;
		padding-top: var(--esp-7);
	}

	.grade {
		display: grid;
		gap: var(--esp-6);
	}

	@media (min-width: 48rem) {
		.grade {
			grid-template-columns: 2fr 1fr 1fr;
		}
	}

	.nome {
		font-family: var(--fonte-titulo);
		font-size: var(--t2);
		font-weight: 700;
		color: var(--branco);
		margin-bottom: var(--esp-2);
	}

	.nota {
		font-size: var(--t-1);
		color: #c3cfdc;
	}

	h2 {
		font-size: var(--t0);
		color: var(--ipe);
		margin-bottom: var(--esp-2);
	}

	ul {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	a {
		display: inline-flex;
		align-items: center;
		min-height: var(--alvo-min);
		color: var(--branco);
	}

	.base {
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-2) var(--esp-4);
		justify-content: space-between;
		margin-top: var(--esp-6);
		padding-block: var(--esp-4);
		border-top: 1px solid #34506f;
		font-size: var(--t-1);
		color: #c3cfdc;
	}

	.base p {
		margin: 0;
	}

	.versao {
		font-variant-numeric: tabular-nums;
		opacity: 0.8;
	}
</style>
