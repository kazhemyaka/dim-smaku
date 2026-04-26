<script lang="ts">
	import type { PageData } from './$types';
	import { RecipeArticleCard } from '$lib';
	import { Hash } from '@lucide/svelte';
	interface Props {
		data: PageData;
	}
	const { data }: Props = $props();
</script>

<main class="container mx-auto flex flex-col gap-8 py-8">
	<div class="flex items-center gap-2">
		<Hash size={32} />
		<h1 class="text-3xl font-bold">Тег: {data.tagName}</h1>
	</div>
	<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
		{#each data.publications as item}
			<RecipeArticleCard
				id={item.id}
				title={item.title}
				description={item.description}
				imageUrl={item.image_url || ''}
				imageAlt={item.image_alt || ''}
				type={item.publication_type}
				isAuthenticated={data.isAuthenticated}
				isFavorite={data.favoriteIds[item.publication_type + 's']?.includes(item.id) || false}
			/>
		{/each}
	</div>
</main>
