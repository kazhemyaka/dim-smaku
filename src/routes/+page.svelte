<script lang="ts">
	import { Hero, RecipeArticleCard } from '$lib';
	import heroImage from '$lib/assets/hero.png';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();
	const favoriteRecipes = $derived(data.favoriteIds?.recipes ?? []);
	const favoriteArticles = $derived(data.favoriteIds?.articles ?? []);
	const favoriteGuides = $derived(data.favoriteIds?.guides ?? []);
</script>

<main>
	<Hero
		title="Смачні ідеї на щодень: рецепти, статті та натхнення"
		description="Збираємо прості рецепти, корисні лайфхаки та огляди продуктів, щоб готувати вдома було швидко,
			цікаво і смачно."
		imageUrl={heroImage}
		{...!data.isAuthenticated && {
			buttonText: 'Приєднатися до спільноти',
			buttonLink: '/register'
		}}
	/>
	<section class="container mx-auto flex flex-col gap-8 py-12">
		<h2 class="font-serif text-3xl text-foreground sm:text-4xl">Найновіші рецепти</h2>
		<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.recipes as recipe}
				<RecipeArticleCard
					id={recipe.id}
					title={recipe.title}
					description={recipe.description}
					imageUrl={recipe.image_url || ''}
					imageAlt={recipe.image_alt || ''}
					tags={recipe.tags || []}
					type="recipe"
					isFavorite={favoriteRecipes.includes(recipe.id)}
					isAuthenticated={data.isAuthenticated}
				/>
			{/each}
		</div>
	</section>
	<section class="container mx-auto flex flex-col gap-8 py-12">
		<h2 class="font-serif text-3xl text-foreground sm:text-4xl">Останні статті</h2>
		<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.articles as article}
				<RecipeArticleCard
					id={article.id}
					title={article.title}
					description={article.description}
					imageUrl={article.image_url || ''}
					imageAlt={article.image_alt || ''}
					tags={article.tags || []}
					type="article"
					isFavorite={favoriteArticles.includes(article.id)}
					isAuthenticated={data.isAuthenticated}
				/>
			{/each}
		</div>
	</section>
	<section class="container mx-auto flex flex-col gap-8 py-12">
		<h2 class="font-serif text-3xl text-foreground sm:text-4xl">Корисні поради</h2>
		<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.guides as guide}
				<RecipeArticleCard
					id={guide.id}
					title={guide.title}
					description={guide.description}
					imageUrl={guide.image_url || ''}
					imageAlt={guide.image_alt || ''}
					tags={guide.tags || []}
					type="guide"
					isFavorite={favoriteGuides.includes(guide.id)}
					isAuthenticated={data.isAuthenticated}
				/>
			{/each}
		</div>
	</section>
</main>
