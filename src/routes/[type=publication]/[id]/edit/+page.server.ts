import { sql } from '$lib/server/db';
import type { Actions, PageServerLoad } from './$types';
import { fail, error, redirect } from '@sveltejs/kit';
import { getPublicationByPath } from '$lib/publications';
import { parseTags, loadPublicationTags, syncPublicationTags } from '$lib/server/publications';
import { requireAdmin } from '$lib/server/authMiddleware';

export const load: PageServerLoad = async ({ locals, params }) => {
	requireAdmin(locals);

	const publication = getPublicationByPath(params.type);
	if (!publication) throw error(404, 'Publication type not found');

	const rows = await sql`
        SELECT id, title, description, image_url, image_alt, created_at, md_content
        FROM ${sql.unsafe(publication.table)}
        WHERE id = ${params.id}
    `;

	if (!rows || rows.length === 0) {
		throw error(404, publication.detailNotFoundMessage);
	}

	rows[0].tags = await loadPublicationTags(publication.singular, params.id);

	return {
		publication: rows[0],
		selectedType: publication.singular
	};
};

export const actions: Actions = {
	default: async ({ request, locals, params }) => {
		requireAdmin(locals);

		const currentPublication = getPublicationByPath(params.type);
		if (!currentPublication) throw error(404, 'Publication type not found');

		const form = await request.formData();
		const title = String(form.get('title') ?? '').trim();
		const description = String(form.get('description') ?? '').trim();
		const mdContent = String(form.get('md_content') ?? '');
		const imageUrl = String(form.get('image_url') ?? '').trim();
		const imageAlt = String(form.get('image_alt') ?? '').trim();
		const parsedTags = parseTags(form.get('tags'));
		const publicationType = String(form.get('publication_type') ?? '')
			.trim()
			.toLowerCase();

		if (publicationType && publicationType !== currentPublication.singular) {
			return fail(400, { error: 'Змінювати тип публікації під час редагування не можна.' });
		}

		if (title.length < 3) {
			return fail(400, { error: 'Назва має містити щонайменше 3 символи' });
		}

		if (!description) {
			return fail(400, { error: 'Опис не може бути порожнім' });
		}

		if (!mdContent.trim()) {
			return fail(400, { error: 'Зміст публікації не може бути порожнім' });
		}

		const imageUrlPattern = /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i;
		if (imageUrl && !imageUrlPattern.test(imageUrl)) {
			return fail(400, { error: 'Невірний формат URL зображення' });
		}

		const updated = await sql`
                UPDATE ${sql.unsafe(currentPublication.table)}
                SET title = ${title}, description = ${description}, md_content = ${mdContent},
                    image_url = ${imageUrl || null}, image_alt = ${imageAlt || null}
                WHERE id = ${params.id}
                RETURNING id
            `;

		if (updated.length > 0) {
			await syncPublicationTags(currentPublication.singular, String(updated[0].id), parsedTags);
			throw redirect(303, `/${currentPublication.path}/${updated[0].id}`);
		}

		return fail(500, {
			error: 'Не вдалося оновити публікацію. Спробуйте ще раз.'
		});
	}
};
