import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
	sql: Object.assign(vi.fn(), {
		unsafe: vi.fn((value: string) => value)
	})
}));

vi.mock('$lib/server/db', () => ({
	sql: mocks.sql
}));

describe('publication helper functions', () => {
	beforeEach(() => {
		mocks.sql.mockReset();
	});

	it('loads publication tags in sorted order', async () => {
		mocks.sql.mockResolvedValueOnce([{ name: 'Другий' }, { name: 'Перший' }]);

		const { loadPublicationTags } = await import('../../src/lib/server/publications');
		const tags = await loadPublicationTags('recipe', '42');

		expect(tags).toEqual(['Другий', 'Перший']);
		expect(mocks.sql).toHaveBeenCalledTimes(1);
	});

	it('syncs publication tags by replacing existing links', async () => {
		mocks.sql
			.mockResolvedValueOnce([])
			.mockResolvedValueOnce([{ id: 1 }])
			.mockResolvedValueOnce([])
			.mockResolvedValueOnce([{ id: 2 }])
			.mockResolvedValueOnce([]);

		const { syncPublicationTags } = await import('../../src/lib/server/publications');
		await syncPublicationTags('recipe', '42', [
			{ name: 'Перший', slug: 'pershyi' },
			{ name: 'Другий', slug: 'druhyi' }
		]);

		expect(mocks.sql).toHaveBeenCalledTimes(5);
	});
});
