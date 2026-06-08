<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Card from '$lib/components/ui/card';
	import * as Field from '$lib/components/ui/field/index.js';
	import { Input } from '$lib/components/ui/input/index.js';

	interface LoginFormData {
		errors?: {
			form?: string;
		};
		values?: {
			username?: string;
		};
	}

	const { form }: { form?: LoginFormData | null } = $props();
</script>

<Card.Root class="w-full max-w-88">
	<Card.Header class="space-y-1">
		<Card.Title class="text-2xl">Вхід</Card.Title>
	</Card.Header>
	<Card.Content>
		<form method="POST" class="grid gap-4">
			<Field.Group>
				<Field.Field>
					<Field.Label for="username">Ім'я користувача</Field.Label>
					<Input
						id="username"
						placeholder="Введіть ваше ім'я користувача"
						required
						name="username"
						autocomplete="username"
						minlength={3}
						maxlength={50}
						value={form?.values?.username ?? ''}
					/>
				</Field.Field>
				<Field.Field>
					<Field.Label for="password">Пароль</Field.Label>
					<Input
						id="password"
						type="password"
						placeholder="Введіть ваш пароль"
						required
						name="password"
						autocomplete="current-password"
						minlength={8}
						maxlength={128}
					/>
				</Field.Field>
			</Field.Group>
			<Field.Error>{form?.errors?.form}</Field.Error>
			<Button type="submit">Вхід</Button>
		</form>
	</Card.Content>
	<Card.Footer class="text-center text-sm text-muted-foreground">
		Немає облікового запису?&nbsp;<a href="/register" class="text-primary hover:underline"
			>Зареєструватися</a
		>
	</Card.Footer>
</Card.Root>
