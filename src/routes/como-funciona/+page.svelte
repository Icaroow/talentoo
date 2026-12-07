<script>
	import { resolve } from '$app/paths';
	import PageHeader from '#lib/components/PageHeader.svelte';

	const perguntas = [
		{
			p: 'Quanto custa usar o Talentoo?',
			r: 'Nada. Criar conta, buscar profissionais e pedir orçamentos é grátis para clientes. Profissionais também se cadastram de graça.'
		},
		{
			p: 'Quem define o preço do serviço?',
			r: 'O próprio profissional. O Talentoo não cobra comissão sobre o serviço e não interfere no valor combinado entre vocês.'
		},
		{
			p: 'O Talentoo é responsável pelo serviço feito?',
			r: 'Não. Somos um intermediário: apresentamos o profissional e você combina tudo direto com ele. Antes de contratar, leia as avaliações e peça referências.'
		},
		{
			p: 'Como funcionam as avaliações?',
			r: 'Depois do serviço, o cliente dá uma nota de 1 a 5 estrelas e pode escrever um comentário. As avaliações ficam públicas no perfil do profissional.'
		},
		{
			p: 'Posso ser cliente e profissional na mesma conta?',
			r: 'Sim. Você pode contratar serviços e também oferecer os seus com a mesma conta.'
		},
		{
			p: 'Em quais cidades o Talentoo funciona?',
			r: 'Por enquanto em Parauapebas, Canaã dos Carajás, Curionópolis e Marabá, no sudeste do Pará.'
		}
	];
</script>

<svelte:head>
	<title>Como funciona | Talentoo</title>
	<meta
		name="description"
		content="Como contratar um profissional ou oferecer seus serviços pelo Talentoo, e respostas para as dúvidas mais comuns."
	/>
</svelte:head>

<PageHeader
	titulo="Como funciona"
	texto="O Talentoo aproxima quem precisa de um serviço de profissionais autônomos da região. O combinado é sempre entre vocês."
/>

<div class="container secao">
	<div class="jornadas">
		<section aria-labelledby="t-clientes">
			<h2 id="t-clientes">Para quem quer contratar</h2>
			<ol class="passos">
				<li>
					<h3>Busque pelo serviço</h3>
					<p>
						Escolha o tipo de serviço e a cidade. Use os filtros para ver quem atende hoje ou tem
						mais experiência.
					</p>
				</li>
				<li>
					<h3>Veja o perfil</h3>
					<p>
						Leia o que o profissional faz, os trabalhos anteriores e o que outros clientes disseram.
					</p>
				</li>
				<li>
					<h3>Peça um orçamento</h3>
					<p>
						Conte o que precisa pelo formulário do perfil. O profissional responde por e-mail ou
						telefone.
					</p>
				</li>
				<li>
					<h3>Avalie depois do serviço</h3>
					<p>Sua nota ajuda outras pessoas da cidade a escolher bem.</p>
				</li>
			</ol>
			<a class="botao botao-principal" href={resolve('/buscar')}>Encontrar um profissional</a>
		</section>

		<section aria-labelledby="t-profissionais">
			<h2 id="t-profissionais">Para quem oferece serviços</h2>
			<ol class="passos">
				<li>
					<h3>Crie seu perfil</h3>
					<p>Diga o que você faz, onde atende e há quanto tempo trabalha nisso.</p>
				</li>
				<li>
					<h3>Mostre seu trabalho</h3>
					<p>
						Liste seus serviços, cursos e trabalhos já feitos. Um perfil completo recebe mais
						pedidos.
					</p>
				</li>
				<li>
					<h3>Receba pedidos</h3>
					<p>
						Clientes pedem orçamento pelo seu perfil, e você também pode responder aos pedidos
						publicados.
					</p>
				</li>
				<li>
					<h3>Junte boas avaliações</h3>
					<p>Quanto melhores as notas, mais para cima você aparece nas buscas.</p>
				</li>
			</ol>
			<a class="botao botao-contorno" href={resolve('/cadastro?tipo=profissional')}>
				Criar perfil de profissional
			</a>
		</section>
	</div>
</div>

<section class="autonomia" aria-labelledby="t-autonomia">
	<div class="container">
		<h2 id="t-autonomia">Os profissionais são independentes</h2>
		<p>
			Quem está no Talentoo trabalha por conta própria: escolhe os serviços que aceita, o preço, o
			horário e a forma de trabalhar. O Talentoo é uma plataforma de intermediação e não tem vínculo
			de emprego com os profissionais (Art. 442-B da CLT, incluído pela Lei 13.467/2017).
		</p>
		<p><a href={resolve('/termos')}>Leia os Termos de uso</a></p>
	</div>
</section>

<section class="container secao" aria-labelledby="t-duvidas">
	<h2 id="t-duvidas">Dúvidas frequentes</h2>
	<div class="perguntas">
		{#each perguntas as q (q.p)}
			<details>
				<summary>{q.p}</summary>
				<p>{q.r}</p>
			</details>
		{/each}
	</div>
	<p class="mais">Não achou sua resposta? <a href={resolve('/contato')}>Fale com a gente</a>.</p>
</section>

<style>
	.jornadas {
		display: grid;
		gap: var(--esp-7);
	}

	@media (min-width: 60rem) {
		.jornadas {
			grid-template-columns: 1fr 1fr;
		}
	}

	.passos {
		list-style: none;
		counter-reset: passo;
		padding: 0;
		margin: var(--esp-5) 0;
	}

	.passos li {
		counter-increment: passo;
		position: relative;
		padding: 0 0 var(--esp-4) 3.5rem;
		border-left: 3px solid var(--azul-ceu);
		margin-left: 1.25rem;
	}

	.passos li:last-child {
		border-left-color: transparent;
	}

	.passos li::before {
		content: counter(passo);
		position: absolute;
		left: -1.4rem;
		top: -0.1rem;
		width: 2.5rem;
		height: 2.5rem;
		display: grid;
		place-items: center;
		background: var(--azul);
		color: var(--branco);
		font-family: var(--fonte-titulo);
		font-weight: 700;
		border-radius: 50%;
		border: 3px solid var(--papel);
	}

	.passos h3 {
		margin-bottom: var(--esp-1);
	}

	.passos p {
		color: var(--texto-2);
		margin: 0;
	}

	.autonomia {
		background: var(--ipe-claro);
		border-block: 4px solid var(--ipe);
		padding-block: var(--esp-6);
	}

	.perguntas {
		max-width: 48rem;
		border-top: 1px solid var(--borda-campo);
	}

	details {
		border-bottom: 1px solid var(--borda-campo);
	}

	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--esp-4);
		min-height: 3.5rem;
		padding-block: var(--esp-3);
		font-weight: 700;
		font-size: var(--t1);
		cursor: pointer;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary::after {
		content: '+';
		font-size: 1.75rem;
		line-height: 1;
		color: var(--azul);
	}

	details[open] summary::after {
		content: '−';
	}

	details p {
		padding-bottom: var(--esp-4);
		margin: 0;
	}

	.mais {
		margin-top: var(--esp-5);
	}
</style>
