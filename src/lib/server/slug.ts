/**
 * 제목 id 규칙 — svelte.dev site-kit (packages/site-kit/src/lib/markdown/utils.ts) 의 slugify 와 동일 (MIT).
 * 렌더러와 번역 스크립트가 함께 쓴다. 바꾸면 원문 앵커 링크가 깨지므로 원문 규칙이 바뀔 때만 수정할 것.
 */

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

export function decodeHtmlEntities(text: string) {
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
