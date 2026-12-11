import { error, redirect } from '@sveltejs/kit';
import { TOPICS, getOrderedLessons, isTopic } from '#lib/server/tutorial.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => Object.keys(TOPICS).map((topic) => ({ topic }));

export const load: PageServerLoad = ({ params }) => {
	if (!isTopic(params.topic)) error(404, '튜토리얼을 찾을 수 없습니다');
	const first = getOrderedLessons().find((l) => l.topic === params.topic)!;
	redirect(307, `/tutorial/${first.topic}/${first.slug}`);
};
