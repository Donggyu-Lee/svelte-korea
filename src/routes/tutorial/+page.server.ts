import { redirect } from '@sveltejs/kit';
import { getOrderedLessons } from '#lib/server/tutorial.ts';

export function load() {
	const first = getOrderedLessons()[0];
	redirect(307, `/tutorial/${first.topic}/${first.slug}`);
}
