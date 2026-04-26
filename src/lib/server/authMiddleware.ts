import { redirect, error } from '@sveltejs/kit';

type User = NonNullable<App.Locals['user']>;

export const requireAuth = (locals: App.Locals): User => {
	if (!locals.user) throw redirect(303, '/login');
	return locals.user;
};

export const requireAdmin = (locals: App.Locals): User => {
	if (!locals.user) throw redirect(303, '/login');
	if (!locals.user.isAdmin) throw error(403, 'Forbidden');
	return locals.user;
};

export const requireGuest = (locals: App.Locals): void => {
	if (locals.user) throw redirect(303, '/');
};
