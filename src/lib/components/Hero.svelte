<script lang="ts">
	import Button from './ui/button/button.svelte';
	import { Badge } from '$lib/components/ui/badge';
	import { cn } from '$lib/utils';
	import { Heart } from '@lucide/svelte';

	interface Props {
		title: string;
		description: string;
		imageUrl: string;
		buttonText?: string;
		buttonLink?: string;
		favoriteType?: 'recipe' | 'article' | 'guide';
		favoriteId?: string;
		isFavorite?: boolean;
		tags?: string[];
	}
	const {
		title,
		description,
		imageUrl,
		buttonText,
		buttonLink,
		favoriteType,
		favoriteId,
		isFavorite,
		tags = []
	}: Props = $props();

	let favoriteState = $state<boolean | undefined>(undefined);
	let isSubmitting = $state(false);

	const getFavoriteValue = () => (typeof favoriteState === 'boolean' ? favoriteState : isFavorite);

	const toggleFavorite = async (event: Event) => {
		event.preventDefault();
		const currentFavorite = getFavoriteValue();

		if (!favoriteType || !favoriteId || typeof currentFavorite !== 'boolean' || isSubmitting) {
			return;
		}

		isSubmitting = true;

		try {
			const formData = new FormData();
			formData.append('type', favoriteType);
			formData.append('id', favoriteId);

			const response = await fetch('/toggleFavorite', {
				method: 'POST',
				body: formData
			});

			if (!response.ok) return;

			const result = await response.json();
			if (typeof result?.isFavorite === 'boolean') {
				favoriteState = result.isFavorite;
			}
		} finally {
			isSubmitting = false;
		}
	};
</script>

<section class="relative isolate bg-cover bg-center" style:background-image={`url(${imageUrl})`}>
	{#if imageUrl}
		<div
			class="absolute inset-0 bg-linear-to-b from-black/55 via-black/40 to-black/60"
			aria-hidden="true"
		></div>
	{/if}
	<div
		class={cn(
			'relative z-10 container mx-auto flex flex-col items-center gap-4 py-10 text-center lg:items-start lg:text-left',
			imageUrl && 'text-white'
		)}
	>
		{#if favoriteType && favoriteId && typeof isFavorite === 'boolean'}
			<Button
				variant="outline"
				disabled={isSubmitting}
				class={cn(
					'max-w-fit shadow-none transition-opacity duration-200 hover:text-current hover:opacity-85 disabled:opacity-60',
					imageUrl && 'border-white/20 bg-white/15!',
					!imageUrl && 'border-none bg-secondary hover:bg-secondary/80'
				)}
				onclick={toggleFavorite}
			>
				<Heart
					class={cn(
						'size-4 transition-all duration-200',
						getFavoriteValue() ? 'fill-current text-red-500 opacity-100' : 'opacity-60'
					)}
				/>
				{getFavoriteValue() ? 'Улюблене' : 'Додати до улюбленого'}
			</Button>
		{/if}
		<h1 class="max-w-4xl font-serif text-4xl leading-tight text-balance sm:text-5xl lg:text-6xl">
			{title}
		</h1>
		<p class="lg:max-w-2xl">
			{description}
		</p>
		{#if tags.length > 0}
			<div class="flex flex-wrap justify-center gap-2 pt-1 lg:justify-start">
				{#each tags as tag}
					<Badge variant="secondary" class={imageUrl && 'border-white/20 bg-white/15 text-white'}>
						#{tag}
					</Badge>
				{/each}
			</div>
		{/if}
		{#if buttonText && buttonLink}
			<div class="pt-2">
				<Button href={buttonLink} size="lg" class="px-7">
					{buttonText}
				</Button>
			</div>
		{/if}
	</div>
</section>
