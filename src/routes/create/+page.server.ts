import { sql } from '$lib/server/db';
import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { getPublicationPathBySingular } from '$lib/publications';
import { parseTags, publicationTagConfig, syncPublicationTags } from '$lib/server/publications';
import { requireAdmin } from '$lib/server/authMiddleware';

export const load: PageServerLoad = async ({ locals }) => {
	requireAdmin(locals);
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const user = requireAdmin(locals);

		const form = await request.formData();
		const title = String(form.get('title') ?? '').trim();
		const description = String(form.get('description') ?? '').trim();
		const md_content = String(form.get('md_content') ?? '');
		const image_url = String(form.get('image_url') ?? '').trim();
		const image_alt = String(form.get('image_alt') ?? '').trim();
		const parsedTags = parseTags(form.get('tags'));
		const publication_type = String(form.get('publication_type') ?? '')
			.trim()
			.toLowerCase();
		const path = getPublicationPathBySingular(publication_type);
		const tagConfig = publicationTagConfig[publication_type as keyof typeof publicationTagConfig];

		if (!path || !tagConfig) {
			return fail(400, { error: 'Невірний тип публікації' });
		}

		if (title.length < 3) {
			return fail(400, { error: 'Назва має містити щонайменше 3 символи' });
		}

		if (!description) {
			return fail(400, { error: 'Опис не може бути порожнім' });
		}

		if (!md_content.trim()) {
			return fail(400, { error: 'Зміст публікації не може бути порожнім' });
		}

		const imageUrlPattern = /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i;
		if (image_url && !imageUrlPattern.test(image_url)) {
			return fail(400, { error: 'Невірний формат URL зображення' });
		}

		const create = await sql`
      		INSERT INTO ${sql.unsafe(path)} (title, description, md_content, author_id, image_url, image_alt)
      		VALUES (${title}, ${description}, ${md_content}, ${user.userId}, ${image_url || null}, ${image_alt || null})
      		RETURNING id
     	`;

		if (create.length > 0) {
			const publicationId = String(create[0].id);

			try {
				await syncPublicationTags(
					publication_type as keyof typeof publicationTagConfig,
					publicationId,
					parsedTags
				);
			} catch {
				// If tag insertion fails, keep created publication and continue.
			}

			throw redirect(303, `/${path}/${publicationId}`);
		} else {
			return fail(500, {
				error: 'Не вдалося створити публікацію. Спробуйте ще раз.'
			});
		}
	}
};
