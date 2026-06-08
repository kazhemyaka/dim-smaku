import { describe, expect, it } from 'vitest';
import { normalizeTag } from '$lib/utils';

describe('normalizeTag', () => {
	it('normalizes whitespace and lowercases input', () => {
		expect(normalizeTag('  Сніданок   швидко  ')).toEqual({
			name: 'сніданок швидко',
			slug: 'snidanok-shvydko'
		});
	});

	it('returns null for empty or punctuation-only values', () => {
		expect(normalizeTag('   ')).toBeNull();
		expect(normalizeTag('!!!')).toBeNull();
	});

	it('cuts long values to slug-safe output', () => {
		expect(normalizeTag('Very long tag name with symbols ***')).toEqual({
			name: 'very long tag name with symbol',
			slug: 'very-long-tag-name-with-symbol'
		});
	});
});
