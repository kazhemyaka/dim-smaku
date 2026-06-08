<script lang="ts">
	import type { PageData } from './$types';
	import { RecipeArticleCard, PublicationFilter } from '$lib';
	import Pagination from '$lib/components/Pagination.svelte';
	import { Soup, BookOpenText, Info } from '@lucide/svelte';

	interface Props {
		data: PageData & {
			pagination: {
				page: number;
				pageSize: number;
				totalItems: number;
				totalPages: number;
			};
		};
	}

	const { data }: Props = $props();

	const createPageHref = (page: number) => {
		const params = new URLSearchParams();

		if (data.filters.q) {
			params.set('q', data.filters.q);
		}

		if (data.filters.tag) {
			params.set('tag', data.filters.tag);
		}

		if (data.filters.sort && data.filters.sort !== 'newest') {
			params.set('sort', data.filters.sort);
		}

		if (page > 1) {
			params.set('page', String(page));
		}

		const query = params.toString();
		return query ? `?${query}` : '?';
	};
</script>

<main class="container mx-auto flex flex-col gap-8 py-8">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div class="flex items-center gap-2">
			{#if data.singularType === 'recipe'}
				<Soup size={32} />
			{:else if data.singularType === 'article'}
				<BookOpenText size={32} />
			{:else if data.singularType === 'guide'}
				<Info size={32} />
			{/if}
			<h1 class="text-2xl font-bold sm:text-3xl">{data.title}</h1>
		</div>
		<PublicationFilter
			filters={data.filters}
			tags={data.tags as { slug: string; name: string }[]}
			itemCount={data.pagination.totalItems}
		/>
	</div>

	{#if data.items.length > 0}
		<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
			{#each data.items as item}
				<RecipeArticleCard
					id={item.id}
					title={item.title}
					description={item.description}
					imageUrl={item.image_url || ''}
					imageAlt={item.image_alt || ''}
					tags={item.tags || []}
					type={data.singularType}
					isAuthenticated={data.isAuthenticated}
					isFavorite={data.favoriteIds[data.singularType + 's']?.includes(item.id) || false}
				/>
			{/each}
		</div>
	{:else}
		<div class="rounded-lg border border-dashed bg-muted/30 p-8 text-center">
			<h2 class="mb-2 text-xl font-semibold">Нічого не знайдено</h2>
			<p class="text-muted-foreground">
				Спробуйте змінити параметри фільтрації або очистити пошук.
			</p>
		</div>
	{/if}

	<Pagination
		page={data.pagination.page}
		totalPages={data.pagination.totalPages}
		getHref={createPageHref}
	/>
</main>
