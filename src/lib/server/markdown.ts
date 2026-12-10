/**
 * svelte.dev 문서 마크다운 렌더러
 *
 * 원문은 svelte.dev 전용 문법을 쓰므로 그 규칙을 따라 렌더링한다.
 * 참고: https://github.com/sveltejs/svelte.dev/tree/main/packages/site-kit/src/lib/markdown
 *
 * - `> [!NOTE]`, `> [!LEGACY]`, `> [!DETAILS] 요약`, `> [!CAUTION]` 콜아웃
 * - 코드 블록 메타데이터: `/// file: x.js`, `<!--- file: App.svelte --->`, `copy: false`
 * - twoslash 지시어(`// @errors` 등)와 `// ---cut---` 앞부분 숨김
 * - 강조 표시: `+++추가+++`, `---삭제---`, `:::강조:::`
 * - `<!-- codeblock:start {"title": ...} -->` 여러 파일 묶음
 * - 제목 id: 상위 제목 slug를 이어 붙인다 (`## A` 아래 `### B` → `A-B`)
 *   번역문은 `## 한글 제목 {#Original-heading}` 으로 원문 slug를 고정한다.
 */
import { Marked, type Tokens } from 'marked';
import { createHighlighter, type DecorationItem } from 'shiki';
import { GENERATED_CONTENT } from './generated.ts';

export interface TocItem {
	depth: number;
	id: string;
	text: string;
}

export interface RenderOptions {
	/** 현재 문서 경로 (예: /docs/kit/routing). 상대 링크 해석에 쓴다 */
	path: string;
	/** 자동 생성 API 문서 자리에 넣을 원문 링크 */
	upstreamUrl: string;
	/** 이 사이트에 있는 문서면 정보를, 없으면 undefined 를 돌려준다 */
	findPage(path: string): { generated: boolean } | undefined;
}

const LANGUAGE_MAP: Record<string, string> = {
	js: 'javascript',
	ts: 'typescript',
	dts: 'typescript',
	sh: 'shellscript',
	bash: 'shellscript',
	sv: 'shellscript',
	env: 'dotenv',
	svelte: 'svelte',
	html: 'html',
	css: 'css',
	json: 'json',
	jsonc: 'jsonc',
	yaml: 'yaml',
	toml: 'toml',
	ini: 'ini'
};

const highlighter = await createHighlighter({
	themes: ['github-light', 'github-dark'],
	langs: [...new Set(Object.values(LANGUAGE_MAP))]
});

// ---------------------------------------------------------------------------
// slug (svelte.dev site-kit utils.ts 의 slugify 와 동일한 규칙, MIT)

function clean(markdown: string) {
	return markdown
		.replace(/(?:^|b)\*\*(.+?)\*\*(?:\b|$)/g, '$1')
		.replace(/(?:^|b)_(.+?)_(?:\b|$)/g, '$1')
		.replace(/(?:^|b)\*(.+?)\*(?:\b|$)/g, '$1')
		.replace(/:_(.*)_ /g, ':$1 ')
		.replace(/(?:^|b)`(.+?)`(?:\b|$)/g, '$1')
		.replace(/(?:^|b)~~(.+?)~~(?:\b|$)/g, '$1')
		.replace(/\[(.+?)\]\(.+?\)/g, '$1')
		.replace(/\n/g, ' ')
		.replace(/ {2,}/g, ' ')
		.trim();
}

function decodeHtmlEntities(text: string) {
	return text
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&')
		.replace(/&quot;/g, '"')
		.replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
		.replace(/&#(\d+);/g, (_, dec: string) => String.fromCharCode(parseInt(dec, 10)));
}

export function slugify(str: string) {
	return decodeHtmlEntities(clean(str).replace(/(’|&rsquo;)/g, "'"))
		.replace(/<([a-z-]+)>(.*?)<\/\1>/g, '$2')
		.replace(/[<>]/g, '')
		.replace(/\.\.\./g, '')
		.replace(/[^a-zA-Z0-9-$(.):'_]/g, '-')
		.replace(/-{2,}/g, '-')
		.replace(/^-/, '')
		.replace(/-$/, '');
}

export function escapeHtml(value: string) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

// ---------------------------------------------------------------------------
// 코드 블록

const METADATA = /(?:<!---\s*|\/\/\/\s*|###\s*)(file|link|copy):\s*(.*?)(?:\s*--->|$)\n/gm;
const TWOSLASH_DIRECTIVE = /^[ \t]*\/\/ @[a-zA-Z]+(?::.*)?$\n?/gm;
const CUT = '// ---cut---';
/** `+++추가+++`, `---삭제---`, `:::강조:::` (공백으로 시작·끝나지 않는 경우만) */
const MARKER = /(\+\+\+|---|:::)(?=\S)([\s\S]*?\S)\1/g;
const MARKER_CLASS: Record<string, string> = { '+++': 'add', '---': 'remove', ':::': 'highlight' };

function parseCode(text: string, lang: string) {
	let file: string | null = null;
	let copy = lang !== '' && lang !== 'dts';

	let source = text.replace(METADATA, (_, key: string, value: string) => {
		if (key === 'file') file = value;
		if (key === 'copy') copy = value === 'true';
		return '';
	});

	const cut = source.lastIndexOf(CUT);
	if (cut !== -1) source = source.slice(source.indexOf('\n', cut) + 1);
	source = source.replace(TWOSLASH_DIRECTIVE, '');
	source = source.replace(/^\n+/, '').trimEnd();

	// 강조 표시를 걷어내고 위치를 decoration 으로 기록 (줄 단위로 쪼갬)
	const decorations: DecorationItem[] = [];
	let code = '';
	let last = 0;
	for (const m of source.matchAll(MARKER)) {
		code += source.slice(last, m.index);
		let lineStart = code.length;
		code += m[2];
		last = m.index + m[0].length;

		for (const line of m[2].split('\n')) {
			const s = lineStart + (line.length - line.trimStart().length);
			const e = lineStart + line.length;
			if (e > s) decorations.push({ start: s, end: e, properties: { class: MARKER_CLASS[m[1]] } });
			lineStart += line.length + 1;
		}
	}
	code += source.slice(last);

	return { code, file: file as string | null, copy, decorations };
}

function highlight(code: string, lang: string, decorations: DecorationItem[]) {
	const language = LANGUAGE_MAP[lang] ?? 'text';
	try {
		return highlighter.codeToHtml(code, {
			lang: language,
			themes: { light: 'github-light', dark: 'github-dark' },
			decorations
		});
	} catch {
		return `<pre class="shiki"><code>${escapeHtml(code)}</code></pre>`;
	}
}

// ---------------------------------------------------------------------------

/**
 * 링크 정리
 * - 상대 링크(`routing#foo`, `../svelte-store`)는 현재 문서 기준 절대 경로로 바꾼다
 * - 이 사이트에 없는 경로(/playground, /tutorial, 옛 문서 주소 등)와
 *   자동 생성 API 문서 안의 앵커는 svelte.dev 로 보낸다
 *   (svelte.dev 는 옛 주소를 서버 리다이렉트로 처리하므로 그쪽에 맡긴다)
 */
function transformHref(href: string, options: RenderOptions) {
	if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('#') || href.startsWith('//')) {
		return href;
	}
	const url = new URL(href, `https://svelte.dev${options.path}`);
	const page = options.findPage(url.pathname);
	// 자동 생성 API 문서 안의 앵커는 이 사이트에 없으므로 원문으로
	if (!page || (page.generated && url.hash)) return url.href;
	return url.pathname === options.path ? url.hash || '#' : url.pathname + url.search + url.hash;
}

function blockquote(
	this: { parser: { parse(tokens: Tokens.Generic[]): string } },
	token: Tokens.Blockquote
) {
	let content = this.parser.parse(token.tokens);

	if (content.includes('[!LEGACY]')) {
		content = `<details class="legacy"><summary>레거시 모드</summary>${content.replace('[!LEGACY]', '')}</details>`;
	}

	if (content.includes('[!DETAILS]')) {
		const regex = /\[!DETAILS\] (.+)/;
		const match = regex.exec(content);
		if (match) {
			content = `<details><summary>${match[1]}</summary>${content.replace(regex, '')}</details>`;
		}
		return `<blockquote class="note">${content}</blockquote>`;
	}

	for (const [marker, cls] of [
		['[!NOTE]', 'note'],
		['[!CAUTION]', 'note caution']
	]) {
		if (content.includes(marker)) {
			return `<blockquote class="${cls}">${content.replace(marker, '')}</blockquote>`;
		}
	}

	return `<blockquote>${content}</blockquote>`;
}

export function renderMarkdown(body: string, options: RenderOptions) {
	const toc: TocItem[] = [];
	const headingStack: string[] = [];

	let generatedShown = false;
	body = body.replace(GENERATED_CONTENT, () => {
		if (generatedShown) return '';
		generatedShown = true;
		return `> [!NOTE] 이 부분은 원문 사이트에서 타입 정의를 바탕으로 자동 생성되는 API 문서라 아직 이곳에 표시하지 않습니다. [svelte.dev에서 보기](${options.upstreamUrl})`;
	});

	const marked = new Marked({
		gfm: true,
		walkTokens(token) {
			if (token.type === 'link') {
				const link = token as Tokens.Link;
				link.href = transformHref(link.href, options);
			}
		},
		renderer: {
			blockquote,

			heading({ tokens, depth }) {
				let text = this.parser.parseInline(tokens);

				// 번역문: `## 한글 제목 {#Original-heading}`
				let explicit: string | null = null;
				text = text.replace(/\s*\{#([^}]+)\}\s*$/, (_, id: string) => {
					explicit = id;
					return '';
				});

				headingStack[depth - 1] = explicit ?? slugify(text);
				headingStack.length = depth;
				const id = headingStack.filter(Boolean).join('-');
				const html = text.replace(/<\/?code>/g, '');

				if (depth === 2 || depth === 3) {
					toc.push({ depth, id, text: decodeHtmlEntities(html.replace(/<[^>]+>/g, '')) });
				}

				return `<h${depth} id="${escapeHtml(id)}"><a href="#${escapeHtml(id)}" class="permalink">${html}</a></h${depth}>\n`;
			},

			code({ text, lang = '' }) {
				const language = lang.split(/\s/)[0];
				const { code, file, copy, decorations } = parseCode(text, language);

				let controls = '';
				if (file) controls += `<span class="filename">${escapeHtml(file)}</span>`;
				if (copy) {
					controls += `<button type="button" class="copy" aria-label="코드 복사">복사</button>`;
				}

				return (
					`<div class="code-block">` +
					(controls ? `<div class="controls">${controls}</div>` : '') +
					highlight(code, language, decorations) +
					`</div>\n`
				);
			},

			html({ text }) {
				const start = /<!-- codeblock:start(?: ({.+}))? -->/.exec(text);
				if (start) {
					const { title } = start[1] ? (JSON.parse(start[1]) as { title?: string }) : {};
					return `<div class="code-group">${title ? `<div class="code-group-title">${escapeHtml(title)}</div>` : ''}`;
				}
				if (text.trim() === '<!-- codeblock:end -->') return '</div>';
				return text;
			}
		}
	});

	const html = marked.parse(body, { async: false });
	return { html, toc };
}
