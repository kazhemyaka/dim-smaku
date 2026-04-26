import type { PageServerLoad } from './$types';
import { sql } from '$lib/server/db';
import type { TagRow } from '$lib/types';

export const load: PageServerLoad = async () => {
	const rows = (await sql`
		SELECT
			t.name AS text,
            t.slug AS slug,
			COALESCE(r.recipe_count, 0) + COALESCE(a.article_count, 0) + COALESCE(g.guide_count, 0) AS total_count
		FROM tags t
		LEFT JOIN (
			SELECT tag_id, COUNT(*)::int AS recipe_count
			FROM recipe_tags
			GROUP BY tag_id
		) r ON r.tag_id = t.id
		LEFT JOIN (
			SELECT tag_id, COUNT(*)::int AS article_count
			FROM article_tags
			GROUP BY tag_id
		) a ON a.tag_id = t.id
		LEFT JOIN (
			SELECT tag_id, COUNT(*)::int AS guide_count
			FROM guide_tags
			GROUP BY tag_id
		) g ON g.tag_id = t.id
		WHERE COALESCE(r.recipe_count, 0) + COALESCE(a.article_count, 0) + COALESCE(g.guide_count, 0) > 0
		ORDER BY total_count DESC, t.name ASC
		LIMIT 100
	`) as TagRow[];

	const maxCount = rows.reduce((max, row) => Math.max(max, row.total_count), 0);
	const minFontSize = 18;
	const maxFontSize = 56;

	const tags = rows.map((row) => {
		if (maxCount <= 1) {
			return {
				text: row.text,
				slug: row.slug,
				size: minFontSize
			};
		}

		const scale = (row.total_count - 1) / (maxCount - 1);
		const size = Math.round(minFontSize + scale * (maxFontSize - minFontSize));

		return {
			text: row.text,
			slug: row.slug,
			size
		};
	});

	return { tags };
};
