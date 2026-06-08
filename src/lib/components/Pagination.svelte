<script lang="ts">
	import * as Button from '$lib/components/ui/button';
	import { getPaginationItems } from '$lib/pagination';

	type PageItem = number | 'ellipsis';

	interface Props {
		page: number;
		totalPages: number;
		getHref: (page: number) => string;
	}

	const { page, totalPages, getHref }: Props = $props();

	const visiblePages = $derived.by((): PageItem[] => getPaginationItems(page, totalPages));
</script>

{#if totalPages > 1}
	<nav
		aria-label="Пагінація"
		class="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
	>
		<p class="text-sm text-muted-foreground">
			Сторінка {page} з {totalPages}
		</p>

		<div class="flex flex-wrap items-center gap-2">
			<Button.Button
				variant="outline"
				size="sm"
				href={page > 1 ? getHref(page - 1) : undefined}
				disabled={page === 1}
			>
				Попередня
			</Button.Button>

			{#each visiblePages as item}
				{#if item === 'ellipsis'}
					<span class="px-2 text-sm text-muted-foreground">…</span>
				{:else}
					<Button.Button
						variant={item === page ? 'default' : 'outline'}
						size="sm"
						href={getHref(item)}
						aria-current={item === page ? 'page' : undefined}
					>
						{item}
					</Button.Button>
				{/if}
			{/each}

			<Button.Button
				variant="outline"
				size="sm"
				href={page < totalPages ? getHref(page + 1) : undefined}
				disabled={page === totalPages}
			>
				Наступна
			</Button.Button>
		</div>
	</nav>
{/if}
