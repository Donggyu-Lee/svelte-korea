import { error } from '@sveltejs/kit';
import { findSitePath } from '#lib/server/links.ts';
import { highlightFile, renderMarkdown } from '#lib/server/markdown.ts';
import {
	getLesson,
	getOrderedLessons,
	getTutorialSource,
	isTopic,
	type LessonFile
} from '#lib/server/tutorial.ts';
import { REPO_URL } from '#lib/site.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	getOrderedLessons().map((l) => ({ topic: l.topic, slug: l.slug }));

function files(list: LessonFile[]) {
	return list.map((f) => ({
		name: f.name,
		html: f.contents === null ? null : highlightFile(f.contents, f.name),
		code: f.contents
	}));
}

export const load: PageServerLoad = ({ params }) => {
	if (!isTopic(params.topic)) error(404, '튜토리얼을 찾을 수 없습니다');
	const lesson = getLesson(params.topic, params.slug);
	if (!lesson) error(404, '튜토리얼을 찾을 수 없습니다');

	const path = `/tutorial/${lesson.topic}/${lesson.slug}`;
	const upstreamUrl = `https://svelte.dev${path}`;
	const { html } = renderMarkdown(lesson.body, { path, upstreamUrl, findPage: findSitePath });

	const ordered = getOrderedLessons();
	const index = ordered.indexOf(lesson);
	const link = (l: (typeof ordered)[number] | undefined) =>
		l ? { topic: l.topic, slug: l.slug, title: l.title } : null;

	const source = getTutorialSource();
	const repoPath = source.repo.replace(/\.git$/, '');
	const dir = lesson.file.slice(0, lesson.file.lastIndexOf('/'));

	return {
		topic: lesson.topic,
		title: lesson.title,
		part: lesson.part,
		chapter: lesson.chapter,
		html,
		translated: lesson.translated,
		outdated: lesson.outdated,
		focus: lesson.focus,
		start: files(lesson.start),
		solution: files(lesson.solution),
		prev: link(ordered[index - 1]),
		next: link(ordered[index + 1]),
		upstreamUrl,
		sourceUrl: `${repoPath}/blob/${source.commit}/apps/svelte.dev/content/${lesson.file}`,
		editUrl: lesson.translated
			? `${REPO_URL}/edit/main/content/ko/${lesson.file}`
			: `${REPO_URL}/new/main/content/ko/${dir}`
	};
};
