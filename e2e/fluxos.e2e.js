// Fluxos principais, usados como uma pessoa usaria: pelos rótulos e papéis
// que o leitor de tela também usa (getByRole, getByLabel).
import { expect, test } from '@playwright/test';

test.describe('busca', () => {
	test('a busca da página inicial leva aos resultados filtrados', async ({ page }) => {
		await page.goto('/');
		await page.getByLabel('O que você precisa?').fill('eletricista');
		await page.getByRole('button', { name: 'Buscar profissionais' }).click();
		await expect(page).toHaveURL(/\/buscar\/?\?q=eletricista/);
		await expect(page.getByRole('link', { name: 'Carlos Silva' })).toBeVisible();
	});

	test('busca ignora acentos', async ({ page }) => {
		await page.goto('/buscar/?q=fotografa');
		await expect(page.getByRole('link', { name: 'Camila Rodrigues' })).toBeVisible();
	});

	test('categoria vinda de link e filtros atualizam a contagem e o endereço', async ({
		page,
		isMobile
	}) => {
		await page.goto('/buscar/?categoria=manutencao');
		await page.waitForLoadState('networkidle');
		await expect(page.getByRole('link', { name: 'Carlos Silva' })).toBeVisible();
		if (isMobile) await page.getByRole('button', { name: 'Mostrar filtros' }).click();
		await page.getByLabel('Cidade', { exact: true }).selectOption('Curionópolis - PA');
		await expect(page.getByRole('link', { name: 'Carlos Silva' })).toBeHidden();
		await expect(page).toHaveURL(/cidade=Curi/);
		await page.getByRole('button', { name: 'Limpar busca e filtros' }).click();
		await expect(page.getByLabel('Cidade', { exact: true })).toHaveValue('');
		await expect(page.getByRole('heading', { name: /profissionais? encontrados?/ })).toBeVisible();
	});

	test('"mostrar mais" carrega o resto e leva o foco ao primeiro novo', async ({ page }) => {
		await page.goto('/buscar/');
		await expect(page.getByRole('listitem').filter({ has: page.getByRole('article') })).toHaveCount(
			8
		);
		await page.getByRole('button', { name: 'Mostrar mais profissionais' }).click();
		// O foco vai para o primeiro item que acabou de aparecer.
		await expect(page.locator('#resultados > li:nth-child(9) h2 a')).toBeFocused();
	});
});

test.describe('perfil', () => {
	test('mostra dados e permite pedir orçamento', async ({ page }) => {
		await page.goto('/entrar/');
		await page.getByLabel('E-mail ou nome de usuário').fill('demo');
		await page.getByLabel('Senha', { exact: true }).fill('talentoo123');
		await page.getByRole('button', { name: 'Entrar' }).click();
		await expect(page).toHaveURL('http://localhost:4173/');

		await page.goto('/profissional/9003/');
		await expect(page).toHaveTitle(/Roberto Mendes/);
		await expect(page.getByRole('heading', { level: 1, name: 'Roberto Mendes' })).toBeVisible();
		await expect(page.getByText('Curionópolis - PA').first()).toBeVisible();

		await page.getByRole('button', { name: 'Enviar pedido de orçamento' }).click();
		const resumo = page.getByRole('group', { name: /Corrija 4 itens/ });
		await expect(resumo).toBeFocused();
		await resumo.getByRole('link', { name: 'Digite seu e-mail' }).click();
		await expect(page.getByLabel('Seu e-mail')).toBeFocused();

		await page.getByLabel('Seu nome').fill('Maria Souza');
		await page.getByLabel('Seu e-mail').fill('maria@exemplo.com');
		await page.getByLabel('Serviço', { exact: true }).selectOption({ index: 1 });
		const valor = page.getByLabel('Valor estimado (opcional)');
		await valor.fill('abc250,00');
		await expect(valor).toHaveValue('250,00');
		await valor.fill('3.,.43,.,.,3');
		await expect(valor).toHaveValue('34,33');
		await valor.fill('.,.,.,.,');
		await expect(valor).toHaveValue('');
		await page.getByLabel('O que precisa ser feito').fill('Preciso de um site para minha loja.');
		await page.getByRole('button', { name: 'Enviar pedido de orçamento' }).click();
		await expect(page.getByRole('heading', { name: 'Pedido enviado' })).toBeFocused();
	});

	test('id inexistente mostra página de não encontrado', async ({ page }) => {
		await page.goto('/profissional/99/');
		await expect(page.getByRole('heading', { name: 'Não encontramos esta página' })).toBeVisible();
	});
});

test.describe('conta', () => {
	test('cadastro: telefone com máscara, campos de profissional e sucesso', async ({ page }) => {
		await page.goto('/cadastro/?tipo=profissional');
		await expect(page.getByLabel('Oferecer meus serviços como profissional')).toBeChecked();
		await expect(page.getByLabel('Tipo de serviço que você faz')).toBeVisible();

		await page.getByLabel('Nome completo').fill('Maria Souza');
		await page.getByLabel('E-mail').fill(`maria.${Date.now()}@exemplo.com`);
		await page.getByLabel('Telefone ou WhatsApp').pressSequentially('94999998888');
		await expect(page.getByLabel('Telefone ou WhatsApp')).toHaveValue('(94) 99999-8888');
		await page.getByLabel('Cidade', { exact: true }).selectOption('Parauapebas - PA');
		await page.getByLabel('Tipo de serviço que você faz').selectOption('beleza');
		await page.getByLabel('Há quanto tempo você trabalha nisso?').selectOption('3-5');
		await page.getByLabel('Crie uma senha').fill('MinhaSenha123');
		await page.getByLabel('Digite a senha de novo').fill('MinhaSenha123');
		await page.getByLabel(/Li e aceito/).check();
		await page.getByRole('button', { name: 'Criar conta' }).click();
		await expect(page.getByRole('heading', { level: 1, name: 'Conta criada' })).toBeVisible();
		expect(page.url()).not.toContain('MinhaSenha123');

		// A conta criada já está logada: dá para editar o perfil e trocar a senha.
		await page.goto('/perfil/');
		await expect(page.getByRole('heading', { level: 1, name: 'Meu perfil' })).toBeVisible();

		// Profissões específicas (máximo 4): pesquisa e adiciona
		await page.getByLabel('Pesquisar profissão').fill('pedreiro');
		await page.getByRole('button', { name: 'Adicionar Pedreiro' }).click();
		await expect(page.getByRole('button', { name: 'Remover Pedreiro' })).toBeVisible();

		await page.getByLabel('Nome', { exact: true }).fill('Maria Souza Editada');
		await page.getByRole('button', { name: 'Salvar alterações' }).click();
		await expect(page.getByText('Alterações salvas.')).toBeVisible();

		await page.getByLabel('Senha atual').fill('MinhaSenha123');
		await page.getByLabel('Nova senha', { exact: true }).fill('NovaSenha456');
		await page.getByLabel('Digite a nova senha de novo').fill('NovaSenha456');
		await page.getByRole('button', { name: 'Alterar senha' }).click();
		await expect(page.getByText('Senha alterada.')).toBeVisible();
	});

	test('botão "Mostrar senha" informa o estado', async ({ page }) => {
		await page.goto('/entrar/');
		const senha = page.getByLabel('Senha', { exact: true });
		await senha.fill('segredo1');
		const botao = page.getByRole('button', { name: 'Mostrar senha' });
		await expect(botao).toHaveAttribute('aria-pressed', 'false');
		await botao.click();
		await expect(senha).toHaveAttribute('type', 'text');
		await expect(page.getByRole('button', { name: 'Ocultar senha' })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
	});

	test('pedidos exige login, volta depois de entrar e some ao sair', async ({ page, isMobile }) => {
		await page.goto('/pedidos/');
		await expect(page).toHaveURL(/\/entrar\/?\?proximo=/);
		await expect(page.getByText('Entre na sua conta para ver essa página.')).toBeVisible();

		await page.getByLabel('E-mail ou nome de usuário').fill('demo');
		await page.getByLabel('Senha', { exact: true }).fill('errada12');
		await page.getByRole('button', { name: 'Entrar' }).click();
		await expect(page.getByText('E-mail, usuário ou senha não conferem.')).toBeVisible();

		await page.getByLabel('Senha', { exact: true }).fill('talentoo123');
		await page.getByRole('button', { name: 'Entrar' }).click();
		await expect(page).toHaveURL(/\/pedidos\/?$/);
		await expect(
			page.getByRole('heading', { level: 1, name: 'Pedidos de clientes' })
		).toBeVisible();

		// Publicar um pedido pela janela
		await page.getByRole('button', { name: 'Publicar um pedido' }).click();
		const janela = page.getByRole('dialog', { name: 'Publicar um pedido' });
		await janela.getByLabel('Título do pedido').fill('Consertar portão');
		await janela.getByLabel('Tipo de serviço').selectOption('manutencao');
		await janela.getByLabel('O que precisa ser feito').fill('O portão eletrônico parou.');
		await janela.getByLabel('Quanto pretende gastar').selectOption('100-500');
		await janela.getByLabel('Para quando').selectOption('high');
		await janela.getByLabel('Bairro e cidade').fill('Cidade Nova, Parauapebas');
		await janela.getByRole('button', { name: 'Publicar pedido' }).click();
		await expect(janela).toBeHidden();
		await expect(page.getByRole('heading', { name: 'Consertar portão' })).toBeFocused();

		// Sair
		if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
		await page.getByRole('button', { name: 'Sair' }).click();
		await page.goto('/pedidos/');
		await expect(page).toHaveURL(/\/entrar\//);
	});

	test('?proximo= para outro site é ignorado', async ({ page }) => {
		await page.goto('/entrar/?proximo=https://exemplo-malicioso.com');
		await page.getByLabel('E-mail ou nome de usuário').fill('demo');
		await page.getByLabel('Senha', { exact: true }).fill('talentoo123');
		await page.getByRole('button', { name: 'Entrar' }).click();
		await expect(page).toHaveURL('http://localhost:4173/');
	});
});

test.describe('teclado', () => {
	test('primeiro Tab mostra "Pular para o conteúdo"', async ({ page }) => {
		await page.goto('/como-funciona/');
		await page.keyboard.press('Tab');
		const pular = page.getByRole('link', { name: 'Pular para o conteúdo' });
		await expect(pular).toBeFocused();
		await expect(pular).toBeInViewport();
	});

	test('menu do celular abre, informa o estado e fecha com Esc', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 800 });
		await page.goto('/');
		const menu = page.getByRole('button', { name: 'Menu' });
		await expect(menu).toHaveAttribute('aria-expanded', 'false');
		await menu.click();
		await expect(menu).toHaveAttribute('aria-expanded', 'true');
		await expect(
			page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Contato' })
		).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(menu).toHaveAttribute('aria-expanded', 'false');
		await expect(menu).toBeFocused();
	});

	test('perguntas frequentes abrem pelo teclado', async ({ page }) => {
		await page.goto('/como-funciona/');
		const pergunta = page.getByText('Quanto custa usar o Talentoo?');
		await pergunta.focus();
		await page.keyboard.press('Enter');
		await expect(page.getByText(/Criar conta, buscar profissionais/)).toBeVisible();
	});
});
