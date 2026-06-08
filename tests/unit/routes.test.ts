import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import type { Cookies } from '@sveltejs/kit';

const mocks = vi.hoisted(() => ({
	sql: vi.fn(),
	bcryptCompare: vi.fn(),
	bcryptHash: vi.fn(),
	requireGuest: vi.fn(),
	createAccessToken: vi.fn(() => 'access-token'),
	generateRefreshToken: vi.fn(() => 'refresh-token'),
	storeRefreshToken: vi.fn(),
	setTokenCookies: vi.fn(),
	revokeRefreshToken: vi.fn(),
	clearTokenCookies: vi.fn()
}));

vi.mock('$lib/server/db', () => ({
	sql: mocks.sql
}));

vi.mock('bcrypt', () => ({
	default: {
		compare: mocks.bcryptCompare,
		hash: mocks.bcryptHash
	}
}));

vi.mock('$lib/server/authMiddleware', () => ({
	requireGuest: mocks.requireGuest
}));

vi.mock('$lib/server/auth', () => ({
	createAccessToken: mocks.createAccessToken,
	generateRefreshToken: mocks.generateRefreshToken,
	storeRefreshToken: mocks.storeRefreshToken,
	setTokenCookies: mocks.setTokenCookies,
	revokeRefreshToken: mocks.revokeRefreshToken,
	clearTokenCookies: mocks.clearTokenCookies
}));

const buildRequest = (formData: Record<string, string>) =>
	({
		formData: vi.fn(async () => {
			const entries = Object.entries(formData);
			return {
				get: (key: string) => entries.find(([entryKey]) => entryKey === key)?.[1] ?? null
			} as FormData;
		}),
		headers: new Headers({ 'user-agent': 'Vitest' })
	}) as unknown as Request;

const buildCookies = () =>
	({
		get: vi.fn(),
		set: vi.fn(),
		delete: vi.fn()
	}) as unknown as Cookies;

describe('server route actions', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mocks.sql.mockReset();
		mocks.bcryptCompare.mockReset();
		mocks.bcryptHash.mockReset();
		mocks.requireGuest.mockReset();
		mocks.createAccessToken.mockClear();
		mocks.generateRefreshToken.mockClear();
		mocks.storeRefreshToken.mockReset();
		mocks.setTokenCookies.mockClear();
		mocks.revokeRefreshToken.mockReset();
		mocks.clearTokenCookies.mockClear();
	});

	afterEach(() => {
		vi.resetModules();
	});

	it('logs in a valid user and sets cookies', async () => {
		mocks.sql.mockResolvedValueOnce([
			{ id: 4, username: 'marta', password_hash: 'hash', is_admin: true }
		]);
		mocks.bcryptCompare.mockResolvedValueOnce(true);
		mocks.storeRefreshToken.mockResolvedValueOnce({ id: 11, token_family: 'family-1' });

		const { actions } = await import('../../src/routes/login/+page.server');
		await expect(
			actions.default({
				request: buildRequest({ username: 'marta', password: 'secret123' }),
				cookies: buildCookies(),
				getClientAddress: () => '127.0.0.1'
			} as never)
		).rejects.toMatchObject({ status: 303, location: '/' });

		expect(mocks.createAccessToken).toHaveBeenCalledWith({
			userId: 4,
			username: 'marta',
			isAdmin: true
		});
		expect(mocks.generateRefreshToken).toHaveBeenCalledTimes(1);
		expect(mocks.setTokenCookies).toHaveBeenCalledTimes(1);
	});

	it('returns a validation failure for bad login credentials', async () => {
		mocks.sql.mockResolvedValueOnce([]);

		const { actions } = await import('../../src/routes/login/+page.server');
		const result = (await actions.default({
			request: buildRequest({ username: 'marta', password: 'wrong' }),
			cookies: buildCookies(),
			getClientAddress: () => '127.0.0.1'
		} as never)) as { status: number; data: { errors: { form: string } } };

		expect(result.status).toBe(400);
		expect(result.data.errors.form).toBe('Невірні облікові дані');
		expect(mocks.bcryptCompare).not.toHaveBeenCalled();
	});

	it('registers a new user and sets cookies', async () => {
		mocks.sql.mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: 27 }]);
		mocks.bcryptHash.mockResolvedValueOnce('password-hash');
		mocks.storeRefreshToken.mockResolvedValueOnce({ id: 12, token_family: 'family-2' });

		const { actions } = await import('../../src/routes/register/+page.server');
		await expect(
			actions.default({
				request: buildRequest({
					email: 'test@example.com',
					username: 'marta',
					password: 'secret123'
				}),
				cookies: buildCookies(),
				getClientAddress: () => '127.0.0.1'
			} as never)
		).rejects.toMatchObject({ status: 303, location: '/' });

		expect(mocks.bcryptHash).toHaveBeenCalledWith('secret123', 10);
		expect(mocks.createAccessToken).toHaveBeenCalledWith({
			userId: 27,
			username: 'marta',
			isAdmin: false
		});
	});

	it('rejects duplicate registration', async () => {
		mocks.sql.mockResolvedValueOnce([{ id: 1 }]);

		const { actions } = await import('../../src/routes/register/+page.server');
		const result = (await actions.default({
			request: buildRequest({
				email: 'test@example.com',
				username: 'marta',
				password: 'secret123'
			}),
			cookies: buildCookies(),
			getClientAddress: () => '127.0.0.1'
		} as never)) as { status: number; data: { errors: { form: string } } };

		expect(result.status).toBe(400);
		expect(result.data.errors.form).toContain('вже існує');
		expect(mocks.bcryptHash).not.toHaveBeenCalled();
	});

	it('logs out the user and revokes the refresh token when present', async () => {
		const cookies = buildCookies();
		vi.mocked(cookies.get).mockReturnValue('refresh-token');

		const { actions } = await import('../../src/routes/logout/+page.server');
		await expect(actions.default({ cookies } as never)).rejects.toMatchObject({
			status: 303,
			location: '/'
		});

		expect(mocks.revokeRefreshToken).toHaveBeenCalledWith('refresh-token');
		expect(mocks.clearTokenCookies).toHaveBeenCalledWith(cookies);
	});

	it('rejects unauthorized favorite toggles', async () => {
		const { POST } = await import('../../src/routes/toggleFavorite/+server');
		const response = await POST({
			request: new Request('http://localhost/toggleFavorite', {
				method: 'POST',
				body: new FormData()
			}),
			locals: { user: null }
		} as never);

		expect(response.status).toBe(401);
		expect(await response.json()).toEqual({ message: 'Потрібна авторизація' });
	});

	it('adds a favorite when the record does not exist', async () => {
		mocks.sql.mockResolvedValueOnce([]).mockResolvedValueOnce([]);

		const body = new URLSearchParams({ type: 'recipe', id: '42' });

		const { POST } = await import('../../src/routes/toggleFavorite/+server');
		const response = await POST({
			request: new Request('http://localhost/toggleFavorite', {
				method: 'POST',
				body,
				headers: { 'content-type': 'application/x-www-form-urlencoded' }
			}),
			locals: { user: { userId: 9, username: 'marta', isAdmin: false } }
		} as never);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ success: true, isFavorite: true });
		expect(mocks.sql).toHaveBeenCalledTimes(2);
	});

	it('removes a favorite when it already exists', async () => {
		mocks.sql.mockResolvedValueOnce([{ id: 1 }]).mockResolvedValueOnce([]);

		const body = new URLSearchParams({ type: 'guide', id: '12' });

		const { POST } = await import('../../src/routes/toggleFavorite/+server');
		const response = await POST({
			request: new Request('http://localhost/toggleFavorite', {
				method: 'POST',
				body,
				headers: { 'content-type': 'application/x-www-form-urlencoded' }
			}),
			locals: { user: { userId: 9, username: 'marta', isAdmin: false } }
		} as never);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ success: true, isFavorite: false });
	});
});
