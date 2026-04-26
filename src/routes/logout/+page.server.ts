import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { revokeRefreshToken, clearTokenCookies } from '$lib/server/auth';

export const actions: Actions = {
	default: async ({ cookies }) => {
		const rawToken = cookies.get('refresh_token');
		if (rawToken) {
			await revokeRefreshToken(rawToken);
		}

		clearTokenCookies(cookies);
		throw redirect(303, '/');
	}
};