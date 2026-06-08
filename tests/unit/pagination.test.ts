import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
	const sql = Object.assign(vi.fn(), {
		unsafe: vi.fn((value: string) => value)
	});

	return {
		sql,
		requireAuth: vi.fn(() => ({
			userId: 7,
			username: 'marta',
			isAdmin: false
		}))
	};
});

vi.mock('$lib/server/db', () => ({
	sql: mocks.sql
}));

vi.mock('$lib/server/authMiddleware', () => ({
	requireAuth: mocks.requireAuth
}));

describe('pagination route loads', () => {
	beforeEach(() => {
		mocks.sql.mockReset();
		mocks.sql.unsafe.mockClear();
		mocks.requireAuth.mockClear();
	});

	type PaginationResult = {
		items: unknown[];
		pagination: {
			page: number;
			pageSize: number;
			totalItems: number;
			totalPages: number;
		};
	};

	it('paginates the publication listing and keeps the requested page', async () => {
		mocks.sql.mockImplementation((strings: TemplateStringsArray, ...values: unknown[]) => {
			const query = strings.join('');

			if (query.includes('SELECT DISTINCT t.slug, t.name')) {
				return Promise.resolve([{ slug: 'snidanok', name: 'Сніданок' }]);
			}

			if (query.includes('COUNT(*)::int AS total')) {
				return Promise.resolve([{ total: 18 }]);
			}

			if (query.includes('SELECT\n\t\t\tp.id,') && query.includes('LIMIT')) {
				return Promise.resolve([
					{
						id: 11,
						title: 'Другий набір',
						description: 'Опис',
						image_url: null,
						image_alt: null,
						created_at: new Date().toISOString(),
						tags: ['Сніданок']
					}
				]);
			}

			return { query, values };
		});

		const { load } = await import('../../src/routes/[type=publication]/+page.server');
		const result = (await load({
			params: { type: 'articles' },
			locals: { user: null },
			url: new URL('http://localhost/articles?page=2')
		} as never)) as PaginationResult;

		expect(result.pagination).toEqual({
			page: 2,
			pageSize: 9,
			totalItems: 18,
			totalPages: 2
		});
		expect(result.items).toHaveLength(1);

		const itemQuery = mocks.sql.mock.calls.find(
			([strings]) =>
				(strings as TemplateStringsArray).join('').includes('SELECT\n\t\t\tp.id,') &&
				(strings as TemplateStringsArray).join('').includes('LIMIT')
		);
		expect(itemQuery?.slice(-2)).toEqual([9, 9]);
	});

	it('paginates favorites and clamps oversized page numbers', async () => {
		mocks.sql.mockImplementation((strings: TemplateStringsArray, ...values: unknown[]) => {
			const query = strings.join('');

			if (query.includes('COUNT(*)::int AS total') && query.includes('FROM favorites f')) {
				return Promise.resolve([{ total: 17 }]);
			}

			if (query.includes('FROM favorites f') && query.includes('LIMIT')) {
				return Promise.resolve([
					{
						id: '5',
						type: 'recipe',
						title: 'Улюблений рецепт',
						description: 'Опис',
						image_url: null,
						image_alt: null,
						tags: ['Тег'],
						favorited_at: new Date().toISOString()
					}
				]);
			}

			return { query, values };
		});

		const { load } = await import('../../src/routes/favorites/+page.server');
		const result = (await load({
			locals: { user: { userId: 7, username: 'marta', isAdmin: false } },
			url: new URL('http://localhost/favorites?page=3')
		} as never)) as PaginationResult;

		expect(result.pagination).toEqual({
			page: 2,
			pageSize: 9,
			totalItems: 17,
			totalPages: 2
		});
		expect(result.items).toHaveLength(1);

		const itemQuery = mocks.sql.mock.calls.find(
			([strings]) =>
				(strings as TemplateStringsArray).join('').includes('FROM favorites f') &&
				(strings as TemplateStringsArray).join('').includes('LIMIT')
		);
		expect(itemQuery?.slice(-2)).toEqual([9, 9]);
	});
});
