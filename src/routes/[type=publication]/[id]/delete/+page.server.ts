import type { Actions } from './$types';
import { error } from '@sveltejs/kit';
import { getPublicationByPath } from '$lib/publications';
import { sql } from '$lib/server/db';
import { requireAdmin } from '$lib/server/authMiddleware';
import { redirect } from '@sveltejs/kit';

export const actions: Actions = {
	default: async ({ locals, params }) => {
		requireAdmin(locals);

		const { type, id } = params;

		const publication = getPublicationByPath(type);
		if (!publication) throw error(404, 'Publication type not found');

		const deleted = await sql`
            DELETE FROM ${sql.unsafe(publication.table)}
            WHERE id = ${id}
            RETURNING id
        `;

		if (deleted.length === 0) {
			throw error(404, 'Publication not found');
		}

		throw redirect(303, `/${type}`);
	}
};
