import { createHash } from 'node:crypto';
import path from 'node:path';
import { parseFrontmatter } from '../src/lib/server/frontmatter.ts';

export const ROOT = path.resolve(import.meta.dirname, '..');
/** 원문 스냅샷 (git으로 관리) */
export const UPSTREAM_DIR = path.join(ROOT, 'upstream');
/** 번역본 (upstream/과 같은 경로 구조) */
export const CONTENT_DIR = path.join(ROOT, 'content', 'ko');
export const MANIFEST_PATH = path.join(UPSTREAM_DIR, 'manifest.json');

export interface Source {
	name: string;
	repo: string;
	branch: string;
	/** 저장소 안에서 문서가 있는 경로 */
	docsPath: string;
}

export const SOURCES: Source[] = [
	{
		name: 'svelte',
		repo: 'https://github.com/sveltejs/svelte.git',
		branch: 'main',
		docsPath: 'documentation/docs'
	},
	{
		name: 'kit',
		repo: 'https://github.com/sveltejs/kit.git',
		branch: 'main',
		docsPath: 'documentation/docs'
	},
	{
		name: 'tutorial',
		repo: 'https://github.com/sveltejs/svelte.dev.git',
		branch: 'main',
		docsPath: 'apps/svelte.dev/content/tutorial'
	}
];

/**
 * 번역 대상 문서인지 (manifest key 기준).
 * 튜토리얼의 +assets/ 는 레슨 예제 코드라 번역하지 않는다.
 */
export function isDoc(key: string): boolean {
	return key.endsWith('.md') && !key.includes('/+assets/');
}

export interface Manifest {
	sources: Record<string, { repo: string; branch: string; commit: string; committedAt: string }>;
	/** key: upstream/ 기준 상대 경로 (예: "kit/20-core-concepts/10-routing.md") */
	files: Record<string, { hash: string }>;
}

/** 번역 최신 여부 판단에 쓰는 원문 해시 (12자리) */
export function hashContent(content: string | Buffer): string {
	return createHash('sha256').update(content).digest('hex').slice(0, 12);
}

/** 번역본 frontmatter 값 (사이트와 같은 파서 사용) */
export function readFrontmatter(md: string): Record<string, string> {
	return parseFrontmatter(md).data;
}

export function toPosix(p: string): string {
	return p.split(path.sep).join('/');
}
