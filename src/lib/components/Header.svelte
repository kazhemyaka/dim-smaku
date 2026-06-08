<script lang="ts">
	import { onMount } from 'svelte';
	import Button from './ui/button/button.svelte';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import {
		Cloud,
		CloudFog,
		CloudLightning,
		CloudRain,
		CloudSnow,
		Menu,
		MoonStar,
		Plus,
		SunMedium,
		User,
		X
	} from '@lucide/svelte';

	interface Props {
		isAuthenticated: boolean;
		isAdmin: boolean;
		userName?: string;
	}

	const { isAuthenticated, isAdmin, userName }: Props = $props();

	let menuOpen = $state(false);

	type WeatherState = {
		temperature: number;
		weatherCode: number;
		isDay: boolean;
	};

	let weather = $state<WeatherState | null>(null);
	let weatherError = $state(false);
	const WeatherIcon = $derived.by(() =>
		weather ? getWeatherIcon(weather.weatherCode, weather.isDay) : null
	);

	const getWeatherIcon = (code: number, isDay: boolean) => {
		if (code === 0) return isDay ? SunMedium : MoonStar;
		if ([1, 2].includes(code)) return SunMedium;
		if (code === 3) return Cloud;
		if ([45, 48].includes(code)) return CloudFog;
		if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return CloudRain;
		if ([71, 73, 75, 77, 85, 86].includes(code)) return CloudSnow;
		if ([95, 96, 99].includes(code)) return CloudLightning;

		return Cloud;
	};

	onMount(() => {
		if (!('geolocation' in navigator)) {
			weatherError = true;
			return;
		}

		navigator.geolocation.getCurrentPosition(
			async ({ coords }) => {
				try {
					const response = await fetch(
						`https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current=temperature_2m,weather_code,is_day&temperature_unit=celsius&timezone=auto`
					);

					if (!response.ok) {
						weatherError = true;
						return;
					}

					const data = await response.json();
					const current = data?.current;

					if (
						typeof current?.temperature_2m !== 'number' ||
						typeof current?.weather_code !== 'number' ||
						typeof current?.is_day !== 'number'
					) {
						weatherError = true;
						return;
					}

					weather = {
						temperature: Math.round(current.temperature_2m),
						weatherCode: current.weather_code,
						isDay: current.is_day === 1
					};
				} catch {
					weatherError = true;
				}
			},
			() => {
				weatherError = true;
			},
			{ enableHighAccuracy: false, timeout: 5000, maximumAge: 30 * 60 * 1000 }
		);
	});
</script>

<header class="relative container mx-auto py-4">
	<div class="flex items-center justify-between gap-4">
		<a href="/" class="font-serif text-2xl font-bold">Дім Смаку</a>
		<div class="flex items-center gap-4">
			{#if weather}
				<div
					class="flex items-center gap-2 rounded-full border border-border/70 bg-background/90 px-3 py-1 text-sm text-muted-foreground shadow-sm backdrop-blur"
				>
					{#if WeatherIcon}
						<WeatherIcon class="size-4" aria-hidden="true" />
					{/if}
					<span>{weather.temperature}°</span>
				</div>
			{:else if !weatherError}
				<div
					class="h-7 w-16 animate-pulse rounded-full border border-border/70 bg-muted/70"
					aria-hidden="true"
				></div>
			{/if}

			<nav class="hidden items-center gap-4 md:flex">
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

			<button
				class="rounded-md p-2 md:hidden"
				onclick={() => (menuOpen = !menuOpen)}
				aria-label={menuOpen ? 'Закрити меню' : 'Відкрити меню'}
				aria-expanded={menuOpen}
			>
				{#if menuOpen}
					<X class="size-5" />
				{:else}
					<Menu class="size-5" />
				{/if}
			</button>
		</div>
	</div>

	{#if menuOpen}
		<nav
			class="absolute left-0 right-0 top-full z-50 flex flex-col gap-3 border-b border-border bg-background px-4 py-4 shadow-lg md:hidden"
		>
			<a href="/recipes" onclick={() => (menuOpen = false)}>Рецепти</a>
			<a href="/articles" onclick={() => (menuOpen = false)}>Статті</a>
			<a href="/guides" onclick={() => (menuOpen = false)}>Поради</a>
			<a href="/tags" onclick={() => (menuOpen = false)}>Теги</a>
			<div class="flex flex-col gap-2 pt-1">
				{#if !isAuthenticated}
					<Button href="/login" variant="secondary" onclick={() => (menuOpen = false)}>Вхід</Button>
					<Button href="/register" onclick={() => (menuOpen = false)}>Реєстрація</Button>
				{:else}
					{#if isAdmin}
						<Button href="/create" variant="secondary" onclick={() => (menuOpen = false)}>
							<Plus /> Створити публікацію
						</Button>
					{/if}
					<a href="/favorites" onclick={() => (menuOpen = false)}>Улюблені</a>
					<form method="POST" action="/logout">
						<button type="submit" class="cursor-pointer text-left">Вихід</button>
					</form>
				{/if}
			</div>
		</nav>
	{/if}
</header>
