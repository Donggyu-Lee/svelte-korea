/**
 * 튜토리얼
 *
 * upstream/tutorial/ (svelte.dev 의 content/tutorial) 을 읽어 파트 → 챕터 → 레슨 목차를 만든다.
 * 레슨 설명은 content/ko/tutorial/ 에 번역본이 있으면 번역본을 쓴다.
 * URL 은 svelte.dev 와 같은 `/tutorial/<svelte|kit>/<slug>` 형태다.
 *
 * 레슨 코드는 svelte.dev 의 content.server.ts 규칙을 그대로 따른다.
 * - `app-a/` 가 있으면 시작 상태를 새로 정하고, 없으면 이전 레슨의 완성 상태를 이어받는다
 * - `app-b/` 는 시작 상태 위에 덮어쓴다. `__delete` 파일은 그 폴더를 지우라는 뜻이다
 * - 튜토리얼·파트·챕터의 +assets/ 는 모든 레슨에 공통으로 깔린다
 */
import manifest from '../../../upstream/manifest.json';
import { parseFrontmatter } from './frontmatter';

export const TOPICS = {
	svelte: { title: 'Svelte' },
	kit: { title: 'SvelteKit' }
} as const;
export type Topic = keyof typeof TOPICS;

export function isTopic(value: string): value is Topic {
	return Object.hasOwn(TOPICS, value);
}

export interface LessonFile {
	/** 프로젝트 기준 경로 (예: src/routes/+page.svelte) */
	name: string;
	/** 텍스트 파일이면 내용, 이미지·오디오 같은 바이너리면 null */
	contents: string | null;
	/** 바이너리 파일의 data URL (편집기에서 import 할 때 쓴다) */
	dataUrl?: string;
}

/** 텍스트 파일은 문자열, 바이너리는 data URL 을 담은 객체 */
type Asset = string | { dataUrl: string };

export interface Lesson {
	topic: Topic;
	slug: string;
	title: string;
	/** upstream/ 기준 경로 (예: tutorial/01-svelte/01-introduction/01-welcome-to-svelte/index.md) */
	file: string;
	body: string;
	translated: boolean;
	outdated: boolean;
	reviewed: boolean;
	part: { title: string; label?: string };
	chapter: { title: string };
	/** 편집기에서 처음 여는 파일 (프로젝트 기준 경로) */
	focus?: string;
	/** 시작 코드 (scope 안의 파일만) */
	start: LessonFile[];
	/** 정답에서 달라지는 파일 (없으면 빈 배열) */
	solution: LessonFile[];
	/** 레슨의 package.json (외부 패키지 버전을 정할 때 쓴다) */
	packageJson?: string;
	/** 미리보기에서 처음 여는 경로 (SvelteKit 레슨) */
	path: string;
	/** 프로젝트 전체 파일 (SvelteKit 레슨을 브라우저 안 Node 로 실행할 때 쓴다) */
	project: { start: LessonFile[]; solved: LessonFile[] };
}

export interface TutorialPart {
	slug: string;
	topic: Topic;
	title: string;
	label?: string;
	chapters: { slug: string; title: string; lessons: Lesson[] }[];
}

const ROOT = '/upstream/tutorial/';

const docFiles = import.meta.glob<string>('/upstream/tutorial/**/index.md', {
	query: '?raw',
	import: 'default',
	eager: true
});
const koFiles = import.meta.glob<string>('/content/ko/tutorial/**/index.md', {
	query: '?raw',
	import: 'default',
	eager: true
});
const textAssets = import.meta.glob<string>(
	[
		'/upstream/tutorial/**/+assets/**/*.{svelte,js,ts,json,css,html,svg,txt}',
		'/upstream/tutorial/**/+assets/**/.env'
	],
	{ query: '?raw', import: 'default', eager: true, exhaustive: true }
);
// 바이너리(이미지·오디오)와 __delete 표시는 이름만 필요하다
// 이미지·오디오는 data URL 로 (편집기 미리보기에서 import 할 수 있도록)
const binaryAssets = import.meta.glob<string>(
	'/upstream/tutorial/**/+assets/**/*.{png,jpg,webp,gif,mp3}',
	{ query: '?inline', import: 'default', eager: true }
);
// __delete 표시는 이름만 필요하다
const deleteMarkers = Object.keys(
	import.meta.glob('/upstream/tutorial/**/+assets/**/__delete', { exhaustive: true })
);

const hashes = manifest.files as Record<string, { hash: string }>;

function load(file: string) {
	const upstream = parseFrontmatter(docFiles[`/upstream/${file}`] ?? '');
	const koRaw = koFiles[`/content/ko/${file}`];
	if (!koRaw) return { ...upstream, translated: false, outdated: false, reviewed: false };
	const ko = parseFrontmatter(koRaw);
	return {
		data: { ...upstream.data, ...ko.data },
		body: ko.body,
		translated: true,
		outdated: ko.data.sourceHash !== hashes[file]?.hash,
		reviewed: ko.data.status === 'reviewed'
	};
}

/** `dir/+assets/` 아래 파일들 (key: +assets 기준 경로) */
function assetsOf(dir: string): Record<string, Asset> {
	const prefix = `${ROOT}${dir ? dir + '/' : ''}+assets/`;
	const out: Record<string, Asset> = {};
	for (const [key, value] of Object.entries(textAssets)) {
		if (key.startsWith(prefix)) out[key.slice(prefix.length)] = value;
	}
	for (const [key, dataUrl] of Object.entries(binaryAssets)) {
		if (key.startsWith(prefix)) out[key.slice(prefix.length)] = { dataUrl };
	}
	for (const key of deleteMarkers) {
		if (key.startsWith(prefix)) out[key.slice(prefix.length)] = '';
	}
	return out;
}

function subdirs(dir: string): string[] {
	const prefix = `${ROOT}${dir ? dir + '/' : ''}`;
	const names = new Set<string>();
	for (const key of Object.keys(docFiles)) {
		if (!key.startsWith(prefix)) continue;
		const name = key.slice(prefix.length).split('/')[0];
		if (/^\d+-/.test(name)) names.add(name);
	}
	return [...names].sort();
}

function overlay(base: Record<string, Asset>, changes: Record<string, Asset>) {
	const out = { ...base };
	for (const [key, value] of Object.entries(changes)) {
		if (key.endsWith('__delete')) {
			const dir = key.slice(0, -'__delete'.length);
			for (const k of Object.keys(out)) if (k.startsWith(dir)) delete out[k];
		} else {
			out[key] = value;
		}
	}
	return out;
}

/** `{ 'prefix': '/src/lib/', 'name': 'src' }` 같은 frontmatter 값에서 prefix 만 꺼낸다 */
function scopePrefix(scope: string | undefined): string {
	const m = /prefix['"]?\s*:\s*['"]([^'"]+)['"]/.exec(scope ?? '');
	return (m?.[1] ?? '/').replace(/^\//, '');
}

function toFiles(files: Record<string, Asset>, prefix: string): LessonFile[] {
	return Object.entries(files)
		.filter(([name]) => name.startsWith(prefix))
		.map(([name, value]) =>
			typeof value === 'string'
				? { name, contents: value }
				: { name, contents: null, dataUrl: value.dataUrl }
		)
		.sort((a, b) => a.name.localeCompare(b.name));
}

function build() {
	const parts: TutorialPart[] = [];
	const lessons = new Map<string, Lesson>();
	const common = assetsOf('');
	let files: Record<string, Asset> = {};

	for (const partDir of subdirs('')) {
		const partDoc = load(`tutorial/${partDir}/index.md`);
		const topic: Topic = partDir.includes('sveltekit') ? 'kit' : 'svelte';
		const partAssets = assetsOf(partDir);
		const part: TutorialPart = {
			slug: partDir.replace(/^\d+-/, ''),
			topic,
			title: partDoc.data.title ?? partDir,
			label: partDoc.data.label,
			chapters: []
		};
		parts.push(part);

		for (const chapterDir of subdirs(partDir)) {
			const chapterPath = `${partDir}/${chapterDir}`;
			const chapterDoc = load(`tutorial/${chapterPath}/index.md`);
			const chapterAssets = assetsOf(chapterPath);
			const chapter = {
				slug: chapterDir.replace(/^\d+-/, ''),
				title: chapterDoc.data.title ?? chapterDir,
				lessons: [] as Lesson[]
			};
			part.chapters.push(chapter);

			for (const lessonDir of subdirs(chapterPath)) {
				const lessonPath = `${chapterPath}/${lessonDir}`;
				const file = `tutorial/${lessonPath}/index.md`;
				const doc = load(file);
				const assets = assetsOf(lessonPath);

				const a: Record<string, Asset> = {};
				const b: Record<string, Asset> = {};
				for (const [key, value] of Object.entries(assets)) {
					if (key.startsWith('app-a/')) a[key.slice(6)] = value;
					else if (key.startsWith('app-b/')) b[key.slice(6)] = value;
				}
				if (Object.keys(a).length) files = {};
				const own = { ...files, ...a };
				const start = { ...common, ...partAssets, ...chapterAssets, ...own };
				files = overlay(own, b);

				// 파트·챕터 frontmatter 가 기본값, 레슨 frontmatter 가 우선
				const meta = { ...partDoc.data, ...chapterDoc.data, ...doc.data };
				const prefix = scopePrefix(meta.scope);
				const solved = overlay(start, b);
				const solution = toFiles(solved, prefix).filter((f) => start[f.name] !== f.contents);
				// 코드 보기에는 레슨이 다루는 파일만 (package.json·app.html 같은 공통 뼈대는 숨김)
				const shown = toFiles(start, prefix).filter((f) => f.name in own);

				const slug = lessonDir.replace(/^\d+-/, '');
				const key = `${topic}/${slug}`;
				if (lessons.has(key)) throw new Error(`튜토리얼 slug 충돌: ${key}`);

				const lesson: Lesson = {
					topic,
					slug,
					title: doc.data.title ?? slug,
					file,
					body: doc.body,
					translated: doc.translated,
					outdated: doc.outdated,
					reviewed: doc.reviewed,
					part: { title: part.title, label: part.label },
					chapter: { title: chapter.title },
					focus: meta.focus?.replace(/^\//, ''),
					start: shown,
					packageJson:
						typeof start['package.json'] === 'string' ? start['package.json'] : undefined,
					solution,
					path: meta.path ?? '/',
					project: { start: toFiles(start, ''), solved: toFiles(solved, '') }
				};
				lessons.set(key, lesson);
				chapter.lessons.push(lesson);
			}
		}
	}
	return { parts, lessons };
}

const tutorial = build();

export function getParts(): TutorialPart[] {
	return tutorial.parts;
}

export function getLesson(topic: Topic, slug: string): Lesson | undefined {
	return tutorial.lessons.get(`${topic}/${slug}`);
}

/** 전체 순서 (이전/다음 링크용, Svelte → SvelteKit 이어짐) */
export function getOrderedLessons(): Lesson[] {
	return [...tutorial.lessons.values()];
}

/** 미리보기 기본 스타일 (svelte.dev 튜토리얼의 static/shared.css) */
export function getSharedCss(): string {
	return textAssets[`${ROOT}+assets/static/shared.css`] ?? '';
}

export function getTutorialSource() {
	return manifest.sources.tutorial;
}

/**
 * 이 사이트의 튜토리얼 경로인지. `path` 는 이 사이트에서 쓸 주소.
 * - `/tutorial`, `/tutorial/<topic>`: 첫 레슨으로 리다이렉트되는 목차 주소
 * - `/tutorial/<topic>/<slug>`: 레슨
 * - `/tutorial/<slug>`: svelte.dev 의 옛 주소 → 같은 slug 의 레슨
 */
/** 원문 문서가 아직 옛 slug 로 링크하는 레슨 (Kit 3 에서 환경 변수 레슨이 둘로 합쳐짐) */
const RENAMED_LESSONS: Record<string, string> = {
	'kit/env-static-private': 'kit/env-private',
	'kit/env-dynamic-private': 'kit/env-private',
	'kit/env-static-public': 'kit/env-public',
	'kit/env-dynamic-public': 'kit/env-public'
};

export function findLessonPath(pathname: string): { generated: boolean; path: string } | undefined {
	const parts = pathname
		.replace(/^\/tutorial\/?/, '')
		.split('/')
		.filter(Boolean);
	if (!/^\/tutorial(\/|$)/.test(pathname) || parts.length > 2) return undefined;
	const [first, second] = parts.map(decodeURIComponent);

	if (!first) return { generated: false, path: '/tutorial' };
	if (!second) {
		if (isTopic(first)) return { generated: false, path: `/tutorial/${first}` };
		const lesson = [...tutorial.lessons.values()].find((l) => l.slug === first);
		return lesson && { generated: false, path: `/tutorial/${lesson.topic}/${lesson.slug}` };
	}
	const key = RENAMED_LESSONS[`${first}/${second}`] ?? `${first}/${second}`;
	if (!isTopic(first) || !tutorial.lessons.has(key)) return undefined;
	return { generated: false, path: `/tutorial/${key}` };
}
