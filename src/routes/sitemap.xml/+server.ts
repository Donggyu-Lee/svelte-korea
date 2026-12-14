// 검색엔진용 사이트맵 (빌드할 때 만든다)
import { getAllPages } from '#lib/server/docs.ts';
import { getOrderedLessons } from '#lib/server/tutorial.ts';
import { SITE_URL } from '#lib/site.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const paths = [
		'/',
		...getAllPages().map((p) => `/docs/${p.pkg}/${p.slug}`),
		...getOrderedLessons().map((l) => `/tutorial/${l.topic}/${l.slug}`)
	];
	const urls = paths
		.map((p) => `\t<url><loc>${SITE_URL}${encodeURI(p).replaceAll('&', '&amp;')}</loc></url>`)
		.join('\n');
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
	return new Response(xml, { headers: { 'content-type': 'application/xml' } });
};
