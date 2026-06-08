export type PaginationItem = number | 'ellipsis';

export const getPaginationItems = (page: number, totalPages: number): PaginationItem[] => {
	if (totalPages <= 7) {
		return Array.from({ length: totalPages }, (_, index) => index + 1);
	}

	const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
	const sortedPages = Array.from(pages)
		.filter((value) => value >= 1 && value <= totalPages)
		.sort((left, right) => left - right);

	const items: PaginationItem[] = [];
	let previousPage = 0;

	for (const currentPage of sortedPages) {
		if (previousPage && currentPage - previousPage > 1) {
			items.push('ellipsis');
		}

		items.push(currentPage);
		previousPage = currentPage;
	}

	return items;
};
