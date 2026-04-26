import type { PageServerLoad } from './$types';
import { sql } from '$lib/server/db';

export const load: PageServerLoad = async ({ locals }) => {
	const recipes = await sql`
	    	SELECT
					r.id,
					r.title,
					r.description,
					r.image_url,
					r.image_alt,
					r.created_at,
					COALESCE(
						(SELECT array_agg(t.name ORDER BY t.name)
						 FROM recipe_tags rt
						 JOIN tags t ON t.id = rt.tag_id
						 WHERE rt.recipe_id = r.id),
						ARRAY[]::text[]
					) AS tags
	    	FROM recipes r
    	ORDER BY created_at DESC
    	LIMIT 3
  	`;

	const articles = await sql`
		SELECT
			a.id,
			a.title,
			a.description,
			a.image_url,
			a.image_alt,
			a.created_at,
			COALESCE(
				(SELECT array_agg(t.name ORDER BY t.name)
				 FROM article_tags at
				 JOIN tags t ON t.id = at.tag_id
				 WHERE at.article_id = a.id),
				ARRAY[]::text[]
			) AS tags
		FROM articles a
		ORDER BY created_at DESC
		LIMIT 3
	`;

	const guides = await sql`
		SELECT
			g.id,
			g.title,
			g.description,
			g.image_url,
			g.image_alt,
			g.created_at,
			COALESCE(
				(SELECT array_agg(t.name ORDER BY t.name)
				 FROM guide_tags gt
				 JOIN tags t ON t.id = gt.tag_id
				 WHERE gt.guide_id = g.id),
				ARRAY[]::text[]
			) AS tags
		FROM guides g
		ORDER BY created_at DESC
		LIMIT 3
	`;

	let favoriteIds: { recipes: number[]; articles: number[]; guides: number[] } = {
		recipes: [],
		articles: [],
		guides: []
	};

	if (locals.user?.userId) {
		const favorites = await sql`
			SELECT publication_type, publication_id FROM favorites
			WHERE user_id = ${locals.user.userId}
		`;

		favorites.forEach((fav) => {
			const typeKey = (fav.publication_type + 's') as keyof typeof favoriteIds;
			favoriteIds[typeKey].push(fav.publication_id);
		});
	}

	return { recipes, articles, guides, favoriteIds };
};
