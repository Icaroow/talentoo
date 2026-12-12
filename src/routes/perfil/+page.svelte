<script>
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { sessao } from '#lib/auth.svelte.js';
	import Notice from '#lib/components/Notice.svelte';
	import TextField from '#lib/components/forms/TextField.svelte';
	import SelectField from '#lib/components/forms/SelectField.svelte';
	import PasswordField from '#lib/components/forms/PasswordField.svelte';
	import ErrorSummary from '#lib/components/forms/ErrorSummary.svelte';
	import { categorias, cidades, experiencias, disponibilidades } from '#lib/data/catalogo.js';
	import { mascararTelefone } from '#lib/busca.js';
	import * as v from '#lib/validacao.js';

	/**
	 * @typedef {Object} Perfil
	 * @property {{ id: string, nome: string, email: string, avatar_url: string | null, telefone: string | null, cidade: string | null, tipo: 'cliente'|'profissional', tipo_escolhido: boolean, email_verificado: boolean }} usuario
	 * @property {boolean} tem_senha
	 * @property {boolean} google
	 * @property {{ slug: string, sobre: string | null, categoria_slug: string, experiencia: string | null, disponibilidade: string | null, cidade_slug: string, cidade: string, servicos: string[], profissoes: { slug: string, nome: string }[] } | null} profissional
	 * @property {{ slug: string, nome: string, categoria_slug: string | null }[]} profissoes
	 */

	/** @type {Perfil | null} */
	let perfil = $state(/** @type {Perfil | null} */ (null));
	let carregando = $state(true);
	let erroCarga = $state('');

	let f = $state({ nome: '', telefone: '', cidade: '' });
	let p = $state({
		sobre: '',
		servicosTexto: '',
		categoria: '',
		cidade: '',
		experiencia: '',
		disponibilidade: ''
	});
	let s = $state({ atual: '', nova: '', confirmar: '' });

	/** Profissões específicas escolhidas (até 4). */
	let profissoesEscolhidas = $state(/** @type {{ slug: string, nome: string }[]} */ ([]));
	/** Lista completa vinda do servidor. */
	let catalogoProfissoes = $state(
		/** @type {{ slug: string, nome: string, categoria_slug: string | null }[]} */ ([])
	);
	let buscaProfissao = $state('');

	const normalizar = (/** @type {string} */ texto) =>
		texto
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.toLowerCase();

	const sugestoes = $derived(
		catalogoProfissoes
			.filter(
				(item) =>
					!profissoesEscolhidas.some((e) => e.slug === item.slug) &&
					normalizar(item.nome).includes(normalizar(buscaProfissao))
			)
			.slice(0, 8)
	);

	/** @param {{ slug: string, nome: string }} profissao */
	function adicionarProfissao(profissao) {
		if (profissoesEscolhidas.length >= 4) return;
		if (profissoesEscolhidas.some((e) => e.slug === profissao.slug)) return;
		profissoesEscolhidas = [...profissoesEscolhidas, profissao];
		buscaProfissao = '';
	}

	/** @param {string} slug */
	function removerProfissao(slug) {
		profissoesEscolhidas = profissoesEscolhidas.filter((e) => e.slug !== slug);
	}

	/** @type {Record<string, string>} */
	let errosPerfil = $state({});
	/** @type {Record<string, string>} */
	let errosSenha = $state({});

	let salvandoPerfil = $state(false);
	let salvandoSenha = $state(false);
	let avisoPerfil = $state('');
	let avisoSenha = $state('');
	let falhaPerfil = $state('');
	let falhaSenha = $state('');

	const profissional = $derived(perfil?.usuario.tipo === 'profissional');
	const temSenha = $derived(perfil?.tem_senha ?? false);

	$effect(() => {
		if (sessao.pronta && !sessao.logado) {
			goto(resolve(`/entrar?proximo=${encodeURIComponent('/perfil/')}`), { replaceState: true });
		}
	});

	$effect(() => {
		if (sessao.pronta && sessao.logado && !perfil && carregando) carregar();
	});

	async function carregar() {
		try {
			const resposta = await fetch('/api/perfil', { headers: { accept: 'application/json' } });
			const dados = await resposta.json();
			if (!resposta.ok) throw new Error(dados.erro ?? 'Não foi possível carregar o perfil.');

			perfil = dados;
			f = {
				nome: dados.usuario.nome ?? '',
				telefone: dados.usuario.telefone ?? '',
				cidade: dados.usuario.cidade ?? ''
			};
			p = {
				sobre: dados.profissional?.sobre ?? '',
				servicosTexto: (dados.profissional?.servicos ?? []).join('\n'),
				categoria: dados.profissional?.categoria_slug ?? '',
				cidade: dados.profissional?.cidade ?? '',
				experiencia: dados.profissional?.experiencia ?? '',
				disponibilidade: dados.profissional?.disponibilidade ?? ''
			};
			catalogoProfissoes = dados.profissoes ?? [];
			profissoesEscolhidas = dados.profissional?.profissoes ?? [];
			erroCarga = '';
		} catch (err) {
			erroCarga = err instanceof Error ? err.message : 'Não foi possível carregar o perfil.';
		} finally {
			carregando = false;
		}
	}

	function validarPerfil() {
		errosPerfil = {
			nome: v.nome(f.nome),
			telefone: v.telefone(f.telefone, { opcional: true }),
			categoria: profissional ? v.obrigatorio(p.categoria, 'Escolha o tipo de serviço') : '',
			cidade: profissional ? v.obrigatorio(p.cidade, 'Escolha a cidade de atendimento') : '',
			sobre: p.sobre.length > 600 ? 'A biografia pode ter no máximo 600 caracteres' : ''
		};
		return v.listaDeErros(errosPerfil).length === 0;
	}

	/** @param {SubmitEvent} e */
	async function salvarPerfil(e) {
		e.preventDefault();
		avisoPerfil = '';
		falhaPerfil = '';
		if (!validarPerfil()) return;

		salvandoPerfil = true;
		try {
			const resposta = await fetch('/api/perfil', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					nome: f.nome,
					telefone: f.telefone,
					cidade: f.cidade,
					sobre: p.sobre,
					servicos: p.servicosTexto
						.split('\n')
						.map((linha) => linha.trim())
						.filter(Boolean),
					categoria: p.categoria,
					cidade_atendimento: p.cidade,
					experiencia: p.experiencia,
					disponibilidade: p.disponibilidade,
					profissoes: profissoesEscolhidas.map((item) => item.slug)
				})
			});
			const dados = await resposta.json().catch(() => ({}));
			if (!resposta.ok) throw new Error(dados.erro ?? 'Não foi possível salvar.');

			perfil = dados;
			sessao.atualizarUsuario({ ...sessao.usuario, ...dados.usuario });
			avisoPerfil = 'Alterações salvas.';
		} catch (err) {
			falhaPerfil = err instanceof Error ? err.message : 'Não foi possível salvar.';
		} finally {
			salvandoPerfil = false;
		}
	}

	function validarSenha() {
		errosSenha = {
			atual: temSenha && !s.atual ? 'Digite sua senha atual' : '',
			nova: v.senhaNova(s.nova),
			confirmar: !s.confirmar
				? 'Digite a senha de novo'
				: s.confirmar !== s.nova
					? 'As duas senhas estão diferentes'
					: ''
		};
		return v.listaDeErros(errosSenha).length === 0;
	}

	/** @param {SubmitEvent} e */
	async function salvarSenha(e) {
		e.preventDefault();
		avisoSenha = '';
		falhaSenha = '';
		if (!validarSenha()) return;

		salvandoSenha = true;
		try {
			const resposta = await fetch('/api/perfil/senha', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify(s)
			});
			const dados = await resposta.json().catch(() => ({}));
			if (!resposta.ok) throw new Error(dados.erro ?? 'Não foi possível salvar a senha.');

			s = { atual: '', nova: '', confirmar: '' };
			if (perfil) perfil.tem_senha = true;
			avisoSenha = dados.criada
				? 'Senha criada. Agora você também pode entrar com e-mail e senha.'
				: 'Senha alterada.';
		} catch (err) {
			falhaSenha = err instanceof Error ? err.message : 'Não foi possível salvar a senha.';
		} finally {
			salvandoSenha = false;
		}
	}
</script>

<svelte:head>
	<title>Meu perfil | Talentoo</title>
</svelte:head>

{#if !sessao.pronta || !sessao.logado || carregando}
	<div class="container secao"><p role="status">Verificando sua conta…</p></div>
{:else if erroCarga}
	<div class="container secao">
		<Notice tipo="erro" titulo={erroCarga}><p>Tente recarregar a página.</p></Notice>
	</div>
{:else if perfil}
	<div class="container perfil">
		<header class="topo">
			<div>
				<h1>Meu perfil</h1>
				<p class="texto-2">
					{perfil.usuario.email}
					· {perfil.usuario.tipo === 'profissional' ? 'Profissional' : 'Cliente'}
					{#if perfil.google}· conectado ao Google{/if}
				</p>
			</div>
		</header>

		<section class="cartao" aria-labelledby="titulo-dados">
			<h2 id="titulo-dados">Dados da conta</h2>
			<ErrorSummary erros={v.listaDeErros(errosPerfil)} />

			<div role="status">
				{#if avisoPerfil}
					<Notice tipo="ok" titulo={avisoPerfil}><p>Seu perfil foi atualizado.</p></Notice>
				{:else if falhaPerfil}
					<Notice tipo="erro" titulo={falhaPerfil}><p>Confira os dados e tente de novo.</p></Notice>
				{/if}
			</div>

			<form novalidate onsubmit={salvarPerfil}>
				<TextField
					id="nome"
					label="Nome"
					autocomplete="name"
					bind:value={f.nome}
					error={errosPerfil.nome}
				/>
				<TextField
					id="telefone"
					label="Telefone ou WhatsApp"
					type="tel"
					inputmode="tel"
					autocomplete="tel"
					optional
					hint="Com DDD, por exemplo (94) 99999-8888"
					bind:value={f.telefone}
					oninput={(e) => (f.telefone = mascararTelefone(e.currentTarget.value))}
					error={errosPerfil.telefone}
				/>
				<SelectField
					id="cidade-conta"
					label="Sua cidade"
					placeholder="Escolha sua cidade"
					optional
					options={cidades.map((c) => ({ value: c, label: c }))}
					bind:value={f.cidade}
				/>

				{#if profissional}
					<h2 id="titulo-profissional" class="subtitulo">Perfil profissional</h2>
					<div class="bloco-profissional">
						<TextField
							id="sobre"
							label="Biografia"
							multiline
							rows={5}
							maxlength={600}
							hint="Conte o que você faz, sua experiência e como atende. Aparece no seu perfil público. Até 600 caracteres."
							bind:value={p.sobre}
							error={errosPerfil.sobre}
						/>
						<TextField
							id="servicos"
							label="Serviços oferecidos"
							multiline
							rows={4}
							hint="Um serviço por linha (até 10). Ex.: Instalação de chuveiro, Troca de tomada."
							bind:value={p.servicosTexto}
						/>
						<SelectField
							id="categoria"
							label="Tipo de serviço"
							placeholder="Escolha o tipo de serviço"
							options={categorias.map((c) => ({ value: c.slug, label: c.nome }))}
							bind:value={p.categoria}
							error={errosPerfil.categoria}
						/>
						<SelectField
							id="cidade-atendimento"
							label="Cidade de atendimento"
							placeholder="Escolha a cidade"
							options={cidades.map((c) => ({ value: c, label: c }))}
							bind:value={p.cidade}
							error={errosPerfil.cidade}
						/>
						<SelectField
							id="experiencia"
							label="Há quanto tempo você trabalha nisso?"
							placeholder="Escolha uma opção"
							optional
							options={Object.entries(experiencias).map(([value, label]) => ({ value, label }))}
							bind:value={p.experiencia}
						/>
						<SelectField
							id="disponibilidade"
							label="Disponibilidade"
							placeholder="Escolha uma opção"
							optional
							options={Object.entries(disponibilidades).map(([value, label]) => ({ value, label }))}
							bind:value={p.disponibilidade}
						/>

						<fieldset class="profissoes">
							<legend>Profissões (até 4)</legend>
							<p class="texto-2" id="profissoes-dica">
								Pesquise e clique para adicionar. Ex.: pedreiro, pintor, consultor financeiro.
							</p>

							<div class="escolhidas" aria-live="polite">
								{#if profissoesEscolhidas.length}
									<ul>
										{#each profissoesEscolhidas as item (item.slug)}
											<li>
												<span>{item.nome}</span>
												<button
													type="button"
													class="remover"
													onclick={() => removerProfissao(item.slug)}
													aria-label="Remover {item.nome}"
												>
													×
												</button>
											</li>
										{/each}
									</ul>
								{:else}
									<p class="texto-2">Nenhuma profissão escolhida.</p>
								{/if}
							</div>

							<TextField
								id="busca-profissao"
								label="Pesquisar profissão"
								optional
								hint="Digite para filtrar a lista"
								bind:value={buscaProfissao}
							/>

							{#if buscaProfissao}
								{#if sugestoes.length}
									<ul class="sugestoes">
										{#each sugestoes as item (item.slug)}
											<li>
												<button
													type="button"
													class="botao botao-contorno"
													onclick={() => adicionarProfissao(item)}
													disabled={profissoesEscolhidas.length >= 4}
												>
													Adicionar {item.nome}
												</button>
											</li>
										{/each}
									</ul>
								{:else}
									<p class="texto-2">Nenhuma profissão encontrada.</p>
								{/if}
							{/if}

							{#if profissoesEscolhidas.length >= 4}
								<p class="texto-2">Limite de 4 atingido. Remova uma para trocar.</p>
							{/if}
						</fieldset>
					</div>
				{/if}

				<button class="botao botao-principal" type="submit" disabled={salvandoPerfil}>
					{salvandoPerfil ? 'Salvando…' : 'Salvar alterações'}
				</button>
			</form>
		</section>

		<section class="cartao" aria-labelledby="titulo-senha">
			<h2 id="titulo-senha">{temSenha ? 'Alterar senha' : 'Criar senha'}</h2>
			{#if !temSenha}
				<Notice tipo="info">
					<p>
						Sua conta entra pelo Google. Se quiser, crie uma senha para também entrar com e-mail e
						senha.
					</p>
				</Notice>
			{:else}
				<p class="recuperar">
					Esqueceu a senha atual?
					<a href={resolve('/recuperar-senha')}>Recuperar por e-mail</a>.
					<span class="texto-2">Isso encerra todas as sessões, inclusive esta.</span>
				</p>
			{/if}

			<ErrorSummary erros={v.listaDeErros(errosSenha)} />

			<div role="status">
				{#if avisoSenha}
					<Notice tipo="ok" titulo={avisoSenha}><p>Tudo certo.</p></Notice>
				{:else if falhaSenha}
					<Notice tipo="erro" titulo={falhaSenha}><p>Tente de novo.</p></Notice>
				{/if}
			</div>

			<form novalidate onsubmit={salvarSenha}>
				{#if temSenha}
					<PasswordField
						id="senha-atual"
						label="Senha atual"
						autocomplete="current-password"
						bind:value={s.atual}
						error={errosSenha.atual}
					/>
				{/if}
				<PasswordField
					id="senha-nova"
					label="Nova senha"
					hint="Pelo menos 8 caracteres, com letras e números."
					autocomplete="new-password"
					bind:value={s.nova}
					error={errosSenha.nova}
				/>
				<PasswordField
					id="senha-confirmar"
					label="Digite a nova senha de novo"
					autocomplete="new-password"
					bind:value={s.confirmar}
					error={errosSenha.confirmar}
				/>
				<button class="botao botao-principal" type="submit" disabled={salvandoSenha}>
					{salvandoSenha ? 'Salvando…' : temSenha ? 'Alterar senha' : 'Criar senha'}
				</button>
			</form>
		</section>
	</div>
{/if}

<style>
	.perfil {
		padding-block: var(--esp-6) var(--esp-8);
		max-width: 46rem;
	}

	.topo {
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-4);
		align-items: flex-end;
		justify-content: space-between;
		margin-bottom: var(--esp-5);
	}

	.topo p {
		margin: var(--esp-1) 0 0;
	}

	.cartao {
		background: var(--branco);
		border: 1px solid var(--borda);
		border-top: 6px solid var(--azul);
		border-radius: var(--raio-m);
		padding: var(--esp-5);
		margin-bottom: var(--esp-5);
	}

	.subtitulo {
		font-size: var(--t2);
		margin-top: var(--esp-6);
	}

	.bloco-profissional {
		border-left: 4px solid var(--ipe);
		background: var(--ipe-claro);
		padding: var(--esp-4) var(--esp-4) var(--esp-1);
		margin-bottom: var(--esp-5);
		border-radius: 0 var(--raio-p) var(--raio-p) 0;
	}

	.recuperar {
		margin: 0 0 var(--esp-4);
	}

	.profissoes {
		border: 0;
		padding: 0;
		margin: 0 0 var(--esp-5);
	}

	.profissoes legend {
		font-weight: 700;
		padding: 0;
		margin-bottom: var(--esp-1);
	}

	.escolhidas ul,
	.sugestoes {
		list-style: none;
		padding: 0;
		margin: 0 0 var(--esp-3);
		display: flex;
		flex-wrap: wrap;
		gap: var(--esp-2);
	}

	.escolhidas li {
		display: inline-flex;
		align-items: center;
		gap: var(--esp-2);
		background: var(--branco);
		border: 1px solid var(--azul);
		border-radius: 999px;
		padding: var(--esp-1) var(--esp-2) var(--esp-1) var(--esp-3);
		font-size: 0.95rem;
	}

	.remover {
		border: 0;
		background: transparent;
		cursor: pointer;
		font-size: 1.2rem;
		line-height: 1;
		padding: var(--esp-1);
		border-radius: 50%;
		color: var(--azul-noite);
	}

	.remover:hover {
		background: var(--borda);
	}

	.sugestoes .botao {
		margin: 0;
	}
</style>
