<script lang="ts">
	import type { PageData } from './$types';
	import { TagCloud } from '$lib';

	const { data }: { data: PageData } = $props();
</script>

<main class="tags-page">
	<TagCloud tags={data.tags} />
</main>

<style>
	.tags-page {
		flex: 1;
		min-height: 0;
		display: flex;
	}
</style>
