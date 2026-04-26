import { isAbsolute } from 'path';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	if (locals.user) {
		return {
			isAuthenticated: true,
			isAdmin: locals.user.isAdmin,
			username: locals.user.username
		};
	} else {
		return {
			isAuthenticated: false
		};
	}
};
