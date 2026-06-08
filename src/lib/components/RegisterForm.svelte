<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Card from '$lib/components/ui/card';
	import * as Field from '$lib/components/ui/field/index.js';
	import { Input } from '$lib/components/ui/input/index.js';

	type RegisterFormData = {
		errors?: {
			form?: string;
		};
		values?: {
			email?: string;
			username?: string;
			password?: string;
		};
	};

	const { form }: { form?: RegisterFormData | null } = $props();
</script>

<Card.Root class="w-full max-w-88">
	<Card.Header class="space-y-1">
		<Card.Title class="text-2xl">Реєстрація</Card.Title>
	</Card.Header>
	<Card.Content>
		<form method="POST" class="grid gap-4">
			<Field.Group>
				<Field.Field>
					<Field.Label for="email">Email</Field.Label>
					<Input
						id="email"
						placeholder="Введіть ваш email"
						required
						name="email"
						autocomplete="email"
						minlength={3}
						maxlength={50}
						value={form?.values?.email ?? ''}
					/>
				</Field.Field>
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
			<Button type="submit">Реєстрація</Button>
		</form>
	</Card.Content>
	<Card.Footer class="text-center text-sm text-muted-foreground">
		Вже є обліковий запис?&nbsp;<a href="/login" class="text-primary hover:underline">Увійти</a>
	</Card.Footer>
</Card.Root>
