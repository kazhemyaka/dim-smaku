import type { PageServerLoad } from './$types';
import { sql } from '$lib/server/db';
import { requireAuth } from '$lib/server/authMiddleware';

const PAGE_SIZE = 9;

export const load: PageServerLoad = async ({ locals, url }) => {
	const user = requireAuth(locals);
	const requestedPage = Number.parseInt(url.searchParams.get('page') ?? '1', 10);
	const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

	const totalRows = (await sql`
		SELECT COUNT(*)::int AS total
		FROM favorites f
		LEFT JOIN recipes r ON f.publication_type = 'recipe' AND r.id = f.publication_id
		LEFT JOIN articles a ON f.publication_type = 'article' AND a.id = f.publication_id
		LEFT JOIN guides g ON f.publication_type = 'guide' AND g.id = f.publication_id
		WHERE f.user_id = ${user.userId}
			AND (
				(f.publication_type = 'recipe' AND r.id IS NOT NULL)
				OR (f.publication_type = 'article' AND a.id IS NOT NULL)
				OR (f.publication_type = 'guide' AND g.id IS NOT NULL)
			)
	`) as { total: number }[];

	const totalItems = totalRows[0]?.total ?? 0;
	const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
	const currentPage = Math.min(page, totalPages);
	const offset = (currentPage - 1) * PAGE_SIZE;

	const items = await sql`
		SELECT
			f.publication_id::text AS id,
			f.publication_type AS type,
			CASE
				WHEN f.publication_type = 'recipe' THEN r.title
				WHEN f.publication_type = 'article' THEN a.title
				WHEN f.publication_type = 'guide' THEN g.title
			END AS title,
			CASE
				WHEN f.publication_type = 'recipe' THEN r.description
				WHEN f.publication_type = 'article' THEN a.description
				WHEN f.publication_type = 'guide' THEN g.description
			END AS description,
			CASE
				WHEN f.publication_type = 'recipe' THEN r.image_url
				WHEN f.publication_type = 'article' THEN a.image_url
				WHEN f.publication_type = 'guide' THEN g.image_url
			END AS image_url,
			CASE
				WHEN f.publication_type = 'recipe' THEN r.image_alt
				WHEN f.publication_type = 'article' THEN a.image_alt
				WHEN f.publication_type = 'guide' THEN g.image_alt
			END AS image_alt,
			CASE
				WHEN f.publication_type = 'recipe' THEN COALESCE(
					(SELECT array_agg(t.name ORDER BY t.name)
					 FROM recipe_tags rt
					 JOIN tags t ON t.id = rt.tag_id
					 WHERE rt.recipe_id = r.id),
					ARRAY[]::text[]
				)
				WHEN f.publication_type = 'article' THEN COALESCE(
					(SELECT array_agg(t.name ORDER BY t.name)
					 FROM article_tags at
					 JOIN tags t ON t.id = at.tag_id
					 WHERE at.article_id = a.id),
					ARRAY[]::text[]
				)
				WHEN f.publication_type = 'guide' THEN COALESCE(
					(SELECT array_agg(t.name ORDER BY t.name)
					 FROM guide_tags gt
					 JOIN tags t ON t.id = gt.tag_id
					 WHERE gt.guide_id = g.id),
					ARRAY[]::text[]
				)
			END AS tags,
			f.created_at AS favorited_at
		FROM favorites f
		LEFT JOIN recipes r ON f.publication_type = 'recipe' AND r.id = f.publication_id
		LEFT JOIN articles a ON f.publication_type = 'article' AND a.id = f.publication_id
		LEFT JOIN guides g ON f.publication_type = 'guide' AND g.id = f.publication_id
		WHERE f.user_id = ${user.userId}
			AND (
				(f.publication_type = 'recipe' AND r.id IS NOT NULL)
				OR (f.publication_type = 'article' AND a.id IS NOT NULL)
				OR (f.publication_type = 'guide' AND g.id IS NOT NULL)
			)
		ORDER BY f.created_at DESC
		LIMIT ${PAGE_SIZE}
		OFFSET ${offset}
	`;

	return {
		items,
		pagination: {
			page: currentPage,
			pageSize: PAGE_SIZE,
			totalItems,
			totalPages
		},
		isAuthenticated: true
	};
};
