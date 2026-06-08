import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { sql } from '$lib/server/db';
import { getPublicationByPath } from '$lib/publications';

const publicationTagConfig = {
	recipe: { joinTable: 'recipe_tags', foreignKey: 'recipe_id' },
	article: { joinTable: 'article_tags', foreignKey: 'article_id' },
	guide: { joinTable: 'guide_tags', foreignKey: 'guide_id' }
} as const;

const sortConfig = {
	newest: 'p.created_at DESC',
	oldest: 'p.created_at ASC',
	title_asc: 'p.title ASC',
	title_desc: 'p.title DESC'
} as const;

const PAGE_SIZE = 9;

type SortKey = keyof typeof sortConfig;

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const publication = getPublicationByPath(params.type);

	if (!publication) {
		throw error(404, 'Тип публікації не знайдено');
	}

	const tagConfig = publicationTagConfig[publication.singular];
	const search = (url.searchParams.get('q') ?? '').trim();
	const selectedTag = (url.searchParams.get('tag') ?? '').trim();
	const sortParam = (url.searchParams.get('sort') ?? 'newest').trim();
	const requestedPage = Number.parseInt(url.searchParams.get('page') ?? '1', 10);
	const sort = sortParam in sortConfig ? (sortParam as SortKey) : 'newest';
	const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

	const tags = await sql`
		SELECT DISTINCT t.slug, t.name
		FROM tags t
		JOIN ${sql.unsafe(tagConfig.joinTable)} pt ON pt.tag_id = t.id
		ORDER BY t.name ASC
	`;

	const totalRows = (await sql`
		SELECT COUNT(*)::int AS total
		FROM ${sql.unsafe(publication.table)} p
		WHERE
			(${search ? sql`p.title ILIKE ${`%${search}%`}` : sql`TRUE`})
			AND (
				${
					selectedTag
						? sql`
						EXISTS (
							SELECT 1
							FROM ${sql.unsafe(tagConfig.joinTable)} pt_filter
							JOIN tags t_filter ON t_filter.id = pt_filter.tag_id
							WHERE pt_filter.${sql.unsafe(tagConfig.foreignKey)} = p.id
							AND t_filter.slug = ${selectedTag}
						)
					`
						: sql`TRUE`
				}
			)
	`) as { total: number }[];

	const totalItems = totalRows[0]?.total ?? 0;
	const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
	const currentPage = Math.min(page, totalPages);
	const offset = (currentPage - 1) * PAGE_SIZE;

	const items = await sql`
        SELECT
			p.id,
			p.title,
			p.description,
			p.image_url,
			p.image_alt,
			p.created_at,
			COALESCE(
				(SELECT array_agg(t.name ORDER BY t.name)
				 FROM ${sql.unsafe(tagConfig.joinTable)} pt
				 JOIN tags t ON t.id = pt.tag_id
				 WHERE pt.${sql.unsafe(tagConfig.foreignKey)} = p.id),
				ARRAY[]::text[]
			) AS tags
        FROM ${sql.unsafe(publication.table)} p
        WHERE
			(${search ? sql`p.title ILIKE ${`%${search}%`}` : sql`TRUE`})
			AND (
				${
					selectedTag
						? sql`
						EXISTS (
							SELECT 1
							FROM ${sql.unsafe(tagConfig.joinTable)} pt_filter
							JOIN tags t_filter ON t_filter.id = pt_filter.tag_id
							WHERE pt_filter.${sql.unsafe(tagConfig.foreignKey)} = p.id
							AND t_filter.slug = ${selectedTag}
						)
					`
						: sql`TRUE`
				}
			)
		ORDER BY ${sql.unsafe(sortConfig[sort])}
		LIMIT ${PAGE_SIZE}
		OFFSET ${offset}
    `;

	if (!search && !selectedTag && totalItems === 0) {
		throw error(404, `${publication.listTitle} не знайдено`);
	}

	let favoriteIds: { [key: string]: string[] } = {
		[publication.table]: []
	};

	if (locals.user?.userId) {
		const favorites = await sql`
			SELECT publication_type, publication_id FROM favorites
			WHERE user_id = ${locals.user.userId} AND publication_type = ${publication.singular}
		`;

		favorites.forEach((fav) => {
			favoriteIds[fav.publication_type + 's'].push(fav.publication_id);
		});
	}

	return {
		items,
		tags,
		title: publication.listTitle,
		singularType: publication.singular,
		pagination: {
			page: currentPage,
			pageSize: PAGE_SIZE,
			totalItems,
			totalPages
		},
		filters: {
			q: search,
			tag: selectedTag,
			sort
		},
		favoriteIds
	};
};
