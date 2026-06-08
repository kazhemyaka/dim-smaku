<script lang="ts">
	import { RecipeArticleCard } from '$lib';
	import { Heart } from '@lucide/svelte';
	import type { PageData } from './$types';
	import Pagination from '$lib/components/Pagination.svelte';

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

		if (page > 1) {
			params.set('page', String(page));
		}

		const query = params.toString();
		return query ? `?${query}` : '?';
	};
</script>

<main class="container mx-auto flex flex-col gap-8 py-8">
	<div class="flex items-center gap-2">
		<Heart size={32} />
		<h1 class="text-3xl font-bold">Улюблені</h1>
	</div>
	<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
		{#if data.items.length === 0}
			<p class="text-muted-foreground">Поки що немає улюблених публікацій.</p>
		{:else}
			{#each data.items as item}
				<RecipeArticleCard
					id={item.id}
					title={item.title}
					description={item.description}
					imageUrl={item.image_url || ''}
					imageAlt={item.image_alt || ''}
					tags={item.tags || []}
					type={item.type}
					isAuthenticated={data.isAuthenticated}
					isFavorite={true}
				/>
			{/each}
		{/if}
	</div>

	<Pagination
		page={data.pagination.page}
		totalPages={data.pagination.totalPages}
		getHref={createPageHref}
	/>
</main>
