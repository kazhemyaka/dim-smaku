import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
	sql: Object.assign(vi.fn(), {
		unsafe: vi.fn((value: string) => value)
	}),
	requireAdmin: vi.fn(() => ({ userId: 7, username: 'marta', isAdmin: true })),
	parseTags: vi.fn(() => [{ name: 'сніданок', slug: 'snidanok' }]),
	syncPublicationTags: vi.fn()
}));

vi.mock('$lib/server/db', () => ({
	sql: mocks.sql
}));

vi.mock('$lib/server/authMiddleware', () => ({
	requireAdmin: mocks.requireAdmin
}));

vi.mock('$lib/server/publications', async () => {
	const actual = await vi.importActual<typeof import('../../src/lib/server/publications')>(
		'../../src/lib/server/publications'
	);

	return {
		...actual,
		parseTags: mocks.parseTags,
		syncPublicationTags: mocks.syncPublicationTags
	};
});

const buildRequest = (formData: Record<string, string>) =>
	({
		formData: vi.fn(async () => {
			const entries = Object.entries(formData);
			return {
				get: (key: string) => entries.find(([entryKey]) => entryKey === key)?.[1] ?? null
			} as FormData;
		})
	}) as never;

describe('create publication route', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mocks.sql.mockReset();
		mocks.requireAdmin.mockClear();
		mocks.parseTags.mockClear();
		mocks.syncPublicationTags.mockReset();
	});

	afterEach(() => {
		vi.resetModules();
	});

	it('rejects an unknown publication type', async () => {
		const { actions } = await import('../../src/routes/create/+page.server');
		const result = await actions.default({
			request: buildRequest({
				title: 'New post',
				description: 'Description',
				md_content: '# content',
				publication_type: 'unknown'
			}),
			locals: { user: { userId: 7, username: 'marta', isAdmin: true } }
		} as never);

		expect(result.status).toBe(400);
		expect(result.data.error).toBe('Невірний тип публікації');
		expect(mocks.sql).not.toHaveBeenCalled();
	});

	it('creates a recipe and redirects to the new publication', async () => {
		mocks.sql.mockResolvedValueOnce([{ id: 42 }]);

		const { actions } = await import('../../src/routes/create/+page.server');
		await expect(
			actions.default({
				request: buildRequest({
					title: 'My recipe',
					description: 'Yummy',
					md_content: '# content',
					publication_type: 'recipe'
				}),
				locals: { user: { userId: 7, username: 'marta', isAdmin: true } }
			} as never)
		).rejects.toMatchObject({ status: 303, location: '/recipes/42' });

		expect(mocks.syncPublicationTags).toHaveBeenCalledWith('recipe', '42', [
			{ name: 'сніданок', slug: 'snidanok' }
		]);
	});
});
