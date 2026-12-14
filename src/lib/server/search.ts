import type { SearchEntry } from '#lib/search.ts';
import { PACKAGES, getSections } from './docs.ts';
import { findSitePath } from './links.ts';
import { renderMarkdown } from './markdown.ts';
import { decodeHtmlEntities } from './slug.ts';
import { getOrderedLessons } from './tutorial.ts';

/** 섹션 본문은 이 길이까지만 색인한다 (색인 크기와 검색 품질의 절충) */
const MAX_CONTENT = 600;

function toText(html: string) {
	return decodeHtmlEntities(
		html
			// 코드 블록(파일 이름·복사 버튼 포함)은 빼고
			.replace(/<pre[\s\S]*?<\/pre>/g, ' ')
			.replace(/<div class="(controls|code-group-title)">[\s\S]*?<\/div>/g, ' ')
			.replace(/<(details|summary)[^>]*>/g, ' ')
			.replace(/<[^>]+>/g, '')
	)
		.replace(/\s+/g, ' ')
		.trim();
}

/** 렌더링한 HTML 을 h2/h3 단위 섹션으로 나눈다 */
function splitSections(html: string) {
	const sections: { id: string; heading: string; html: string }[] = [];
	const re = /<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g;
	let last = { id: '', heading: '', start: 0 };
	for (let m = re.exec(html); m; m = re.exec(html)) {
		sections.push({ id: last.id, heading: last.heading, html: html.slice(last.start, m.index) });
		last = { id: m[2], heading: toText(m[3]), start: m.index + m[0].length };
	}
	sections.push({ id: last.id, heading: last.heading, html: html.slice(last.start) });
	return sections;
}

export function buildSearchIndex(): SearchEntry[] {
	const entries: SearchEntry[] = [];
	const add = (href: string, title: string, breadcrumbs: string[], html: string) => {
		for (const s of splitSections(html)) {
			const content = toText(s.html).slice(0, MAX_CONTENT);
			if (s.id && !content && !s.heading) continue;
			entries.push({
				id: entries.length,
				href: s.id ? `${href}#${s.id}` : href,
				title: s.heading || title,
				breadcrumbs: s.id ? [...breadcrumbs, title] : breadcrumbs,
				content
			});
		}
	};

	for (const pkg of Object.keys(PACKAGES) as (keyof typeof PACKAGES)[]) {
		for (const section of getSections(pkg)) {
			for (const page of section.pages) {
				const path = `/docs/${pkg}/${page.slug}`;
				const { html } = renderMarkdown(page.body, {
					path,
					upstreamUrl: `https://svelte.dev${path}`,
					findPage: findSitePath
				});
				add(path, page.title, [PACKAGES[pkg].title, section.title], html);
			}
		}
	}

	for (const lesson of getOrderedLessons()) {
		const path = `/tutorial/${lesson.topic}/${lesson.slug}`;
		const { html } = renderMarkdown(lesson.body, {
			path,
			upstreamUrl: `https://svelte.dev${path}`,
			findPage: findSitePath
		});
		add(path, lesson.title, ['튜토리얼', lesson.part.title, lesson.chapter.title], html);
	}

	return entries;
}
