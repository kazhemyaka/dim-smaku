<script lang="ts">
	import { page } from '$app/state';
	import { Frown } from '@lucide/svelte';
</script>

<section class="container mx-auto flex flex-col gap-4 py-8">
	<div class="flex items-center gap-2">
		<Frown class="text-muted-foreground" />
		<h1 class="text-3xl font-bold">Помилка: {page.status}</h1>
	</div>
	<p class="text-xl">{page.error?.message}</p>
</section>
