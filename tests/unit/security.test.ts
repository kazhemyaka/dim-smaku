import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RequestEvent } from '@sveltejs/kit';

const mocks = vi.hoisted(() => ({
	verifyAccessToken: vi.fn(),
	hashToken: vi.fn(),
	generateRefreshToken: vi.fn(() => 'new-refresh-token'),
	createAccessToken: vi.fn(() => 'new-access-token'),
	storeRefreshToken: vi.fn(),
	revokeTokenFamily: vi.fn(),
	setTokenCookies: vi.fn(),
	clearTokenCookies: vi.fn(),
	sql: vi.fn()
}));

vi.mock('$lib/server/auth', () => ({
	verifyAccessToken: mocks.verifyAccessToken,
	hashToken: mocks.hashToken,
	generateRefreshToken: mocks.generateRefreshToken,
	createAccessToken: mocks.createAccessToken,
	storeRefreshToken: mocks.storeRefreshToken,
	revokeTokenFamily: mocks.revokeTokenFamily,
	setTokenCookies: mocks.setTokenCookies,
	clearTokenCookies: mocks.clearTokenCookies
}));

vi.mock('$lib/server/db', () => ({
	sql: mocks.sql
}));

describe('auth middleware', () => {
	afterEach(() => {
		vi.resetModules();
		vi.clearAllMocks();
		mocks.verifyAccessToken.mockReset();
		mocks.hashToken.mockReset();
		mocks.generateRefreshToken.mockClear();
		mocks.createAccessToken.mockClear();
		mocks.storeRefreshToken.mockReset();
		mocks.revokeTokenFamily.mockReset();
		mocks.setTokenCookies.mockClear();
		mocks.clearTokenCookies.mockClear();
		mocks.sql.mockReset();
	});

	it('allows authenticated access, forbids guests, and blocks non-admins', async () => {
		const { requireAuth, requireAdmin, requireGuest } =
			await import('../../src/lib/server/authMiddleware');

		expect(
			requireAuth({ user: { userId: 1, username: 'marta', isAdmin: false } } as App.Locals)
		).toEqual({
			userId: 1,
			username: 'marta',
			isAdmin: false
		});

		expect(() => requireAuth({ user: null } as App.Locals)).toThrow();
		expect(() =>
			requireAdmin({ user: { userId: 1, username: 'marta', isAdmin: false } } as App.Locals)
		).toThrow();
		expect(() =>
			requireGuest({ user: { userId: 1, username: 'marta', isAdmin: false } } as App.Locals)
		).toThrow();
	});
});

describe('hooks.server handle', () => {
	afterEach(() => {
		vi.resetModules();
		vi.clearAllMocks();
		mocks.verifyAccessToken.mockReset();
		mocks.hashToken.mockReset();
		mocks.generateRefreshToken.mockClear();
		mocks.createAccessToken.mockClear();
		mocks.storeRefreshToken.mockReset();
		mocks.revokeTokenFamily.mockReset();
		mocks.setTokenCookies.mockClear();
		mocks.clearTokenCookies.mockClear();
		mocks.sql.mockReset();
	});

	it('accepts a valid access token without refreshing', async () => {
		mocks.verifyAccessToken.mockReturnValue({
			userId: 5,
			username: 'marta',
			isAdmin: true
		});

		const { handle } = await import('../../src/hooks.server');
		const event = {
			cookies: {
				get: vi.fn((name: string) => (name === 'access_token' ? 'access' : undefined)),
				delete: vi.fn(),
				set: vi.fn()
			},
			locals: { user: null },
			request: { headers: new Headers({ 'user-agent': 'Vitest' }) },
			getClientAddress: () => '127.0.0.1'
		} as never;

		const response = await handle({
			event,
			resolve: async (resolvedEvent: RequestEvent) => ({
				status: 200,
				body: resolvedEvent.locals.user
			})
		} as never);

		expect(response.status).toBe(200);
		expect(response.body).toEqual({ userId: 5, username: 'marta', isAdmin: true });
		expect(mocks.clearTokenCookies).not.toHaveBeenCalled();
	});

	it('rotates refresh tokens when access token is missing or invalid', async () => {
		mocks.verifyAccessToken.mockReturnValue(null);
		mocks.hashToken.mockReturnValue('hashed-refresh');
		mocks.sql
			.mockResolvedValueOnce([
				{
					id: 17,
					user_id: 9,
					token_family: 'family-1',
					expires_at: new Date(Date.now() + 60_000).toISOString(),
					revoked_at: null,
					username: 'marta',
					is_admin: false
				}
			])
			.mockResolvedValueOnce([]);
		mocks.storeRefreshToken.mockResolvedValueOnce({ id: 18, token_family: 'family-1' });

		const { handle } = await import('../../src/hooks.server');
		const event = {
			cookies: {
				get: vi.fn((name: string) => {
					if (name === 'access_token') return 'expired-access';
					if (name === 'refresh_token') return 'refresh-token';
					return undefined;
				}),
				delete: vi.fn(),
				set: vi.fn()
			},
			locals: { user: null },
			request: { headers: new Headers({ 'user-agent': 'Vitest' }) },
			getClientAddress: () => '127.0.0.1'
		} as never;

		const response = await handle({
			event,
			resolve: async (resolvedEvent: RequestEvent) => ({
				status: 200,
				body: resolvedEvent.locals.user
			})
		} as never);

		expect(response.status).toBe(200);
		expect(response.body).toEqual({ userId: 9, username: 'marta', isAdmin: false });
		expect(mocks.generateRefreshToken).toHaveBeenCalledTimes(1);
		expect(mocks.storeRefreshToken).toHaveBeenCalledWith(
			expect.objectContaining({ userId: 9, familyId: 'family-1' })
		);
		expect(mocks.setTokenCookies).toHaveBeenCalledTimes(1);
		expect(mocks.sql).toHaveBeenCalled();
	});
});
