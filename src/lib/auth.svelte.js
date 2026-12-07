// Sessão do usuário (MODO DEMONSTRAÇÃO, sem backend).
//
// Toda a lógica de login mora aqui. Quando houver API, troque apenas o corpo
// de `entrar()` por um fetch para POST /api/auth/login — as páginas não mudam.
// Nunca coloque senhas reais no front-end.

import { browser } from '$app/env';

const CHAVE = 'talentoo.sessao';

/** Conta pública de demonstração (documentada no README). */
export const CONTA_DEMO = { usuario: 'demo', email: 'demo@talentoo.com', senha: 'talentoo123' };

/** @typedef {{ nome: string, email: string }} Usuario */

function lerSessao() {
	if (!browser) return null;
	try {
		const bruto = sessionStorage.getItem(CHAVE) ?? localStorage.getItem(CHAVE);
		return bruto ? /** @type {Usuario} */ (JSON.parse(bruto).usuario) : null;
	} catch {
		return null;
	}
}

class Sessao {
	/** @type {Usuario | null} */
	usuario = $state(null);
	/** Fica true depois de ler o navegador; evita "piscar" a tela de login. */
	pronta = $state(false);

	carregar() {
		this.usuario = lerSessao();
		this.pronta = true;
	}

	get logado() {
		return this.usuario !== null;
	}

	/**
	 * @param {string} identificador e-mail ou nome de usuário
	 * @param {string} senha
	 * @param {boolean} lembrar manter conectado depois de fechar o navegador
	 * @returns {Promise<Usuario>}
	 */
	async entrar(identificador, senha, lembrar) {
		await new Promise((r) => setTimeout(r, 400)); // simula a rede
		const id = identificador.trim().toLowerCase();
		const confere =
			(id === CONTA_DEMO.usuario || id === CONTA_DEMO.email) && senha === CONTA_DEMO.senha;
		if (!confere) throw new Error('E-mail, usuário ou senha não conferem.');

		const usuario = { nome: 'Pessoa Demo', email: CONTA_DEMO.email };
		this.sair();
		try {
			(lembrar ? localStorage : sessionStorage).setItem(CHAVE, JSON.stringify({ usuario }));
		} catch {
			// Navegador bloqueou o armazenamento (modo privado): segue sem lembrar.
		}
		this.usuario = usuario;
		return usuario;
	}

	sair() {
		try {
			localStorage.removeItem(CHAVE);
			sessionStorage.removeItem(CHAVE);
		} catch {
			/* ignora */
		}
		this.usuario = null;
	}
}

export const sessao = new Sessao();

/**
 * Para onde ir depois do login. Só aceita caminhos internos (evita redirecionar
 * para outro site via ?proximo=https://...).
 * @param {{ searchParams: { get(nome: string): string | null } }} url
 */
export function destinoAposLogin(url) {
	const proximo = url.searchParams.get('proximo') ?? '';
	return /^\/[a-z0-9\-/]*(\?[^#]*)?$/i.test(proximo) && !proximo.startsWith('//') ? proximo : '/';
}
