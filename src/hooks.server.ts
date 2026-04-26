import type { Handle, RequestEvent } from '@sveltejs/kit';
import { sql } from '$lib/server/db';
import {
	verifyAccessToken,
	hashToken,
	generateRefreshToken,
	createAccessToken,
	storeRefreshToken,
	revokeTokenFamily,
	setTokenCookies,
	clearTokenCookies,
	REFRESH_TOKEN_MAX_AGE
} from '$lib/server/auth';

async function tryRefresh(event: RequestEvent): Promise<App.Locals['user']> {
	const rawToken = event.cookies.get('refresh_token');
	if (!rawToken) return null;

	const tokenHash = hashToken(rawToken);

	const rows = await sql`
		SELECT
			rt.id,
			rt.user_id,
			rt.token_family::text AS token_family,
			rt.expires_at,
			rt.revoked_at,
			u.username,
			u.is_admin
		FROM refresh_tokens rt
		JOIN users u ON u.id = rt.user_id
		WHERE rt.token_hash = ${tokenHash}
		LIMIT 1
	`;

	const stored = rows[0];

	if (!stored) {
		clearTokenCookies(event.cookies);
		return null;
	}

	// Token reuse detected: someone is using an already-replaced/revoked token → revoke whole family
	if (stored.revoked_at !== null) {
		await revokeTokenFamily(stored.token_family as string);
		clearTokenCookies(event.cookies);
		return null;
	}

	if (new Date(stored.expires_at as string) < new Date()) {
		clearTokenCookies(event.cookies);
		return null;
	}

	// Rotate: generate new refresh token in the same family
	const newRefreshToken = generateRefreshToken();

	const newRow = await storeRefreshToken({
		userId: stored.user_id as number,
		token: newRefreshToken,
		familyId: stored.token_family as string,
		userAgent: event.request.headers.get('user-agent'),
		ipAddress: event.getClientAddress()
	});

	// Mark old token as replaced
	await sql`
		UPDATE refresh_tokens
		SET replaced_by_id = ${newRow.id}
		WHERE id = ${stored.id as number}
	`;

	const user = {
		userId: stored.user_id as number,
		username: stored.username as string,
		isAdmin: stored.is_admin as boolean
	};

	setTokenCookies(event.cookies, {
		accessToken: createAccessToken(user),
		refreshToken: newRefreshToken
	});

	return user;
}

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = null;

	const accessToken = event.cookies.get('access_token');

	if (accessToken) {
		const user = verifyAccessToken(accessToken);
		if (user) {
			event.locals.user = user;
		} else {
			event.cookies.delete('access_token', { path: '/' });
			event.locals.user = await tryRefresh(event);
		}
	} else {
		event.locals.user = await tryRefresh(event);
	}

	return resolve(event);
};