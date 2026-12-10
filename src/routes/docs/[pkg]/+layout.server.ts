import { error } from '@sveltejs/kit';
import { PACKAGES, getSections, isPkg } from '#lib/server/docs.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ params }) => {
	if (!isPkg(params.pkg)) error(404, '문서를 찾을 수 없습니다');
	const pkg = params.pkg;

	return {
		pkg,
		pkgTitle: PACKAGES[pkg].title,
		sections: getSections(pkg).map((section) => ({
			title: section.title,
			pages: section.pages.map((p) => ({
				slug: p.slug,
				title: p.title,
				translated: p.translated,
				outdated: p.outdated
			}))
		}))
	};
};
