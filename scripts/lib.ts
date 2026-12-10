import { createHash } from 'node:crypto';
import path from 'node:path';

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
	}
];

export interface Manifest {
	sources: Record<string, { repo: string; branch: string; commit: string; committedAt: string }>;
	/** key: upstream/ 기준 상대 경로 (예: "kit/20-core-concepts/10-routing.md") */
	files: Record<string, { hash: string }>;
}

/** 번역 최신 여부 판단에 쓰는 원문 해시 (12자리) */
export function hashContent(content: string | Buffer): string {
	return createHash('sha256').update(content).digest('hex').slice(0, 12);
}

/** 맨 앞 frontmatter의 `key: value` 한 줄짜리 값만 읽는다 (중첩 YAML은 지원하지 않음). */
export function readFrontmatter(md: string): Record<string, string> {
	const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!match) return {};
	const data: Record<string, string> = {};
	for (const line of match[1].split(/\r?\n/)) {
		const m = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
		if (m) data[m[1]] = m[2].trim().replace(/^(['"])(.*)\1$/, '$2');
	}
	return data;
}

export function toPosix(p: string): string {
	return p.split(path.sep).join('/');
}
