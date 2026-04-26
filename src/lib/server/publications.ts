import { sql } from '$lib/server/db';
import { normalizeTag } from '$lib/utils';

export const publicationTagConfig = {
	recipe: { joinTable: 'recipe_tags', foreignKey: 'recipe_id' },
	article: { joinTable: 'article_tags', foreignKey: 'article_id' },
	guide: { joinTable: 'guide_tags', foreignKey: 'guide_id' }
} as const;

export type PublicationType = keyof typeof publicationTagConfig;

export const parseTags = (raw: FormDataEntryValue | null): Array<{ name: string; slug: string }> => {
	if (typeof raw !== 'string' || !raw.trim()) return [];

	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return [];
	}

	if (!Array.isArray(parsed)) return [];

	const unique = new Map<string, { name: string; slug: string }>();

	for (const value of parsed) {
		if (typeof value !== 'string') continue;
		const normalized = normalizeTag(value);
		if (!normalized) continue;
		unique.set(normalized.slug, normalized);
		if (unique.size >= 20) break;
	}

	return Array.from(unique.values());
};

export const loadPublicationTags = async (
	publicationType: PublicationType,
	publicationId: string
): Promise<string[]> => {
	const tagConfig = publicationTagConfig[publicationType];

	const tagRows = await sql`
		SELECT t.name
		FROM ${sql.unsafe(tagConfig.joinTable)} pt
		JOIN tags t ON t.id = pt.tag_id
		WHERE pt.${sql.unsafe(tagConfig.foreignKey)} = ${publicationId}
		ORDER BY t.name
	`;

	return tagRows.map((row) => row.name as string);
};

export const syncPublicationTags = async (
	publicationType: PublicationType,
	publicationId: string,
	tags: Array<{ name: string; slug: string }>
): Promise<void> => {
	const tagConfig = publicationTagConfig[publicationType];

	await sql`
		DELETE FROM ${sql.unsafe(tagConfig.joinTable)}
		WHERE ${sql.unsafe(tagConfig.foreignKey)} = ${publicationId}
	`;

	for (const tag of tags) {
		const insertedTag = await sql`
			INSERT INTO tags (name, slug)
			VALUES (${tag.name}, ${tag.slug})
			ON CONFLICT (slug)
			DO UPDATE SET name = EXCLUDED.name
			RETURNING id
		`;

		const tagId = insertedTag[0]?.id;
		if (!tagId) continue;

		await sql`
			INSERT INTO ${sql.unsafe(tagConfig.joinTable)} (${sql.unsafe(tagConfig.foreignKey)}, tag_id)
			VALUES (${publicationId}, ${tagId})
			ON CONFLICT DO NOTHING
		`;
	}
};
