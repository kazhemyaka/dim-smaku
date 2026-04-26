<script lang="ts">
	import './layout.css';
	import { Header, Footer } from '$lib';
	let { children, data } = $props();
</script>

<div class="grid min-h-svh grid-rows-[auto_1fr_auto]">
	<Header
		isAuthenticated={data.isAuthenticated}
		isAdmin={data.isAdmin || false}
		userName={data.username}
	/>
	<div class="flex min-h-0 flex-col">
		{@render children()}
	</div>
	<Footer />
</div>
