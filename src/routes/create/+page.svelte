<script lang="ts">
	import { Plus } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import { PublicationForm } from '$lib';

	const publicationTypes = [
		{ value: 'recipe', label: 'рецепт' },
		{ value: 'article', label: 'статтю' },
		{ value: 'guide', label: 'пораду' }
	];

	let selectedType = $state('recipe');
	const selectedTypeLabel = $derived(publicationTypes.find((f) => f.value === selectedType)?.label);
	const title = $derived(() => {
		switch (selectedType) {
			case 'recipe':
				return 'Cтворити новий';
			case 'article':
				return 'Створити нову';
			case 'guide':
				return 'Створити нову';
		}
	});
</script>

{#snippet header()}
	<div class="flex flex-wrap items-center justify-between gap-3">
		<h1 class="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
			{title()}
			<Select.Root type="single" bind:value={selectedType} name="publication_type">
				<Select.Trigger class="py-4 text-2xl sm:py-6 sm:text-3xl">
					{selectedTypeLabel}
				</Select.Trigger>
				<Select.Content>
					<Select.Group>
						{#each publicationTypes as { value, label }}
							<Select.Item {value}>
								{label}
							</Select.Item>
						{/each}
					</Select.Group>
				</Select.Content>
			</Select.Root>
		</h1>
		<Button type="submit" class="shrink-0">
			<Plus />
			Створити
		</Button>
	</div>
{/snippet}

<PublicationForm {header} />
