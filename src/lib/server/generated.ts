/**
 * 원문 사이트(svelte.dev)에서 타입 정의 등으로 자동 생성해 끼워 넣는 부분의 표시.
 * 이 사이트는 아직 이 내용을 만들지 않으므로, 해당 문서의 앵커 링크는 svelte.dev 로 보낸다.
 */
export const GENERATED_CONTENT = /^> (?:MODULE|MODULES|TYPES|EXPANDED_TYPES|EXPORT_SNIPPET)\b.*$/gm;

/** `@include .generated/x.md` — 같은 폴더의 조각 파일을 끼워 넣는다 (원문에 포함되어 있음) */
export const INCLUDE = /^@include (.+)$/gm;

export function hasGeneratedContent(body: string): boolean {
	GENERATED_CONTENT.lastIndex = 0;
	return GENERATED_CONTENT.test(body);
}
