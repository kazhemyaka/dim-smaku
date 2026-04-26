<script lang="ts">
	import { Save } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { PublicationForm } from '$lib';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();

	const publicationTypes = [
		{ value: 'recipe', label: 'рецепт' },
		{ value: 'article', label: 'статтю' },
		{ value: 'guide', label: 'пораду' }
	];

	const selectedTypeLabel = $derived(
		publicationTypes.find((f) => f.value === data.selectedType)?.label
	);
</script>

{#snippet header()}
	<input type="hidden" name="publication_type" value={data.selectedType} />
	<div class="flex items-center justify-between">
		<h1 class="mb-2 flex items-center gap-3 text-3xl font-bold">
			Редагувати {selectedTypeLabel}
		</h1>
		<Button type="submit">
			<Save />
			Зберегти
		</Button>
	</div>
{/snippet}

<PublicationForm
	{header}
	initialTitle={data.publication.title}
	initialImageUrl={data.publication.image_url ?? ''}
	initialImageAlt={data.publication.image_alt ?? ''}
	initialDescription={data.publication.description}
	initialContent={data.publication.md_content ?? ''}
	initialTags={data.publication.tags ?? []}
/>
