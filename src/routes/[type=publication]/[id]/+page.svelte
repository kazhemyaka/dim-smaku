<script lang="ts">
	import type { PageData } from './$types';
	import { Hero } from '$lib';
	import { PencilLine, Trash } from '@lucide/svelte';

	interface Props {
		data: PageData;
		params: {
			id: string;
		};
	}

	const { data, params }: Props = $props();
</script>

<main>
	<Hero
		title={data.publication.title}
		description={data.publication.description}
		imageUrl={data.publication.image_url || ''}
		favoriteType={data.isAuthenticated ? data.favoriteType : undefined}
		favoriteId={data.isAuthenticated ? data.publication.id : undefined}
		isFavorite={data.isAuthenticated ? data.isFavorite : undefined}
		tags={data.publication.tags || []}
	/>
	<section class="container! mx-auto prose px-4 py-8 lg:prose-xl">
		{@html data.publication.html_content}
	</section>
	{#if data.isAdmin}
		<section class="container mx-auto flex items-center gap-4 py-8">
			<a
				href={`/${data.type}/${params.id}/edit`}
				class="flex max-w-fit items-center gap-2 text-neutral-400 transition-colors ease-in-out hover:text-neutral-600"
			>
				<PencilLine size={16} />Редагувати
			</a>
			<form method="POST" action={`/${data.type}/${params.id}/delete`}>
				<button
					type="submit"
					class="flex max-w-fit cursor-pointer items-center gap-2 text-neutral-400 transition-colors ease-in-out hover:text-neutral-600"
				>
					<Trash size={16} />Видалити
				</button>
			</form>
		</section>
	{/if}
</main>
