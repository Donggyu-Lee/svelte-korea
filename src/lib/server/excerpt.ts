import { decodeHtmlEntities } from './slug.ts';

/** 렌더링한 본문 HTML 에서 첫 문단을 뽑아 meta description 으로 쓴다 */
export function excerpt(html: string, max = 160): string | undefined {
	for (const [, inner] of html.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
		const text = decodeHtmlEntities(inner.replace(/<[^>]+>/g, ''))
			.replace(/\s+/g, ' ')
			.trim();
		if (text.length < 20) continue;
		return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
	}
	return undefined;
}
