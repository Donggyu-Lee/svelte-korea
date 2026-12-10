/**
 * 번역 공통 로직: 마크다운 구조 분석, 원문/번역 구조 비교(검증), 제목 앵커 부여
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Marked } from 'marked';
import { parseFrontmatter } from '../src/lib/server/frontmatter.ts';
import { slugify } from '../src/lib/server/slug.ts';
import { CONTENT_DIR, ROOT, UPSTREAM_DIR, hashContent, type Manifest } from './lib.ts';

// ---------------------------------------------------------------------------
// 마크다운 구조

interface Heading {
	/** 문서 내 줄 번호 (0부터) */
	line: number;
	depth: number;
	/** 제목 텍스트 (끝의 `{#id}` 제외) */
	text: string;
	explicitId: string | null;
}

export interface Structure {
	codeBlocks: string[];
	headings: Heading[];
	links: string[];
	inlineCode: string[];
	/** 콜아웃·지시어처럼 그대로 남아야 하는 표시 */
	markers: string[];
}

const FENCE = /^(\s*)(`{3,}|~{3,})(.*)$/;
const HEADING = /^(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$/;
const EXPLICIT_ID = /\s*\{#([^}]+)\}\s*$/;

/** 코드 블록 밖의 줄과 코드 블록을 나눈다 */
function scan(md: string) {
	const lines = md.split('\n');
	const codeBlocks: string[] = [];
	const prose: { line: number; text: string }[] = [];

	let fence: { indent: string; marker: string; body: string[]; open: string } | null = null;
	lines.forEach((line, i) => {
		if (fence) {
			const m = FENCE.exec(line);
			if (m && m[2][0] === fence.marker[0] && m[2].length >= fence.marker.length && !m[3].trim()) {
				// 목록 안 코드 블록의 들여쓰기 차이는 무시하고 내용만 비교
				const dedent = (l: string) =>
					l.startsWith(fence!.indent) ? l.slice(fence!.indent.length) : l.trimStart();
				codeBlocks.push([fence.open, ...fence.body.map(dedent)].join('\n'));
				fence = null;
			} else {
				fence.body.push(line);
			}
			return;
		}
		const m = FENCE.exec(line);
		if (m) {
			fence = { indent: m[1], marker: m[2], body: [], open: m[2] + m[3].trim() };
			return;
		}
		prose.push({ line: i, text: line });
	});

	return { lines, codeBlocks, prose, unclosedFence: fence !== null };
}

export function analyze(md: string): Structure {
	const { codeBlocks, prose } = scan(md);
	const headings: Heading[] = [];
	const links: string[] = [];
	const inlineCode: string[] = [];
	const markers: string[] = [];

	for (const { line, text } of prose) {
		const h = HEADING.exec(text);
		if (h) {
			let title = h[2];
			let explicitId: string | null = null;
			title = title.replace(EXPLICIT_ID, (_, id: string) => {
				explicitId = id;
				return '';
			});
			headings.push({ line, depth: h[1].length, text: title, explicitId });
		}

		for (const m of text.matchAll(/(`+)(.+?)\1(?!`)/g)) inlineCode.push(m[2]);
		const withoutCode = text.replace(/(`+)(.+?)\1(?!`)/g, '');
		for (const m of withoutCode.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g))
			links.push(m[1]);
		for (const m of withoutCode.matchAll(/href="([^"]+)"/g)) links.push(m[1]);

		for (const m of text.matchAll(/\[!(NOTE|LEGACY|DETAILS|CAUTION)\]/g)) markers.push(m[0]);
		if (/^\s*(?:> (?:MODULE|MODULES|TYPES|EXPANDED_TYPES|EXPORT_SNIPPET)\b|@include )/.test(text)) {
			markers.push(text.trim());
		}
		for (const m of text.matchAll(/<!--\s*codeblock:(?:start|end)[^>]*-->/g)) markers.push(m[0]);
	}

	return { codeBlocks, headings, links, inlineCode, markers };
}

const inline = new Marked();

/** 렌더러와 같은 규칙의 제목 id (상위 제목 slug를 이어 붙임) */
export function headingIds(headings: Heading[]): string[] {
	const stack: string[] = [];
	return headings.map((h) => {
		const html = inline.parseInline(h.text, { async: false });
		stack[h.depth - 1] = h.explicitId ?? slugify(html);
		stack.length = h.depth;
		return stack.filter(Boolean).join('-');
	});
}

/**
 * 번역문 제목에 원문 slug 를 `{#...}` 로 붙인다 (원문 앵커 링크 유지).
 * 제목 개수·수준이 원문과 다르면 붙일 수 없으므로 에러.
 */
export function attachHeadingIds(sourceBody: string, translatedBody: string): string {
	const source = analyze(sourceBody).headings;
	const { lines } = scan(translatedBody);
	const translated = analyze(translatedBody).headings;

	if (source.length !== translated.length) {
		throw new Error(`제목 개수가 다릅니다 (원문 ${source.length}, 번역 ${translated.length})`);
	}

	source.forEach((s, i) => {
		const t = translated[i];
		if (s.depth !== t.depth) {
			throw new Error(
				`${i + 1}번째 제목 수준이 다릅니다 (원문 h${s.depth} "${s.text}", 번역 h${t.depth} "${t.text}")`
			);
		}
		// id 는 상위 제목과 이어 붙여 만들어지므로 각 제목에는 자기 몫(segment)만 지정
		const segment = s.explicitId ?? slugify(inline.parseInline(s.text, { async: false }));
		lines[t.line] = `${'#'.repeat(t.depth)} ${t.text} {#${segment}}`;
	});
	return lines.join('\n');
}

// ---------------------------------------------------------------------------
// 검증

export interface Issue {
	level: 'error' | 'warning';
	message: string;
}

function multisetDiff(a: string[], b: string[]) {
	const count = new Map<string, number>();
	for (const x of a) count.set(x, (count.get(x) ?? 0) + 1);
	for (const x of b) count.set(x, (count.get(x) ?? 0) - 1);
	const missing: string[] = [];
	const extra: string[] = [];
	for (const [k, v] of count) {
		for (let i = 0; i < v; i++) missing.push(k);
		for (let i = 0; i < -v; i++) extra.push(k);
	}
	return { missing, extra };
}

const short = (s: string, n = 60) => (s.length > n ? s.slice(0, n) + '…' : s).replace(/\n/g, '⏎');

/** 원문과 번역문의 구조 비교 (frontmatter 제외한 본문끼리) */
export function compareStructure(sourceBody: string, translatedBody: string): Issue[] {
	const issues: Issue[] = [];
	if (scan(translatedBody).unclosedFence) {
		issues.push({ level: 'error', message: '닫히지 않은 코드 블록이 있습니다' });
	}

	const s = analyze(sourceBody);
	const t = analyze(translatedBody);

	if (s.codeBlocks.length !== t.codeBlocks.length) {
		issues.push({
			level: 'error',
			message: `코드 블록 개수가 다릅니다 (원문 ${s.codeBlocks.length}, 번역 ${t.codeBlocks.length})`
		});
	} else {
		s.codeBlocks.forEach((code, i) => {
			if (code !== t.codeBlocks[i]) {
				const sl = code.split('\n');
				const tl = t.codeBlocks[i].split('\n');
				const at = sl.findIndex((l, j) => l !== tl[j]);
				issues.push({
					level: 'error',
					message: `${i + 1}번째 코드 블록이 원문과 다릅니다 (${at + 1}번째 줄: 원문 "${short(sl[at] ?? '')}" / 번역 "${short(tl[at] ?? '')}")`
				});
			}
		});
	}

	const sIds = headingIds(s.headings);
	const tIds = headingIds(t.headings);
	if (sIds.length !== tIds.length) {
		issues.push({
			level: 'error',
			message: `제목 개수가 다릅니다 (원문 ${sIds.length}, 번역 ${tIds.length})`
		});
	} else {
		sIds.forEach((id, i) => {
			if (id !== tIds[i]) {
				issues.push({
					level: 'error',
					message: `${i + 1}번째 제목 앵커가 다릅니다 (원문 #${id}, 번역 #${tIds[i]}) — 제목 끝에 {#...} 가 필요합니다`
				});
			}
		});
	}

	const links = multisetDiff(s.links, t.links);
	for (const l of links.missing)
		issues.push({ level: 'error', message: `링크가 빠졌습니다: ${l}` });
	for (const l of links.extra)
		issues.push({ level: 'error', message: `원문에 없는 링크가 있습니다: ${l}` });

	const markers = multisetDiff(s.markers, t.markers);
	for (const m of markers.missing)
		issues.push({ level: 'error', message: `표시가 빠졌습니다: ${short(m)}` });
	for (const m of markers.extra)
		issues.push({ level: 'error', message: `원문에 없는 표시가 있습니다: ${short(m)}` });

	const code = multisetDiff(s.inlineCode, t.inlineCode);
	for (const c of code.missing)
		issues.push({
			level: 'warning',
			message: `인라인 코드가 빠졌거나 바뀌었습니다: \`${short(c)}\``
		});
	for (const c of code.extra)
		issues.push({ level: 'warning', message: `원문에 없는 인라인 코드: \`${short(c)}\`` });

	return issues;
}

/** 번역 파일 하나 검증 (key: upstream/ 기준 경로) */
export function validateFile(key: string, manifest: Manifest): Issue[] {
	const koPath = path.join(CONTENT_DIR, key);
	const srcPath = path.join(UPSTREAM_DIR, key);
	if (!fs.existsSync(srcPath))
		return [{ level: 'error', message: '원문 파일이 없습니다 (이동/삭제됨)' }];

	const ko = parseFrontmatter(fs.readFileSync(koPath, 'utf8'));
	const src = parseFrontmatter(fs.readFileSync(srcPath, 'utf8'));
	const issues: Issue[] = [];

	if (!ko.data.sourceHash)
		issues.push({ level: 'error', message: 'frontmatter 에 sourceHash 가 없습니다' });
	else if (ko.data.sourceHash !== manifest.files[key]?.hash) {
		issues.push({ level: 'warning', message: '원문이 바뀌었습니다 (재번역 필요)' });
	}
	if (src.data.title && !ko.data.title)
		issues.push({ level: 'error', message: 'frontmatter 에 title 이 없습니다' });
	if (ko.data.status && !['draft', 'reviewed'].includes(ko.data.status)) {
		issues.push({
			level: 'error',
			message: `status 는 draft 또는 reviewed 여야 합니다 (${ko.data.status})`
		});
	}

	if (/^\s*title:/.test(ko.body)) {
		issues.push({
			level: 'error',
			message: '본문 첫 줄에 title: 이 남아 있습니다 (frontmatter 로 옮기세요)'
		});
	}

	return [...issues, ...compareStructure(src.body, ko.body)];
}

// ---------------------------------------------------------------------------
// 원문 이력

/** sourceHash 에 해당하는 예전 원문을 git 이력에서 찾는다 (재번역 시 변경분 파악용) */
export function findSourceByHash(key: string, hash: string): string | null {
	const rel = `upstream/${key}`;
	let shas: string[];
	try {
		shas = execFileSync('git', ['log', '--format=%H', '--', rel], { cwd: ROOT, encoding: 'utf8' })
			.split('\n')
			.filter(Boolean);
	} catch {
		return null;
	}
	for (const sha of shas) {
		try {
			const content = execFileSync('git', ['show', `${sha}:${rel}`], {
				cwd: ROOT,
				encoding: 'utf8'
			});
			if (hashContent(content) === hash) return content;
		} catch {
			// 해당 커밋에 파일이 없음
		}
	}
	return null;
}

export function readManifest(): Manifest {
	return JSON.parse(fs.readFileSync(path.join(UPSTREAM_DIR, 'manifest.json'), 'utf8')) as Manifest;
}
