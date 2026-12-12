<script>
	import { resolve, asset } from '$app/paths';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { sessao } from '#lib/auth.svelte.js';
	import Icon from './Icon.svelte';
	import SinoNotificacoes from './SinoNotificacoes.svelte';

	let menuAberto = $state(false);
	/** @type {HTMLButtonElement | undefined} */
	let botaoMenu = $state();

	const links = [
		{ href: resolve('/buscar'), rota: '/buscar', texto: 'Encontrar profissionais' },
		{ href: resolve('/como-funciona'), rota: '/como-funciona', texto: 'Como funciona' },
		{ href: resolve('/contato'), rota: '/contato', texto: 'Contato' }
	];

	/** @param {string} rota */
	const atual = (rota) => (page.route.id?.startsWith(rota) ? 'page' : undefined);

	afterNavigate(() => {
		menuAberto = false;
	});

	/** @param {KeyboardEvent} e */
	function aoTeclar(e) {
		if (e.key === 'Escape' && menuAberto) {
			menuAberto = false;
			botaoMenu?.focus();
		}
	}
</script>

<svelte:window onkeydown={aoTeclar} />

<header class="cabecalho">
	<div class="container barra">
		<a class="marca" href={resolve('/')}>
			<img
				src={asset('talentoo-logo.png')}
				alt="Talentoo, página inicial"
				width="160"
				height="26"
			/>
		</a>

		<button
			bind:this={botaoMenu}
			class="botao-menu"
			type="button"
			aria-expanded={menuAberto}
			aria-controls="menu-principal"
			onclick={() => (menuAberto = !menuAberto)}
		>
			<Icon name={menuAberto ? 'close' : 'menu'} size={22} />
			<span>Menu</span>
		</button>

		<nav id="menu-principal" class="menu" class:aberto={menuAberto} aria-label="Principal">
			<ul class="links">
				{#each links as link (link.rota)}
					<li><a href={link.href} aria-current={atual(link.rota)}>{link.texto}</a></li>
				{/each}
				{#if sessao.logado}
					<li>
						<a href={resolve('/pedidos')} aria-current={atual('/pedidos')}>Pedidos de clientes</a>
					</li>
					<li>
						<a href={resolve('/solicitacoes')} aria-current={atual('/solicitacoes')}>
							Solicitações
						</a>
					</li>
					<li>
						<a href={resolve('/cotacoes')} aria-current={atual('/cotacoes')}>Cotações</a>
					</li>
					<li>
						<a href={resolve('/perfil')} aria-current={atual('/perfil')}>Meu perfil</a>
					</li>
				{/if}
			</ul>

			<div class="acoes">
				{#if sessao.logado}
					<SinoNotificacoes />
					<form method="POST" action={resolve('/api/auth/logout')} class="sair">
						<button type="submit" class="botao botao-contorno">
							<Icon name="logout" size={18} /> Sair
						</button>
					</form>
				{:else}
					<a class="botao botao-contorno" href={resolve('/entrar')} aria-current={atual('/entrar')}>
						Entrar
					</a>
					<a
						class="botao botao-principal"
						href={resolve('/cadastro')}
						aria-current={atual('/cadastro')}
					>
						Criar conta
					</a>
				{/if}
			</div>
		</nav>
	</div>
</header>

<style>
	.cabecalho {
		background: var(--branco);
		border-bottom: 3px solid var(--azul);
		position: relative;
		z-index: 10;
	}

	.barra {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--esp-4);
		min-height: 4.5rem;
	}

	.marca {
		display: inline-flex;
		padding-block: var(--esp-2);
	}

	.marca img {
		width: 140px;
		height: auto;
	}

	.botao-menu {
		display: inline-flex;
		align-items: center;
		gap: var(--esp-2);
		min-height: var(--alvo-min);
		padding: 0 var(--esp-4);
		background: var(--branco);
		border: 2px solid var(--azul);
		border-radius: var(--raio-p);
		color: var(--azul);
		font-weight: 700;
		cursor: pointer;
	}

	.menu {
		display: none;
	}

	.menu.aberto {
		display: block;
		position: absolute;
		inset: 100% 0 auto;
		background: var(--branco);
		border-bottom: 3px solid var(--azul);
		padding: var(--esp-4);
		box-shadow: 0 12px 24px rgb(20 38 61 / 0.15);
	}

	.links {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.links a {
		display: flex;
		align-items: center;
		min-height: var(--alvo-min);
		padding-inline: var(--esp-3);
		color: var(--azul-noite);
		font-weight: 700;
		text-decoration: none;
		border-radius: var(--raio-p);
	}

	.links a:hover {
		background: var(--azul-nevoa);
	}

	.links a[aria-current='page'] {
		color: var(--azul);
		text-decoration: underline;
		text-decoration-thickness: 3px;
		text-underline-offset: 0.45em;
		text-decoration-color: var(--ipe);
	}

	.acoes {
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-3);
		margin-top: var(--esp-4);
	}

	.acoes > :global(*) {
		flex: 1 1 8rem;
	}

	.sair {
		display: flex;
	}

	.sair :global(button) {
		flex: 1;
	}

	@media (min-width: 60rem) {
		.botao-menu {
			display: none;
		}

		.menu,
		.menu.aberto {
			display: flex;
			align-items: center;
			gap: var(--esp-5);
			position: static;
			padding: 0;
			border: 0;
			box-shadow: none;
		}

		.links {
			display: flex;
			gap: var(--esp-1);
		}

		.acoes {
			margin: 0;
		}

		.acoes > :global(*) {
			flex: none;
		}
	}
</style>
