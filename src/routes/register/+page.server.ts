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
		const email = String(form.get('email') ?? '').trim();
		const username = String(form.get('username') ?? '').trim();
		const password = String(form.get('password') ?? '');

		const existingUser = await sql`
            SELECT id
            FROM users
            WHERE username = ${username} OR email = ${email}
            LIMIT 1
        `;

		if (existingUser.length > 0) {
			return fail(400, {
				errors: { form: "Користувач з таким ім'ям або email вже існує" },
				values: { email, username }
			});
		}

		const passwordHash = await bcrypt.hash(password, 10);
		const result = await sql`
            INSERT INTO users (email, username, password_hash)
            VALUES (${email}, ${username}, ${passwordHash})
            RETURNING id
        `;
		const userId = result[0].id as number;

		const userPayload = { userId, username, isAdmin: false };

		const accessToken = createAccessToken(userPayload);
		const refreshToken = generateRefreshToken();

		await storeRefreshToken({
			userId,
			token: refreshToken,
			userAgent: request.headers.get('user-agent'),
			ipAddress: getClientAddress()
		});

		setTokenCookies(cookies, { accessToken, refreshToken });

		throw redirect(303, '/');
	}
};
