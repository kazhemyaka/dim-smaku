<script lang="ts">
	import Button from './ui/button/button.svelte';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import { User } from '@lucide/svelte';
	import { Plus } from '@lucide/svelte';
	interface Props {
		isAuthenticated: boolean;
		isAdmin: boolean;
		userName?: string;
	}
	const { isAuthenticated, isAdmin, userName }: Props = $props();
</script>

<header class="container mx-auto py-4">
	<div class="flex items-center justify-between">
		<a href="/" class="font-serif text-2xl font-bold">Дім Смаку</a>
		<nav class="flex items-center gap-4">
			<a href="/recipes">Рецепти</a>
			<a href="/articles">Статті</a>
			<a href="/guides">Поради</a>
			<a href="/tags">Теги</a>
			<div class="flex items-center gap-2">
				{#if !isAuthenticated}
					<Button href="/login" variant="secondary">Вхід</Button>
					<Button href="/register">Реєстрація</Button>
				{:else}
					{#if isAdmin}
						<Button href="/create" variant="secondary"><Plus /></Button>
					{/if}
					<DropdownMenu.Root>
						<DropdownMenu.Trigger>
							<Button><User /> {userName}</Button>
						</DropdownMenu.Trigger>
						<DropdownMenu.Content class="w-32" align="end">
							<a href="/favorites">
								<DropdownMenu.Item>Улюблені</DropdownMenu.Item>
							</a>
							<form method="POST" action="/logout">
								<DropdownMenu.Item>
									<button type="submit" class="w-full text-left"> Вихід </button>
								</DropdownMenu.Item>
							</form>
						</DropdownMenu.Content>
					</DropdownMenu.Root>
				{/if}
			</div>
		</nav>
	</div>
</header>
