import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '$env/dynamic/private';
import { sql } from './db';
import type { Cookies } from '@sveltejs/kit';

export const REFRESH_TOKEN_MAX_AGE = 30 * 24 * 60 * 60; // 30 days in seconds
export const ACCESS_TOKEN_MAX_AGE = 60 * 60; // 1 hour in seconds

export type AuthUser = {
	userId: number;
	username: string;
	isAdmin: boolean;
	iat?: number;
	exp?: number;
};

export function generateRefreshToken(): string {
	return crypto.randomBytes(64).toString('hex');
}

export function hashToken(token: string): string {
	return crypto.createHash('sha256').update(token).digest('hex');
}

export function createAccessToken(user: Pick<AuthUser, 'userId' | 'username' | 'isAdmin'>): string {
	return jwt.sign(
		{ userId: user.userId, username: user.username, isAdmin: user.isAdmin },
		env.JWT_SECRET,
		{ expiresIn: '1h' }
	);
}

export function verifyAccessToken(token: string): AuthUser | null {
	try {
		const decoded = jwt.verify(token, env.JWT_SECRET);
		if (typeof decoded === 'object' && 'userId' in decoded && 'username' in decoded) {
			return {
				userId: decoded.userId as number,
				username: decoded.username as string,
				isAdmin: (decoded.isAdmin as boolean) ?? false,
				iat: decoded.iat,
				exp: decoded.exp
			};
		}
		return null;
	} catch {
		return null;
	}
}

export async function storeRefreshToken({
	userId,
	token,
	familyId,
	userAgent,
	ipAddress
}: {
	userId: number;
	token: string;
	familyId?: string;
	userAgent?: string | null;
	ipAddress?: string | null;
}): Promise<{ id: number; token_family: string }> {
	const tokenHash = hashToken(token);
	const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE * 1000);

	let rows;
	if (familyId) {
		rows = await sql`
			INSERT INTO refresh_tokens (user_id, token_hash, token_family, expires_at, user_agent, ip_address)
			VALUES (${userId}, ${tokenHash}, ${familyId}::uuid, ${expiresAt.toISOString()}, ${userAgent ?? null}, ${ipAddress ?? null})
			RETURNING id, token_family::text AS token_family
		`;
	} else {
		rows = await sql`
			INSERT INTO refresh_tokens (user_id, token_hash, expires_at, user_agent, ip_address)
			VALUES (${userId}, ${tokenHash}, ${expiresAt.toISOString()}, ${userAgent ?? null}, ${ipAddress ?? null})
			RETURNING id, token_family::text AS token_family
		`;
	}

	return rows[0] as { id: number; token_family: string };
}

export async function revokeRefreshToken(token: string): Promise<void> {
	const tokenHash = hashToken(token);
	await sql`
		UPDATE refresh_tokens
		SET revoked_at = now()
		WHERE token_hash = ${tokenHash} AND revoked_at IS NULL
	`;
}

export async function revokeTokenFamily(tokenFamily: string): Promise<void> {
	await sql`
		UPDATE refresh_tokens
		SET revoked_at = now()
		WHERE token_family = ${tokenFamily}::uuid AND revoked_at IS NULL
	`;
}

export function setTokenCookies(
	cookies: Cookies,
	{ accessToken, refreshToken }: { accessToken: string; refreshToken: string }
): void {
	cookies.set('access_token', accessToken, {
		path: '/',
		httpOnly: true,
		secure: true,
		sameSite: 'lax',
		maxAge: ACCESS_TOKEN_MAX_AGE
	});
	cookies.set('refresh_token', refreshToken, {
		path: '/',
		httpOnly: true,
		secure: true,
		sameSite: 'lax',
		maxAge: REFRESH_TOKEN_MAX_AGE
	});
}

export function clearTokenCookies(cookies: Cookies): void {
	cookies.delete('access_token', { path: '/' });
	cookies.delete('refresh_token', { path: '/' });
}