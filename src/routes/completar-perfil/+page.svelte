<script>
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import AuthCard from '#lib/components/AuthCard.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import SelectField from '#lib/components/forms/SelectField.svelte';
	import ChoiceGroup from '#lib/components/forms/ChoiceGroup.svelte';
	import ErrorSummary from '#lib/components/forms/ErrorSummary.svelte';
	import { categorias, cidades, experiencias } from '#lib/data/catalogo.js';
	import { sessao } from '#lib/auth.svelte.js';
	import * as v from '#lib/validacao.js';

	let f = $state({
		tipo: /** @type {'cliente' | 'profissional'} */ ('cliente'),
		categoria: '',
		cidade: '',
		experiencia: ''
	});
	/** @type {Record<string, string>} */
	let erros = $state({});
	let salvando = $state(false);
	let falha = $state('');

	const profissional = $derived(f.tipo === 'profissional');

	$effect(() => {
		if (!sessao.pronta) return;
		if (sessao.logado && sessao.usuario?.tipo_escolhido) {
			goto(resolve('/'));
		}
	});

	function validar() {
		erros = {
			categoria: profissional ? v.obrigatorio(f.categoria, 'Escolha o tipo de serviço') : '',
			cidade: profissional ? v.obrigatorio(f.cidade, 'Escolha sua cidade') : '',
			experiencia: profissional
				? v.obrigatorio(f.experiencia, 'Diga há quanto tempo você trabalha nisso')
				: ''
		};
		return v.listaDeErros(erros).length === 0;
	}

	/** @param {SubmitEvent} e */
	async function enviar(e) {
		e.preventDefault();
		falha = '';
		if (!validar()) return;

		salvando = true;
		try {
			await sessao.escolherTipo({
				tipo: f.tipo,
				categoria: profissional ? f.categoria : '',
				cidade: profissional ? f.cidade : '',
				experiencia: profissional ? f.experiencia : ''
			});
			await goto(resolve('/'));
		} catch (err) {
			falha = err instanceof Error ? err.message : 'Não foi possível salvar. Tente de novo.';
		} finally {
			salvando = false;
		}
	}
</script>

<svelte:head>
	<title>Como você quer usar | Talentoo</title>
</svelte:head>

<AuthCard
	titulo="Como você quer usar o Talentoo?"
	subtitulo="Dá para mudar depois, mas isso ajuda a mostrar o que importa para você."
>
	{#if sessao.logado}
		<Notice tipo="info" titulo="Sua conta está pronta">
			<p>
				Você entrou como {sessao.usuario?.email}. Só falta dizer se quer contratar serviços ou
				oferecê-los.
			</p>
		</Notice>
	{:else}
		<Notice tipo="info" titulo="Entre na sua conta">
			<p>
				<a href={resolve('/entrar')}>Entrar</a> ou <a href={resolve('/cadastro')}>criar conta</a> para
				continuar.
			</p>
		</Notice>
	{/if}

	<ErrorSummary erros={v.listaDeErros(erros)} />

	<div role="status">
		{#if falha}
			<Notice tipo="erro" titulo={falha}><p>Confira os dados e tente de novo.</p></Notice>
		{/if}
	</div>

	<form novalidate onsubmit={enviar}>
		<ChoiceGroup
			legend="O que você quer fazer no Talentoo?"
			name="tipo"
			type="radio"
			bind:value={f.tipo}
			options={[
				{ value: 'cliente', label: 'Contratar serviços' },
				{ value: 'profissional', label: 'Oferecer meus serviços como profissional' }
			]}
		/>

		{#if profissional}
			<div class="bloco-profissional">
				<h2>Sobre o seu trabalho</h2>
				<SelectField
					id="categoria"
					label="Tipo de serviço que você faz"
					placeholder="Escolha o tipo de serviço"
					options={categorias.map((c) => ({ value: c.slug, label: c.nome }))}
					bind:value={f.categoria}
					error={erros.categoria}
				/>
				<SelectField
					id="cidade"
					label="Cidade"
					placeholder="Escolha sua cidade"
					options={cidades.map((c) => ({ value: c, label: c }))}
					bind:value={f.cidade}
					error={erros.cidade}
				/>
				<SelectField
					id="experiencia"
					label="Há quanto tempo você trabalha nisso?"
					placeholder="Escolha uma opção"
					options={Object.entries(experiencias).map(([value, label]) => ({ value, label }))}
					bind:value={f.experiencia}
					error={erros.experiencia}
				/>
			</div>
		{/if}

		<button class="botao botao-principal botao-largo" type="submit" disabled={salvando}>
			{salvando ? 'Salvando…' : 'Continuar'}
		</button>
	</form>
</AuthCard>

<style>
	.bloco-profissional {
		border-left: 4px solid var(--ipe);
		background: var(--ipe-claro);
		padding: var(--esp-4) var(--esp-4) var(--esp-1);
		margin-bottom: var(--esp-5);
		border-radius: 0 var(--raio-p) var(--raio-p) 0;
	}

	.bloco-profissional h2 {
		font-size: var(--t1);
	}
</style>
