import { getParts } from '#lib/server/tutorial.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = () => ({
	parts: getParts().map((part) => ({
		slug: part.slug,
		topic: part.topic,
		title: part.title,
		label: part.label,
		chapters: part.chapters.map((chapter) => ({
			title: chapter.title,
			lessons: chapter.lessons.map((l) => ({
				slug: l.slug,
				title: l.title,
				translated: l.translated,
				outdated: l.outdated
			}))
		}))
	}))
});
