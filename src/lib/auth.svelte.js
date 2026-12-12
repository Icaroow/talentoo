// Sessão do usuário (agora com servidor de verdade).
//
// O cookie de sessão é HttpOnly: o JavaScript não lê nem escreve nele. Este
// módulo só conversa com /api/auth/* e espelha o resultado em `sessao.usuario`.

/**
 * @typedef {Object} Usuario
 * @property {string} id
 * @property {string} nome
 * @property {string} email
 * @property {string | null} [avatar_url]
 * @property {string | null} [telefone]
 * @property {'cliente' | 'profissional'} [tipo]
 * @property {boolean} [tipo_escolhido]
 */

/** Conta de demonstração semeada em database/003_demo.sql. */
export const CONTA_DEMO = { usuario: 'demo', email: 'demo@talentoo.com', senha: 'talentoo123' };

class Sessao {
	/** @type {Usuario | null} */
	usuario = $state(null);
	/** Fica true depois de perguntar ao servidor; evita "piscar" a tela de login. */
	pronta = $state(false);

	get logado() {
		return this.usuario !== null;
	}

	async carregar() {
		try {
			const resposta = await fetch('/api/auth/sessao', { headers: { accept: 'application/json' } });
			const dados = resposta.ok ? await resposta.json() : { usuario: null };
			this.usuario = dados.usuario ?? null;
		} catch {
			this.usuario = null;
		} finally {
			this.pronta = true;
		}
	}

	/**
	 * @param {string} identificador e-mail ou apelido
	 * @param {string} senha
	 * @param {boolean} lembrar manter conectado depois de fechar o navegador
	 * @returns {Promise<Usuario>}
	 */
	async entrar(identificador, senha, lembrar) {
		const resposta = await fetch('/api/auth/login', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ identificador, senha, lembrar })
		});

		const dados = await resposta.json().catch(() => ({}));
		if (!resposta.ok) {
			throw new Error(dados.erro ?? 'Não foi possível entrar.');
		}

		this.usuario = dados.usuario;
		this.pronta = true;
		return dados.usuario;
	}

	/**
	 * Cria uma conta e já entra nela.
	 * @param {{ nome: string, email: string, senha: string, telefone?: string, cidade?: string, tipo?: 'cliente' | 'profissional', categoria?: string, experiencia?: string }} dados
	 * @returns {Promise<Usuario>}
	 */
	async cadastrar(dados) {
		const resposta = await fetch('/api/auth/register', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(dados)
		});

		const corpo = await resposta.json().catch(() => ({}));
		if (!resposta.ok) {
			throw new Error(corpo.erro ?? 'Não foi possível criar a conta.');
		}

		this.usuario = corpo.usuario;
		this.pronta = true;
		return corpo.usuario;
	}

	/** @param {Usuario} usuario */
	atualizarUsuario(usuario) {
		this.usuario = usuario;
		this.pronta = true;
	}

	/**
	 * Salva o que a pessoa quer fazer (cliente ou profissional).
	 * @param {{ tipo: 'cliente' | 'profissional', categoria?: string, cidade?: string, experiencia?: string }} dados
	 * @returns {Promise<Usuario>}
	 */
	async escolherTipo(dados) {
		const resposta = await fetch('/api/auth/tipo', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(dados)
		});

		const corpo = await resposta.json().catch(() => ({}));
		if (!resposta.ok) {
			throw new Error(corpo.erro ?? 'Não foi possível salvar. Tente de novo.');
		}

		this.usuario = corpo.usuario;
		return corpo.usuario;
	}

	/** Manda o navegador para o fluxo do Google (o retorno abre a sessão). */
	entrarComGoogle() {
		window.location.href = '/api/auth/google';
	}

	async sair() {
		this.usuario = null;
		try {
			await fetch('/api/auth/logout', {
				method: 'POST',
				headers: { accept: 'application/json' }
			});
		} catch {
			/* mesmo se a rede falhar, o estado local já saiu */
		}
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
