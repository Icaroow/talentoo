// Regras de validação compartilhadas. Cada função devolve a mensagem de erro, ou '' se estiver ok.
// As mensagens dizem o que fazer, não só o que está errado.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** @param {string} v */
export const nomeCompleto = (v) => {
	const t = v.trim();
	if (!t) return 'Digite seu nome completo';
	if (t.split(/\s+/).length < 2) return 'Digite nome e sobrenome, por exemplo: Maria Souza';
	return '';
};

/** @param {string} v */
export const nome = (v) => (v.trim().length < 2 ? 'Digite seu nome' : '');

/** @param {string} v */
export const email = (v) => {
	const t = v.trim();
	if (!t) return 'Digite seu e-mail';
	if (!EMAIL.test(t)) return 'Digite um e-mail no formato nome@exemplo.com';
	return '';
};

/** @param {string} v */
export const emailOuUsuario = (v) => {
	const t = v.trim();
	if (!t) return 'Digite seu e-mail ou nome de usuário';
	if (t.includes('@') && !EMAIL.test(t)) return 'Digite um e-mail no formato nome@exemplo.com';
	return '';
};

/** @param {string} v @param {{ opcional?: boolean }} [o] */
export const telefone = (v, o = {}) => {
	const d = v.replace(/\D/g, '');
	if (!d) return o.opcional ? '' : 'Digite seu telefone com DDD';
	if (d.length < 10) return 'Digite o telefone com DDD, por exemplo: (94) 99999-8888';
	return '';
};

/** @param {string} v */
export const senhaNova = (v) => {
	if (!v) return 'Crie uma senha';
	if (v.length < 8) return 'A senha precisa ter pelo menos 8 caracteres';
	if (!/[a-zA-Z]/.test(v) || !/[0-9]/.test(v)) return 'A senha precisa ter letras e números';
	return '';
};

/** @param {string} v */
export const senha = (v) => (v ? '' : 'Digite sua senha');

/** @param {string} v @param {string} mensagem */
export const obrigatorio = (v, mensagem) => (v.trim() ? '' : mensagem);

/**
 * Transforma { campo: 'mensagem' } na lista que o ErrorSummary usa, na ordem dos campos.
 * @param {Record<string, string>} erros
 */
export function listaDeErros(erros) {
	return Object.entries(erros)
		.filter(([, m]) => m)
		.map(([id, mensagem]) => ({ id, mensagem }));
}
