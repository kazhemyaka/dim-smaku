import { describe, expect, it } from 'vitest';
import { vi } from 'vitest';

vi.mock('$lib/server/db', () => ({
	sql: vi.fn()
}));

import { parseTags } from '$lib/server/publications';

describe('parseTags', () => {
	it('parses unique, normalized tags and ignores invalid entries', () => {
		expect(
			parseTags(JSON.stringify(['  Рецепт  ', 'рецепт', '', '123', null, 'Сніданок']))
		).toEqual([
			{ name: 'рецепт', slug: 'retsept' },
			{ name: '123', slug: '123' },
			{ name: 'сніданок', slug: 'snidanok' }
		]);
	});

	it('returns an empty array for invalid JSON or non-array values', () => {
		expect(parseTags('not-json')).toEqual([]);
		expect(parseTags(JSON.stringify({ tag: 'value' }))).toEqual([]);
	});

	it('limits the result to 20 tags', () => {
		const tags = Array.from({ length: 25 }, (_, index) => `tag ${index + 1}`);
		expect(parseTags(JSON.stringify(tags))).toHaveLength(20);
	});
});
