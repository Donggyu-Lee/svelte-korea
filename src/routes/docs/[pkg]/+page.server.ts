import { error, redirect } from '@sveltejs/kit';
import { PACKAGES, getOrderedPages, isPkg } from '#lib/server/docs.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => Object.keys(PACKAGES).map((pkg) => ({ pkg }));

export const load: PageServerLoad = ({ params }) => {
	if (!isPkg(params.pkg)) error(404, '문서를 찾을 수 없습니다');
	const first = getOrderedPages(params.pkg)[0];
	redirect(307, `/docs/${params.pkg}/${first.slug}`);
};
