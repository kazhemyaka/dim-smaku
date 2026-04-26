import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { sql } from '$lib/server/db';

const allowedTypes = new Set(['recipe', 'article', 'guide']);

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user?.userId) {
		return json({ message: 'Потрібна авторизація' }, { status: 401 });
	}

	const formData = await request.formData();
	const publicationType = String(formData.get('type') ?? '').trim();
	const publicationIdRaw = String(formData.get('id') ?? '').trim();
	const publicationId = Number(publicationIdRaw);

	if (!allowedTypes.has(publicationType)) {
		return json({ message: 'Невірний тип публікації' }, { status: 400 });
	}

	if (!Number.isInteger(publicationId) || publicationId <= 0) {
		return json({ message: 'Невірний id публікації' }, { status: 400 });
	}

	try {
		const existing = await sql`
			SELECT id FROM favorites
			WHERE user_id = ${locals.user.userId}
			AND publication_type = ${publicationType}
			AND publication_id = ${publicationId}
			LIMIT 1
		`;

		if (existing.length > 0) {
			await sql`
				DELETE FROM favorites
				WHERE user_id = ${locals.user.userId}
				AND publication_type = ${publicationType}
				AND publication_id = ${publicationId}
			`;

			return json({ success: true, isFavorite: false });
		}

		await sql`
			INSERT INTO favorites (user_id, publication_type, publication_id)
			VALUES (${locals.user.userId}, ${publicationType}, ${publicationId})
		`;

		return json({ success: true, isFavorite: true });
	} catch (error) {
		return json({ message: 'Помилка сервера' }, { status: 500 });
	}
};
