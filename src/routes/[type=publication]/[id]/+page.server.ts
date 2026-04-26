import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { sql } from '$lib/server/db';
import { carta } from '$lib/server/carta';
import { getPublicationByPath } from '$lib/publications';

const publicationTagConfig = {
	recipe: { joinTable: 'recipe_tags', foreignKey: 'recipe_id' },
	article: { joinTable: 'article_tags', foreignKey: 'article_id' },
	guide: { joinTable: 'guide_tags', foreignKey: 'guide_id' }
} as const;

export const load: PageServerLoad = async ({ params, locals }) => {
	const publication = getPublicationByPath(params.type);

	if (!publication) {
		throw error(404, 'Publication type not found');
	}

	const rows = await sql`
        SELECT id, title, description, image_url, image_alt, created_at, md_content
        FROM ${sql.unsafe(publication.table)}
        WHERE id = ${params.id}
    `;

	if (!rows || rows.length === 0) {
		throw error(404, publication.detailNotFoundMessage);
	}

	const html = await carta.render(rows[0].md_content);
	rows[0].html_content = html;

	const tagConfig = publicationTagConfig[publication.singular];
	const tagRows = await sql`
		SELECT t.name
		FROM ${sql.unsafe(tagConfig.joinTable)} pt
		JOIN tags t ON t.id = pt.tag_id
		WHERE pt.${sql.unsafe(tagConfig.foreignKey)} = ${params.id}
		ORDER BY t.name
	`;
	rows[0].tags = tagRows.map((row) => row.name);

	let isFavorite = false;

	if (locals.user?.userId) {
		const favorite = await sql`
			SELECT id FROM favorites
			WHERE user_id = ${locals.user.userId}
			AND publication_type = ${publication.singular}
			AND publication_id = ${params.id}
			LIMIT 1
		`;

		isFavorite = favorite.length > 0;
	}

	return {
		publication: rows[0],
		type: publication.path,
		favoriteType: publication.singular,
		isFavorite
	};
};
