import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
	sql: Object.assign(vi.fn(), {
		unsafe: vi.fn((value: string) => value)
	}),
	render: vi.fn(async (markdown: string) => `<p>${markdown}</p>`)
}));

vi.mock('$lib/server/db', () => ({
	sql: mocks.sql
}));

vi.mock('$lib/server/carta', () => ({
	carta: {
		render: mocks.render
	}
}));

describe('publication detail load', () => {
	beforeEach(() => {
		mocks.sql.mockReset();
		mocks.render.mockClear();
	});

	it('loads publication content and tags for guests', async () => {
		mocks.sql
			.mockResolvedValueOnce([
				{
					id: '10',
					title: 'Recipe title',
					description: 'Recipe description',
					image_url: null,
					image_alt: null,
					created_at: new Date().toISOString(),
					md_content: '# hello'
				}
			])
			.mockResolvedValueOnce([{ name: 'Сніданок' }, { name: 'Швидко' }]);

		const { load } = await import('../../src/routes/[type=publication]/[id]/+page.server');
		const result = await load({
			params: { type: 'recipes', id: '10' },
			locals: { user: null }
		} as never);

		expect(result.type).toBe('recipes');
		expect(result.favoriteType).toBe('recipe');
		expect(result.isFavorite).toBe(false);
		expect(result.publication.html_content).toBe('<p># hello</p>');
		expect(result.publication.tags).toEqual(['Сніданок', 'Швидко']);
		expect(mocks.render).toHaveBeenCalledWith('# hello');
	});

	it('marks publication as favorite for authenticated users', async () => {
		mocks.sql
			.mockResolvedValueOnce([
				{
					id: '10',
					title: 'Article title',
					description: 'Article description',
					image_url: null,
					image_alt: null,
					created_at: new Date().toISOString(),
					md_content: 'content'
				}
			])
			.mockResolvedValueOnce([{ name: 'Тег' }])
			.mockResolvedValueOnce([{ id: 1 }]);

		const { load } = await import('../../src/routes/[type=publication]/[id]/+page.server');
		const result = await load({
			params: { type: 'articles', id: '10' },
			locals: { user: { userId: 9, username: 'marta', isAdmin: false } }
		} as never);

		expect(result.favoriteType).toBe('article');
		expect(result.isFavorite).toBe(true);
		expect(result.publication.tags).toEqual(['Тег']);
	});

	it('throws for an unknown publication type', async () => {
		const { load } = await import('../../src/routes/[type=publication]/[id]/+page.server');

		await expect(
			load({ params: { type: 'unknown', id: '1' }, locals: { user: null } } as never)
		).rejects.toMatchObject({ status: 404 });
	});
});
