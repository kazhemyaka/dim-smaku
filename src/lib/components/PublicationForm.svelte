<script lang="ts">
	import { Carta, MarkdownEditor } from 'carta-md';
	import 'carta-md/default.css';
	import DOMPurify from 'isomorphic-dompurify';
	import Input from '$lib/components/ui/input/input.svelte';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import { X } from '@lucide/svelte';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import type { Snippet } from 'svelte';

	const {
		initialTitle = '',
		initialImageUrl = '',
		initialImageAlt = '',
		initialDescription = '',
		initialContent = '',
		initialTags = [],
		header
	}: {
		initialTitle?: string;
		initialImageUrl?: string;
		initialImageAlt?: string;
		initialDescription?: string;
		initialContent?: string;
		initialTags?: string[];
		header: Snippet;
	} = $props();

	const carta = new Carta({ sanitizer: DOMPurify.sanitize });
	const imageRegex = String.raw`https?:\/\/.+\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$`;

	let content = $derived(initialContent);
	let tagInput = $state('');
	let tags = $derived<string[]>(initialTags);

	const addTag = (rawTag: string) => {
		const normalized = rawTag.trim().toLowerCase();
		if (!normalized || tags.includes(normalized) || normalized.length > 30) return;
		tags = [...tags, normalized];
	};

	const removeTag = (tagToRemove: string) => {
		tags = tags.filter((tag) => tag !== tagToRemove);
	};

	const handleTagKeyDown = (event: KeyboardEvent) => {
		if (event.key === 'Enter' || event.key === ',') {
			event.preventDefault();
			addTag(tagInput);
			tagInput = '';
		}
	};

	const handleTagBlur = () => {
		addTag(tagInput);
		tagInput = '';
	};
</script>

<div class="container mx-auto flex flex-col gap-6 py-8">
	<form method="POST" class="flex flex-col gap-2">
		{@render header()}

		<Input
			placeholder="Назва"
			name="title"
			class="py-6 font-serif text-2xl! font-bold"
			value={initialTitle}
			required
			minlength={3}
		/>
		<Input
			placeholder="Посилання на зображення"
			name="image_url"
			value={initialImageUrl}
			pattern={imageRegex}
		/>
		<Input placeholder="Опис зображення (alt-текст)" name="image_alt" value={initialImageAlt} />
		<Textarea placeholder="Короткий опис" name="description" value={initialDescription} required />

		<div class="flex flex-col gap-2">
			<label for="tags" class="text-sm font-medium">Теги</label>
			<Input
				id="tags"
				placeholder="Введи тег і натисни Enter (напр. швидко, сніданок, веганське)"
				bind:value={tagInput}
				onkeydown={handleTagKeyDown}
				onblur={handleTagBlur}
			/>
			<input type="hidden" name="tags" value={JSON.stringify(tags)} />

			{#if tags.length > 0}
				<div class="flex flex-wrap gap-2 pt-1">
					{#each tags as tag}
						<Badge variant="secondary" class="flex items-center gap-2 py-3 text-sm">
							#{tag}
							<button
								type="button"
								onclick={() => removeTag(tag)}
								class="cursor-pointer rounded p-0.5 transition-all hover:bg-background/80"
								aria-label={`Видалити тег ${tag}`}
							>
								<X size={12} />
							</button>
						</Badge>
					{/each}
				</div>
			{/if}
		</div>

		<MarkdownEditor
			{carta}
			theme="default"
			bind:value={content}
			textarea={{ name: 'md_content', required: true }}
		/>
	</form>
</div>
