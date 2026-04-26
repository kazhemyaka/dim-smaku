import { fail, redirect } from '@sveltejs/kit';
import { requireGuest } from '$lib/server/authMiddleware';
import type { Actions, PageServerLoad } from './$types';
import { sql } from '$lib/server/db';
import bcrypt from 'bcrypt';
import {
	createAccessToken,
	generateRefreshToken,
	storeRefreshToken,
	setTokenCookies
} from '$lib/server/auth';

export const load: PageServerLoad = async ({ locals }) => {
	requireGuest(locals);
};

export const actions: Actions = {
	default: async ({ request, cookies, getClientAddress }) => {
		const form = await request.formData();
		const username = String(form.get('username') ?? '').trim();
		const password = String(form.get('password') ?? '');

		const rows = await sql`
            SELECT id, username, password_hash, is_admin
            FROM users
            WHERE username = ${username}
            LIMIT 1
        `;
		const user = rows[0];

		if (!user) {
			return fail(400, {
				errors: { form: 'Невірні облікові дані' },
				values: { username }
			});
		}

		const ok = await bcrypt.compare(String(password), user.password_hash as string);
		if (!ok) {
			return fail(400, {
				errors: { form: 'Невірні облікові дані' },
				values: { username }
			});
		}

		const userPayload = {
			userId: user.id as number,
			username: user.username as string,
			isAdmin: user.is_admin as boolean
		};

		const accessToken = createAccessToken(userPayload);
		const refreshToken = generateRefreshToken();

		await storeRefreshToken({
			userId: userPayload.userId,
			token: refreshToken,
			userAgent: request.headers.get('user-agent'),
			ipAddress: getClientAddress()
		});

		setTokenCookies(cookies, { accessToken, refreshToken });

		throw redirect(303, '/');
	}
};