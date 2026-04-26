<script lang="ts">
	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import { cn } from '$lib/utils';
	import { Heart } from '@lucide/svelte';
	interface Props {
		id: string;
		title: string;
		description: string;
		imageUrl: string;
		imageAlt: string;
		tags?: string[];
		type: 'recipe' | 'article' | 'guide';
		isFavorite?: boolean;
		isAuthenticated?: boolean;
	}
	let {
		id,
		title,
		description,
		imageUrl,
		imageAlt,
		tags = [],
		type,
		isFavorite = false,
		isAuthenticated = false
	}: Props = $props();
	let loading = $state(false);

	const toggleFavorite = async (e: Event) => {
		e.preventDefault();
		e.stopPropagation();
		loading = true;

		const formData = new FormData();
		formData.append('id', id);
		formData.append('type', type);

		try {
			const response = await fetch('/toggleFavorite', {
				method: 'POST',
				body: formData
			});

			if (!response.ok) {
				return;
			}

			const result: { isFavorite: boolean } = await response.json();
			isFavorite = result.isFavorite;
		} finally {
			loading = false;
		}
	};
</script>

<a
	href={type === 'recipe'
		? `/recipes/${id}`
		: type === 'article'
			? `/articles/${id}`
			: `/guides/${id}`}
>
	<Card.Root
		class={cn(
			'overflow-hidden border-border/70 bg-card/95 shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl',
			imageUrl && 'pt-0'
		)}
	>
		{#if imageUrl}
			<img src={imageUrl} alt={imageAlt} class="h-48 w-full object-cover" loading="lazy" />
		{/if}
		<Card.Header class="flex items-start justify-between gap-2">
			<Card.Title class="font-serif text-xl leading-snug">{title}</Card.Title>
			{#if isAuthenticated}
				<button
					onclick={toggleFavorite}
					disabled={loading}
					class={cn('transition-colors', isFavorite && 'text-red-500')}
					aria-label="Додати в улюблені"
				>
					<Heart fill={isFavorite ? 'currentColor' : 'none'} />
				</button>
			{/if}
		</Card.Header>
		<Card.Content>
			<Card.Description class="text-sm leading-relaxed text-muted-foreground sm:text-base">
				{description}
			</Card.Description>
			{#if tags.length > 0}
				<div class="mt-3 flex flex-wrap gap-2">
					{#each tags.slice(0, 4) as tag}
						<Badge variant="secondary">
							#{tag}
						</Badge>
					{/each}
				</div>
			{/if}
		</Card.Content>
	</Card.Root>
</a>
