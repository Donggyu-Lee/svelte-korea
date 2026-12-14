// 사이트 검색 색인 (빌드할 때 만든다). 검색창을 처음 열 때 한 번 받는다.
import { buildSearchIndex } from '#lib/server/search.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => Response.json(buildSearchIndex());
