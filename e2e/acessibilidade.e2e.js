// Auditoria automática de acessibilidade (axe-core, regras WCAG 2.2 nível A e AA)
// em todas as páginas, no computador e no celular.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const paginas = [
	['Início', '/'],
	['Buscar', '/buscar/'],
	['Buscar com filtro', '/buscar/?categoria=manutencao'],
	['Busca sem resultado', '/buscar/?q=astronauta'],
	['Perfil', '/profissional/9003/'],
	['Entrar', '/entrar/'],
	['Cadastro', '/cadastro/'],
	['Cadastro profissional', '/cadastro/?tipo=profissional'],
	['Completar perfil', '/completar-perfil/'],
	['Recuperar senha', '/recuperar-senha/'],
	['Como funciona', '/como-funciona/'],
	['Contato', '/contato/'],
	['Termos', '/termos/'],
	['Privacidade', '/privacidade/'],
	['Página inexistente', '/nao-existe/']
];

/** @param {import('@playwright/test').Page} page */
async function auditar(page) {
	const resultado = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
		.analyze();
	const problemas = resultado.violations.map(
		(v) =>
			`${v.id} (${v.impact}): ${v.help} -> ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`
	);
	expect(problemas, problemas.join('\n')).toEqual([]);
}

for (const [nome, url] of paginas) {
	test(`${nome} passa na auditoria de acessibilidade`, async ({ page }) => {
		await page.goto(url);
		await page.waitForLoadState('networkidle');
		await auditar(page);
	});
}

test('Pedidos (logado) passa na auditoria, com a janela aberta também', async ({ page }) => {
	await page.goto('/entrar/');
	await page.getByLabel('E-mail ou nome de usuário').fill('demo');
	await page.getByLabel('Senha', { exact: true }).fill('talentoo123');
	await page.getByRole('button', { name: 'Entrar' }).click();
	await expect(page).toHaveURL('http://localhost:4173/');
	await page.goto('/pedidos/');
	await expect(page.getByRole('heading', { level: 1, name: 'Pedidos de clientes' })).toBeVisible();
	await auditar(page);
	await page.getByRole('button', { name: 'Publicar um pedido' }).click();
	await expect(page.getByRole('dialog', { name: 'Publicar um pedido' })).toBeVisible();
	await auditar(page);
});

test('Perfil (logado) passa na auditoria', async ({ page }) => {
	await page.goto('/entrar/');
	await page.getByLabel('E-mail ou nome de usuário').fill('demo');
	await page.getByLabel('Senha', { exact: true }).fill('talentoo123');
	await page.getByRole('button', { name: 'Entrar' }).click();
	await expect(page).toHaveURL('http://localhost:4173/');
	await page.goto('/perfil/');
	await expect(page.getByRole('heading', { level: 1, name: 'Meu perfil' })).toBeVisible();
	await auditar(page);
});

test('Solicitações, cotações e notificações (logado) passam na auditoria', async ({ page }) => {
	await page.goto('/entrar/');
	await page.getByLabel('E-mail ou nome de usuário').fill('demo');
	await page.getByLabel('Senha', { exact: true }).fill('talentoo123');
	await page.getByRole('button', { name: 'Entrar' }).click();
	await expect(page).toHaveURL('http://localhost:4173/');

	for (const url of ['/solicitacoes/', '/cotacoes/', '/notificacoes/']) {
		await page.goto(url);
		await page.waitForLoadState('networkidle');
		await auditar(page);
	}
});

test('formulário com erros continua acessível', async ({ page }) => {
	await page.goto('/cadastro/');
	await page.getByRole('button', { name: 'Criar conta' }).click();
	await expect(page.getByRole('group', { name: /Corrija \d+ itens/ })).toBeFocused();
	await auditar(page);
});

test('nenhuma página rola para o lado no celular', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 640 });
	for (const [nome, url] of paginas) {
		await page.goto(url);
		const sobra = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(sobra, `${nome} tem ${sobra}px de rolagem horizontal em 320px`).toBeLessThanOrEqual(0);
	}
});
