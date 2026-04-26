import type { PageServerLoad } from './$types';
import { sql } from '$lib/server/db';

export const load: PageServerLoad = async ({ params, locals }) => {
	const slug = params.slug;
	const tagRows = await sql`
		SELECT name
		FROM tags
		WHERE slug = ${slug}
		LIMIT 1
	`;
	const tagName = tagRows[0]?.name ?? null;

	const publications = await sql`
		SELECT
			r.id,
			r.title,
			r.description,
			r.image_url,
			r.image_alt,
			r.created_at,
			'recipe'::text AS publication_type
		FROM recipes r
		JOIN recipe_tags rt ON rt.recipe_id = r.id
		JOIN tags t ON t.id = rt.tag_id
		WHERE t.slug = ${slug}

		UNION ALL

		SELECT
			a.id,
			a.title,
			a.description,
			a.image_url,
			a.image_alt,
			a.created_at,
			'article'::text AS publication_type
		FROM articles a
		JOIN article_tags at ON at.article_id = a.id
		JOIN tags t ON t.id = at.tag_id
		WHERE t.slug = ${slug}

		UNION ALL

		SELECT
			g.id,
			g.title,
			g.description,
			g.image_url,
			g.image_alt,
			g.created_at,
			'guide'::text AS publication_type
		FROM guides g
		JOIN guide_tags gt ON gt.guide_id = g.id
		JOIN tags t ON t.id = gt.tag_id
		WHERE t.slug = ${slug}

		ORDER BY created_at DESC
	`;

	let favoriteIds: { [key: string]: string[] } = {
		['recipes']: [],
		['articles']: [],
		['guides']: []
	};

	if (locals.user?.userId) {
		const favorites = await sql`
			SELECT publication_type, publication_id FROM favorites
			WHERE user_id = ${locals.user.userId}
		`;

		favorites.forEach((fav) => {
			favoriteIds[fav.publication_type + 's'].push(fav.publication_id);
		});
	}

	return {
		slug,
		tagName,
		publications,
		favoriteIds
	};
};
