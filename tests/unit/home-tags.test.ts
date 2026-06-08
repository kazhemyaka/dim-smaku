import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
	sql: vi.fn()
}));

vi.mock('$lib/server/db', () => ({
	sql: mocks.sql
}));

describe('home and tag page loads', () => {
	beforeEach(() => {
		mocks.sql.mockReset();
	});

	it('loads homepage cards for guests', async () => {
		mocks.sql
			.mockResolvedValueOnce([
				{
					id: 1,
					title: 'Recipe 1',
					description: 'Desc 1',
					image_url: null,
					image_alt: null,
					tags: ['A']
				}
			])
			.mockResolvedValueOnce([
				{
					id: 2,
					title: 'Article 1',
					description: 'Desc 2',
					image_url: null,
					image_alt: null,
					tags: ['B']
				}
			])
			.mockResolvedValueOnce([
				{
					id: 3,
					title: 'Guide 1',
					description: 'Desc 3',
					image_url: null,
					image_alt: null,
					tags: ['C']
				}
			]);

		const { load } = await import('../../src/routes/+page.server');
		const result = await load({ locals: { user: null } } as never);

		expect(result.recipes).toHaveLength(1);
		expect(result.articles).toHaveLength(1);
		expect(result.guides).toHaveLength(1);
		expect(result.favoriteIds).toEqual({ recipes: [], articles: [], guides: [] });
		expect(mocks.sql).toHaveBeenCalledTimes(3);
	});

	it('maps favorites on the homepage for authenticated users', async () => {
		mocks.sql
			.mockResolvedValueOnce([
				{
					id: 1,
					title: 'Recipe 1',
					description: 'Desc 1',
					image_url: null,
					image_alt: null,
					tags: []
				}
			])
			.mockResolvedValueOnce([
				{
					id: 2,
					title: 'Article 1',
					description: 'Desc 2',
					image_url: null,
					image_alt: null,
					tags: []
				}
			])
			.mockResolvedValueOnce([
				{
					id: 3,
					title: 'Guide 1',
					description: 'Desc 3',
					image_url: null,
					image_alt: null,
					tags: []
				}
			])
			.mockResolvedValueOnce([
				{ publication_type: 'recipe', publication_id: 1 },
				{ publication_type: 'guide', publication_id: 3 }
			]);

		const { load } = await import('../../src/routes/+page.server');
		const result = await load({
			locals: { user: { userId: 9, username: 'marta', isAdmin: false } }
		} as never);

		expect(result.favoriteIds).toEqual({ recipes: [1], articles: [], guides: [3] });
		expect(mocks.sql).toHaveBeenCalledTimes(4);
	});

	it('builds tag cloud sizes from usage counts', async () => {
		mocks.sql.mockResolvedValueOnce([
			{ text: 'Сніданок', slug: 'snidanok', total_count: 10 },
			{ text: 'Салати', slug: 'salaty', total_count: 1 }
		]);

		const { load } = await import('../../src/routes/tags/+page.server');
		const result = await load({} as never);

		expect(result.tags).toEqual([
			{ text: 'Сніданок', slug: 'snidanok', size: 56 },
			{ text: 'Салати', slug: 'salaty', size: 18 }
		]);
	});
});
