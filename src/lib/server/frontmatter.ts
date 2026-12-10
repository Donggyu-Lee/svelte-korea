const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/**
 * 맨 앞 frontmatter의 `key: value` 한 줄짜리 값만 읽는다 (중첩 YAML은 지원하지 않음).
 * 문서 frontmatter는 title, tags 같은 단순 값뿐이라 YAML 파서까지는 필요 없다.
 */
export function parseFrontmatter(md: string): { data: Record<string, string>; body: string } {
	const match = md.match(FRONTMATTER);
	if (!match) return { data: {}, body: md };

	const data: Record<string, string> = {};
	for (const line of match[1].split(/\r?\n/)) {
		const m = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
		if (m) data[m[1]] = m[2].trim().replace(/^(['"])(.*)\1$/, '$2');
	}
	return { data, body: md.slice(match[0].length) };
}
