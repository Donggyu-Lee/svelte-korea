import { error } from '@sveltejs/kit';
import { excerpt } from '#lib/server/excerpt.ts';
import { findSitePath } from '#lib/server/links.ts';
import { highlightFile, renderMarkdown } from '#lib/server/markdown.ts';
import {
	getLesson,
	getOrderedLessons,
	getSharedCss,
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

function textOnly(list: LessonFile[]) {
	return list.flatMap((f) => (f.contents === null ? [] : [{ name: f.name, contents: f.contents }]));
}

/** 프로젝트 파일 (바이너리는 data URL 로) */
function projectFiles(list: LessonFile[]) {
	return list.map((f) =>
		f.contents === null
			? { name: f.name, contents: f.dataUrl ?? '', binary: true }
			: { name: f.name, contents: f.contents }
	);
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
		description: excerpt(html),
		part: lesson.part,
		chapter: lesson.chapter,
		html,
		translated: lesson.translated,
		outdated: lesson.outdated,
		focus: lesson.focus,
		start: files(lesson.start),
		// Svelte 파트는 브라우저에서 바로 컴파일해 실행한다
		repl:
			lesson.topic === 'svelte' && lesson.start.some((f) => f.name === 'src/lib/App.svelte')
				? {
						start: textOnly(lesson.start),
						solution: textOnly(lesson.solution),
						// package.json 과 이미지·오디오(data URL)는 편집기에 보이지 않지만 컴파일에 필요하다
						hidden: [
							...(lesson.packageJson
								? [{ name: 'package.json', contents: lesson.packageJson }]
								: []),
							...lesson.start.flatMap((f) =>
								f.dataUrl ? [{ name: f.name, contents: f.dataUrl }] : []
							)
						],
						baseCss: getSharedCss()
					}
				: null,
		// SvelteKit 파트는 브라우저 안 Node(Vivari)에서 dev 서버를 띄워 실행한다
		kit:
			lesson.topic === 'kit'
				? {
						start: textOnly(lesson.start),
						solution: textOnly(lesson.solution),
						project: {
							start: projectFiles(lesson.project.start),
							solved: projectFiles(lesson.project.solved)
						},
						path: lesson.path
					}
				: null,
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
