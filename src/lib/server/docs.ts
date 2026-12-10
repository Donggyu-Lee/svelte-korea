/**
 * 문서 목록
 *
 * upstream/ (원문)을 기준으로 목차를 만들고, content/ko/ 에 같은 경로의 번역본이 있으면
 * 번역본을, 없으면 원문을 쓴다. URL은 svelte.dev 와 같은 `/docs/<pkg>/<slug>` 형태다.
 * (slug 는 파일 이름에서 숫자 접두어와 .md 를 뺀 것, 섹션 폴더는 URL에 들어가지 않음)
 */
import manifest from '../../../upstream/manifest.json';
import { parseFrontmatter } from './frontmatter';
import { INCLUDE, hasGeneratedContent } from './generated.ts';

export const PACKAGES = {
	svelte: { title: 'Svelte' },
	kit: { title: 'SvelteKit' }
} as const;
export type Pkg = keyof typeof PACKAGES;

export function isPkg(value: string): value is Pkg {
	return Object.hasOwn(PACKAGES, value);
}

export interface DocPage {
	pkg: Pkg;
	slug: string;
	title: string;
	/** upstream/ 기준 경로 (예: kit/20-core-concepts/10-routing.md) */
	file: string;
	body: string;
	translated: boolean;
	/** 번역 이후 원문이 바뀜 */
	outdated: boolean;
	reviewed: boolean;
	/** svelte.dev 에서 자동 생성되는 API 문서를 포함 */
	generated: boolean;
}

export interface DocSection {
	title: string;
	pages: DocPage[];
}

const upstreamFiles = import.meta.glob<string>('/upstream/{svelte,kit}/**/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});
/** `@include` 로 끼워 넣는 조각 (.generated/ 는 점 폴더라 따로 읽는다) */
const includeFiles = import.meta.glob<string>('/upstream/*/*/.generated/*.md', {
	query: '?raw',
	import: 'default',
	eager: true,
	exhaustive: true
});
// exhaustive: .generated/ 같은 점 폴더의 조각 번역본도 포함
const koFiles = import.meta.glob<string>('/content/ko/**/*.md', {
	query: '?raw',
	import: 'default',
	eager: true,
	exhaustive: true
});

const hashes = manifest.files as Record<string, { hash: string }>;

/** 번역본이 있으면 번역본, 없으면 원문 (upstream/ 기준 경로) */
function readSource(file: string): string | undefined {
	return (
		koFiles[`/content/ko/${file}`] ??
		includeFiles[`/upstream/${file}`] ??
		upstreamFiles[`/upstream/${file}`]
	);
}

function expandIncludes(body: string, file: string): string {
	const dir = file.slice(0, file.lastIndexOf('/'));
	return body.replace(INCLUDE, (line, target: string) => {
		const included = readSource(`${dir}/${target.trim()}`);
		if (included === undefined) throw new Error(`${file}: ${line} 대상 파일이 없습니다`);
		// 번역본 조각에는 sourceHash 등 frontmatter 가 붙어 있으므로 본문만 넣는다
		return parseFrontmatter(included).body.replace(/^\s*<!--.*?-->\n*/, '');
	});
}

function load(file: string) {
	const upstream = parseFrontmatter(upstreamFiles[`/upstream/${file}`] ?? '');
	const koRaw = koFiles[`/content/ko/${file}`];
	if (!koRaw) {
		return { ...upstream, translated: false, outdated: false, reviewed: false };
	}
	const ko = parseFrontmatter(koRaw);
	return {
		data: { ...upstream.data, ...ko.data },
		body: ko.body,
		translated: true,
		outdated: ko.data.sourceHash !== hashes[file]?.hash,
		reviewed: ko.data.status === 'reviewed'
	};
}

function build() {
	const sections = new Map<Pkg, DocSection[]>();
	const pages = new Map<string, DocPage>();
	const titles = new Map<Pkg, string>();
	const sectionDirs = new Map<Pkg, string>();

	const files = Object.keys(upstreamFiles)
		.map((p) => p.slice('/upstream/'.length))
		.sort();

	for (const file of files) {
		const [pkg, ...rest] = file.split('/');
		if (!isPkg(pkg)) continue;

		if (rest.length === 1) {
			// <pkg>/index.md
			titles.set(pkg, load(file).data.title);
			continue;
		}
		if (rest.length !== 2) throw new Error(`예상하지 못한 문서 구조: ${file}`);

		const [dir, name] = rest;
		if (name === 'index.md') continue;

		// 섹션 제목은 폴더의 index.md (정렬상 페이지보다 뒤에 오므로 처음 만날 때 읽는다)
		const list = sections.get(pkg) ?? [];
		sections.set(pkg, list);
		if (sectionDirs.get(pkg) !== dir) {
			sectionDirs.set(pkg, dir);
			list.push({ title: load(`${pkg}/${dir}/index.md`).data.title ?? dir, pages: [] });
		}

		const slug = name.replace(/^\d+-/, '').replace(/\.md$/, '');
		const key = `${pkg}/${slug}`;
		if (pages.has(key)) throw new Error(`slug 충돌: ${pages.get(key)!.file} / ${file}`);

		const doc = load(file);
		const page: DocPage = {
			pkg,
			slug,
			title: doc.data.title ?? slug,
			file,
			body: expandIncludes(doc.body, file),
			translated: doc.translated,
			outdated: doc.outdated,
			reviewed: doc.reviewed,
			generated: hasGeneratedContent(upstreamFiles[`/upstream/${file}`])
		};
		pages.set(key, page);
		list.at(-1)!.pages.push(page);
	}

	return { sections, pages, titles };
}

const docs = build();

export function getSections(pkg: Pkg): DocSection[] {
	return docs.sections.get(pkg) ?? [];
}

export function getPage(pkg: Pkg, slug: string): DocPage | undefined {
	return docs.pages.get(`${pkg}/${slug}`);
}

export function getAllPages(): DocPage[] {
	return [...docs.pages.values()];
}

/** 섹션 순서대로 펼친 페이지 목록 (이전/다음 링크용) */
export function getOrderedPages(pkg: Pkg): DocPage[] {
	return getSections(pkg).flatMap((s) => s.pages);
}

export function getSourceInfo(pkg: Pkg) {
	return manifest.sources[pkg];
}

/** `/docs/<pkg>` 또는 `/docs/<pkg>/<slug>` 경로에 해당하는 문서 */
export function findPagePath(pathname: string): { generated: boolean } | undefined {
	const m = /^\/docs\/([^/]+)(?:\/([^/]+))?\/?$/.exec(pathname);
	if (!m || !isPkg(m[1])) return undefined;
	if (m[2] === undefined) return { generated: false };
	return docs.pages.get(`${m[1]}/${decodeURIComponent(m[2])}`);
}
