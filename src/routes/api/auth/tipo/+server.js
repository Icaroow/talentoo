// Define o que a pessoa quer fazer (contratar ou oferecer serviços).
// Usado depois do login com Google, que não pergunta isso.

import { json } from '@sveltejs/kit';
import { db } from '#lib/server/db.js';
import { garantirPerfilProfissional } from '#lib/server/conta.js';

export const prerender = false;

export async function POST({ request, locals }) {
	if (!locals.usuario) {
		return json({ erro: 'Entre na sua conta para continuar.' }, { status: 401 });
	}

	let corpo;
	try {
		corpo = await request.json();
	} catch {
		return json({ erro: 'Pedido inválido.' }, { status: 400 });
	}

	const tipo = corpo?.tipo === 'profissional' ? 'profissional' : 'cliente';
	const categoria = String(corpo?.categoria ?? '').trim();
	const cidade = String(corpo?.cidade ?? '').trim();
	const experiencia = String(corpo?.experiencia ?? '').trim();

	const client = await db().connect();
	try {
		await client.query('BEGIN');

		await client.query('UPDATE usuarios SET tipo = $2, tipo_escolhido = true WHERE id = $1', [
			locals.usuario.id,
			tipo
		]);

		if (tipo === 'profissional') {
			const perfil = await garantirPerfilProfissional(client, {
				usuarioId: locals.usuario.id,
				nome: locals.usuario.nome,
				categoria,
				cidade,
				experiencia
			});
			if (perfil.erro) {
				await client.query('ROLLBACK');
				return json(
					{ erro: perfil.erro, campos: { [perfil.campo ?? 'categoria']: perfil.erro } },
					{ status: 400 }
				);
			}
		}

		await client.query('COMMIT');
	} catch (err) {
		await client.query('ROLLBACK').catch(() => {});
		console.error('Falha ao salvar o tipo de conta:', err);
		return json({ erro: 'Não foi possível salvar. Tente de novo.' }, { status: 500 });
	} finally {
		client.release();
	}

	return json({
		usuario: {
			...locals.usuario,
			tipo,
			tipo_escolhido: true
		}
	});
}
