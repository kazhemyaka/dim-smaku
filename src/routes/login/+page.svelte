<script lang="ts">
	import { LoginForm } from '$lib';
	const { form } = $props();
</script>

<div
	class="absolute inset-0 -z-10 bg-[url('/src/lib/assets/login-register-bg.svg')] bg-cover bg-center"
></div>
<main class="flex flex-1 items-center justify-center px-4">
	<LoginForm {form} />
</main>
