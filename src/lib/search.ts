/** 사이트 검색 색인 항목 (빌드 때 search.json 으로 만들고, 브라우저에서 MiniSearch 로 검색한다) */
export interface SearchEntry {
	id: number;
	href: string;
	/** 소제목, 없으면 페이지 제목 */
	title: string;
	/** 예: ['SvelteKit', '핵심 개념', '라우팅'] */
	breadcrumbs: string[];
	content: string;
}
