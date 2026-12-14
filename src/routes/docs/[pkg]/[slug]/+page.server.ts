import { error } from '@sveltejs/kit';
import { getAllPages, getOrderedPages, getPage, getSourceInfo, isPkg } from '#lib/server/docs.ts';
import { findSitePath } from '#lib/server/links.ts';
import { excerpt } from '#lib/server/excerpt.ts';
import { renderMarkdown } from '#lib/server/markdown.ts';
import { REPO_URL } from '#lib/site.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	getAllPages().map((p) => ({ pkg: p.pkg, slug: p.slug }));

export const load: PageServerLoad = ({ params }) => {
	if (!isPkg(params.pkg)) error(404, '문서를 찾을 수 없습니다');
	const page = getPage(params.pkg, params.slug);
	if (!page) error(404, '문서를 찾을 수 없습니다');

	const upstreamUrl = `https://svelte.dev/docs/${page.pkg}/${page.slug}`;
	const { html, toc } = renderMarkdown(page.body, {
		path: `/docs/${page.pkg}/${page.slug}`,
		upstreamUrl,
		findPage: findSitePath
	});

	const ordered = getOrderedPages(page.pkg);
	const index = ordered.indexOf(page);
	const link = (p: (typeof ordered)[number] | undefined) =>
		p ? { slug: p.slug, title: p.title } : null;

	const source = getSourceInfo(page.pkg);
	const sourcePath = page.file.slice(page.pkg.length + 1);
	const repoPath = source.repo.replace(/\.git$/, '');

	return {
		title: page.title,
		description: excerpt(html),
		html,
		toc,
		translated: page.translated,
		outdated: page.outdated,
		reviewed: page.reviewed,
		prev: link(ordered[index - 1]),
		next: link(ordered[index + 1]),
		upstreamUrl,
		sourceUrl: `${repoPath}/blob/${source.commit}/documentation/docs/${sourcePath}`,
		editUrl: page.translated
			? `${REPO_URL}/edit/main/content/ko/${page.file}`
			: `${REPO_URL}/new/main/content/ko/${page.file.slice(0, page.file.lastIndexOf('/'))}`
	};
};
