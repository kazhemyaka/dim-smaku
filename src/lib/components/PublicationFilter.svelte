<script lang="ts">
	import * as Input from '$lib/components/ui/input';
	import * as Select from '$lib/components/ui/select';
	import * as Button from '$lib/components/ui/button';
	import * as Label from '$lib/components/ui/label';

	const {
		filters,
		tags,
		itemCount
	}: {
		filters: { q: string; tag: string; sort: string };
		tags: Array<{ slug: string; name: string }>;
		itemCount: number;
	} = $props();

	let visible = $state(false);
	let selectedTag = $derived(filters.tag || 'all');
	let selectedSort = $derived(filters.sort || 'newest');
</script>

<div class="flex justify-end">
	<Button.Button onclick={() => (visible = !visible)}>
		{visible ? 'Сховати фільтри' : 'Показати фільтри'}
	</Button.Button>
</div>

{#if visible}
	<form
		method="GET"
		class="w-full grid grid-cols-1 gap-4 rounded-lg border bg-card p-4 md:grid-cols-4 md:items-end"
	>
		<div class="flex flex-col gap-1 md:col-span-2">
			<Label.Label for="q">Пошук</Label.Label>
			<Input.Input
				id="q"
				name="q"
				type="text"
				placeholder="Назва публікації"
				value={filters.q}
				class="w-full"
			/>
		</div>
		<div class="flex flex-col gap-1">
			<Label.Label for="tag">Тег</Label.Label>
			<Select.Root name="tag" type="single" bind:value={selectedTag}>
				<Select.SelectTrigger class="w-full">
					{#if selectedTag === 'all'}
						Усі теги
					{:else}
						{tags.find((tag) => tag.slug === selectedTag)?.name || 'Усі теги'}
					{/if}
				</Select.SelectTrigger>
				<Select.SelectContent>
					<Select.SelectItem value="all">Усі теги</Select.SelectItem>
					{#each tags as tag}
						<Select.SelectItem value={tag.slug}>{tag.name}</Select.SelectItem>
					{/each}
				</Select.SelectContent>
			</Select.Root>
		</div>
		<div class="flex flex-col gap-1">
			<Label.Label for="sort">Сортування</Label.Label>
			<Select.Root name="sort" type="single" bind:value={selectedSort}>
				<Select.SelectTrigger class="w-full">
					{#if selectedSort === 'newest'}
						Спочатку новіші
					{:else if selectedSort === 'oldest'}
						Спочатку старіші
					{:else if selectedSort === 'title_asc'}
						Назва: А-Я
					{:else if selectedSort === 'title_desc'}
						Назва: Я-А
					{/if}
				</Select.SelectTrigger>
				<Select.SelectContent>
					<Select.SelectItem value="newest">Спочатку новіші</Select.SelectItem>
					<Select.SelectItem value="oldest">Спочатку старіші</Select.SelectItem>
					<Select.SelectItem value="title_asc">Назва: А-Я</Select.SelectItem>
					<Select.SelectItem value="title_desc">Назва: Я-А</Select.SelectItem>
				</Select.SelectContent>
			</Select.Root>
		</div>
		<div class="flex flex-wrap items-center gap-2 md:col-span-4">
			<Button.Button type="submit">Застосувати</Button.Button>
			<a
				href="?"
				class="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium transition hover:bg-muted"
				>Скинути</a
			>
			<p class="self-center text-sm text-muted-foreground">Знайдено: {itemCount}</p>
		</div>
	</form>
{/if}
