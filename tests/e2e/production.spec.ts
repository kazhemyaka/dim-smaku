import { expect, test } from '@playwright/test';

const buildUniqueCredentials = () => {
	const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

	return {
		email: `e2e-${suffix}@example.com`,
		username: `e2e_${suffix}`,
		password: 'Secret123!'
	};
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getFirstRecipeCard = async (page: import('@playwright/test').Page) => {
	const card = page.locator('main a[href^="/recipes/"]').first();
	await expect(card).toBeVisible();

	const title = (await card.locator('[data-slot="card-title"]').textContent())?.trim();
	if (!title) {
		throw new Error('Expected the first recipe card to have a title');
	}

	return { card, title };
};

const registerUser = async (page: import('@playwright/test').Page) => {
	const credentials = buildUniqueCredentials();

	await page.goto('/register');
	await expect(page.locator('main [data-slot="card-title"]')).toHaveText('Реєстрація');
	await page.getByLabel('Email').fill(credentials.email);
	await page.getByLabel("Ім'я користувача").fill(credentials.username);
	await page.getByLabel('Пароль').fill(credentials.password);
	await page.locator('main form').getByRole('button', { name: 'Реєстрація' }).click();

	await expect(page).toHaveURL('/');
	await expect(page.getByRole('button', { name: credentials.username })).toBeVisible();

	return credentials;
};

test('guest can browse the homepage and open a publication detail page', async ({ page }) => {
	await page.goto('/');

	await expect(
		page.getByRole('heading', {
			name: 'Смачні ідеї на щодень: рецепти, статті та натхнення'
		})
	).toBeVisible();
	await expect(page.getByRole('link', { name: 'Приєднатися до спільноти' })).toBeVisible();

	const { card, title } = await getFirstRecipeCard(page);
	await card.click();

	await expect(page).toHaveURL(/\/recipes\/\d+$/);
	await expect(page.getByRole('heading', { name: title })).toBeVisible();
	await expect(page.locator('section.prose')).toContainText(/\S/);
});

test('article listings show cards and open a detail page', async ({ page }) => {
	await page.goto('/articles');
	await expect(page.getByRole('heading', { name: 'Статті' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Показати фільтри' })).toBeVisible();

	const articleCard = page.locator('main a[href^="/articles/"]').first();
	await expect(articleCard).toBeVisible();
	const title = (await articleCard.locator('[data-slot="card-title"]').textContent())?.trim();
	if (!title) {
		throw new Error('Expected the first article card to have a title');
	}

	await articleCard.click();

	await expect(page).toHaveURL(/\/articles\/\d+$/);
	await expect(page.getByRole('heading', { name: title })).toBeVisible();
});

test('auth pages render the expected forms and links', async ({ page }) => {
	await page.goto('/login');
	await expect(page.locator('main [data-slot="card-title"]')).toHaveText('Вхід');
	await expect(page.getByLabel("Ім'я користувача")).toBeVisible();
	await expect(page.getByLabel('Пароль')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Зареєструватися' })).toBeVisible();

	await page.goto('/register');
	await expect(page.locator('main [data-slot="card-title"]')).toHaveText('Реєстрація');
	await expect(page.getByLabel('Email')).toBeVisible();
	await expect(page.getByLabel("Ім'я користувача")).toBeVisible();
	await expect(page.getByLabel('Пароль')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Увійти' })).toBeVisible();
});

test('tag cloud links open a tag listing page', async ({ page }) => {
	await page.goto('/tags');
	await expect(page.locator('main svg')).toBeVisible();

	const firstTagLink = page.locator('main svg a[href^="/tags/"]').first();
	await expect(firstTagLink).toBeVisible();

	const tagHref = await firstTagLink.getAttribute('href');
	if (!tagHref) {
		throw new Error('Expected the first tag cloud link to have a href');
	}

	await firstTagLink.click();
	await expect(page).toHaveURL(new RegExp(`${escapeRegExp(tagHref)}$`));
	await expect(page.locator('main h1')).toContainText('Тег:');
	await expect(page.locator('main [data-slot="card-title"]').first()).toBeVisible();
});

test('a registered user can favorite an item and return through favorites', async ({ page }) => {
	await page.goto('/favorites');
	await expect(page).toHaveURL('/login');

	const credentials = await registerUser(page);
	const { card, title } = await getFirstRecipeCard(page);

	await card.click();
	await expect(page).toHaveURL(/\/recipes\/\d+$/);

	await expect(page.getByRole('button', { name: 'Додати до улюбленого' })).toBeVisible();
	const detailId = new URL(page.url()).pathname.split('/').pop();
	if (!detailId) {
		throw new Error('Expected the recipe detail URL to contain an id');
	}

	const favoriteResponse = await page.evaluate(async (currentId) => {
		const formData = new FormData();
		formData.append('type', 'recipe');
		formData.append('id', currentId);

		const response = await fetch('/toggleFavorite', {
			method: 'POST',
			body: formData
		});

		return { ok: response.ok, status: response.status };
	}, detailId);
	await expect(favoriteResponse).toEqual({ ok: true, status: 200 });

	await page.goto('/favorites');

	await expect(page).toHaveURL('/favorites');
	await expect(page.getByRole('heading', { name: 'Улюблені' })).toBeVisible();
	await expect(page.locator('main [data-slot="card-title"]').first()).toHaveText(title);

	await page.evaluate(async () => {
		await fetch('/logout', {
			method: 'POST',
			headers: {
				'content-type': 'application/x-www-form-urlencoded'
			},
			body: new URLSearchParams()
		});
	});
	await page.goto('/');
	await expect(page.getByRole('link', { name: 'Вхід' })).toBeVisible();

	await page.goto('/login');
	await expect(page.locator('main [data-slot="card-title"]')).toHaveText('Вхід');
	await page.getByLabel("Ім'я користувача").fill(credentials.username);
	await page.getByLabel('Пароль').fill(credentials.password);
	await page.locator('main form').getByRole('button', { name: 'Вхід' }).click();

	await expect(page).toHaveURL('/');
	await expect(page.getByRole('button', { name: credentials.username })).toBeVisible();

	await page.goto('/favorites');
	await expect(page.locator('main [data-slot="card-title"]').first()).toHaveText(title);
});
