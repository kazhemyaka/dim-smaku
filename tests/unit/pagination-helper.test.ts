import { describe, expect, it } from 'vitest';
import { getPaginationItems } from '$lib/pagination';

describe('getPaginationItems', () => {
	it('returns all pages when the range is short', () => {
		expect(getPaginationItems(1, 4)).toEqual([1, 2, 3, 4]);
	});

	it('collapses long ranges around the current page', () => {
		expect(getPaginationItems(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]);
	});

	it('handles pages near the beginning and end', () => {
		expect(getPaginationItems(2, 8)).toEqual([1, 2, 3, 'ellipsis', 8]);
		expect(getPaginationItems(7, 8)).toEqual([1, 'ellipsis', 6, 7, 8]);
	});
});
