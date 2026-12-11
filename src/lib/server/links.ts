import { findPagePath } from './docs.ts';
import { findLessonPath } from './tutorial.ts';

/** 이 사이트에 있는 경로인지 (문서·튜토리얼). 없으면 링크를 svelte.dev 로 보낸다 */
export function findSitePath(pathname: string) {
	return findPagePath(pathname) ?? findLessonPath(pathname);
}
