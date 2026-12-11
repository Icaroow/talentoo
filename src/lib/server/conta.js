// Criação do perfil profissional, usado no cadastro e na escolha de tipo.

/**
 * Slug legível e único: "maria-souza-1a2b3c4d".
 * @param {string} nome
 * @param {string} usuarioId
 */
export function gerarSlug(nome, usuarioId) {
	const base = nome
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 40);

	return `${base || 'profissional'}-${usuarioId.slice(0, 8)}`;
}

/**
 * Garante que o usuário tenha uma linha em `profissionais`.
 * Se já existir, atualiza categoria/experiência.
 * @param {import('pg').PoolClient | import('pg').Pool} client
 * @param {{ usuarioId: string, nome: string, categoria: string, cidade: string, experiencia?: string }} dados
 * @returns {Promise<{ erro?: string, campo?: string }>}
 */
export async function garantirPerfilProfissional(
	client,
	{ usuarioId, nome, categoria, cidade, experiencia }
) {
	if (!categoria) {
		return { campo: 'categoria', erro: 'Escolha o tipo de serviço que você faz' };
	}

	const temCategoria = await client.query('SELECT 1 FROM categorias WHERE slug = $1', [categoria]);
	if (!temCategoria.rowCount) {
		return { campo: 'categoria', erro: 'Escolha um tipo de serviço válido' };
	}

	let cidadeSlug = null;
	if (cidade) {
		const achou = await client.query(
			'SELECT slug FROM cidades WHERE lower(nome || $1 || uf) = lower($2)',
			[' - ', cidade]
		);
		cidadeSlug = achou.rows[0]?.slug ?? null;
	}
	if (!cidadeSlug) {
		return { campo: 'cidade', erro: 'Escolha sua cidade' };
	}

	if (experiencia && !['0-1', '1-3', '3-5', '5-10', '10+'].includes(experiencia)) {
		return { campo: 'experiencia', erro: 'Escolha há quanto tempo você trabalha nisso' };
	}

	await client.query(
		`INSERT INTO profissionais (usuario_id, slug, nome, categoria_slug, cidade_slug, experiencia)
		 VALUES ($1, $2, $3, $4, $5, $6)
		 ON CONFLICT (usuario_id) DO UPDATE
		 SET categoria_slug = EXCLUDED.categoria_slug,
		     cidade_slug = EXCLUDED.cidade_slug,
		     experiencia = COALESCE(EXCLUDED.experiencia, profissionais.experiencia),
		     nome = EXCLUDED.nome`,
		[usuarioId, gerarSlug(nome, usuarioId), nome, categoria, cidadeSlug, experiencia || null]
	);

	return {};
}
