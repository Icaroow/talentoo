import { defineConfig, devices } from '@playwright/test';

// Testes de ponta a ponta: rodam no site já compilado (npm run build && npm run preview).
// CHROMIUM_PATH permite usar um Chrome já instalado em vez do baixado pelo Playwright.
const launchOptions = process.env.CHROMIUM_PATH
	? { executablePath: process.env.CHROMIUM_PATH }
	: {};

export default defineConfig({
	globalSetup: './e2e/global-setup.js',
	globalTeardown: './e2e/global-teardown.js',
	webServer: { command: 'npm run build && npm run preview', port: 4173, reuseExistingServer: true },
	testDir: 'e2e',
	testMatch: '**/*.e2e.{ts,js}',
	reporter: [['list']],
	use: { baseURL: 'http://localhost:4173', locale: 'pt-BR', launchOptions },
	projects: [
		{ name: 'computador', use: { ...devices['Desktop Chrome'], launchOptions } },
		{ name: 'celular', use: { ...devices['Pixel 7'], launchOptions } }
	]
});
