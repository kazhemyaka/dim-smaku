export const publicationConfig = {
	recipes: {
		path: 'recipes',
		table: 'recipes',
		singular: 'recipe',
		listTitle: 'Рецепти',
		detailNotFoundMessage: 'Recipe not found'
	},
	articles: {
		path: 'articles',
		table: 'articles',
		singular: 'article',
		listTitle: 'Статті',
		detailNotFoundMessage: 'Article not found'
	},
	guides: {
		path: 'guides',
		table: 'guides',
		singular: 'guide',
		listTitle: 'Поради',
		detailNotFoundMessage: 'Guide not found'
	}
} as const;

export type PublicationPath = keyof typeof publicationConfig;
export type PublicationSingular = (typeof publicationConfig)[PublicationPath]['singular'];

const singularToPathMap: Record<PublicationSingular, PublicationPath> = {
	recipe: 'recipes',
	article: 'articles',
	guide: 'guides'
};

export const isPublicationPath = (value: string): value is PublicationPath => value in publicationConfig;

export const isPublicationSingular = (value: string): value is PublicationSingular =>
	value in singularToPathMap;

export const getPublicationByPath = (path: string) => {
	if (!isPublicationPath(path)) return null;
	return publicationConfig[path];
};

export const getPublicationPathBySingular = (singular: string) => {
	if (!isPublicationSingular(singular)) return null;
	return singularToPathMap[singular];
};
