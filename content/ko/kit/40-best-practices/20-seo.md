---
title: SEO
sourceHash: 05e863f45f81
status: draft
---

SEO에서 가장 중요한 것은 웹 곳곳에서 널리 링크되는 양질의 콘텐츠를 만드는 일입니다. 다만 검색 순위가 높은 사이트를 만들려면 몇 가지 기술적인 부분도 고려해야 합니다.

## 기본 제공 기능 {#Out-of-the-box}

### SSR {#SSR}

최근 몇 년 사이 검색 엔진이 클라이언트 사이드 JavaScript로 렌더링한 콘텐츠를 인덱싱하는 능력이 좋아졌지만, 서버 사이드에서 렌더링한 콘텐츠가 더 자주, 더 안정적으로 인덱싱됩니다. SvelteKit은 기본적으로 SSR을 사용합니다. [`handle`](hooks#handle)에서 SSR을 끌 수도 있지만, 꼭 필요한 이유가 없다면 켜 두세요.

> [!NOTE] SvelteKit의 렌더링 방식은 설정으로 폭넓게 조정할 수 있으므로, 필요하다면 [동적 렌더링(dynamic rendering)](https://developers.google.com/search/docs/advanced/javascript/dynamic-rendering)을 구현할 수 있습니다. SSR에는 SEO 외에도 여러 장점이 있으므로 일반적으로는 권장하지 않습니다.

### 성능 {#Performance}

[Core Web Vitals](https://web.dev/vitals/#core-web-vitals) 같은 지표는 검색 엔진 순위에 영향을 줍니다. Svelte와 SvelteKit은 오버헤드가 최소한이라 고성능 사이트를 만들기 쉽습니다. Google의 [PageSpeed Insights](https://pagespeed.web.dev/)나 [Lighthouse](https://developers.google.com/web/tools/lighthouse)로 사이트 성능을 테스트할 수 있습니다. SvelteKit의 기본 [하이브리드 렌더링](glossary#Hybrid-app) 모드를 사용하고 [이미지를 최적화](images)하는 등 몇 가지 핵심 조치만으로도 사이트 속도를 크게 개선할 수 있습니다. 자세한 내용은 [성능 페이지](performance)를 참고하세요.

### 정규화된 URL {#Normalized-URLs}

중복 URL은 SEO에 좋지 않으므로, SvelteKit은 끝에 슬래시가 붙은 경로명을 슬래시가 없는 경로명으로 리디렉션합니다. [설정](page-options#trailingSlash)에 따라서는 반대로 동작할 수도 있습니다.

## 수동 설정 {#Manual-setup}

### &lt;title&gt;과 &lt;meta&gt; {#title-and-meta}

모든 페이지에는 [`<svelte:head>`](../svelte/svelte-head) 안에 잘 작성한 고유한 `<title>`과 `<meta name="description">` 요소를 넣어야 합니다. 설명이 충실한 제목과 설명을 쓰는 방법, 그리고 검색 엔진이 콘텐츠를 이해하기 쉽게 만드는 그 밖의 제안은 Google의 [Lighthouse SEO 감사](https://web.dev/lighthouse-seo/) 문서에서 확인할 수 있습니다.

> [!NOTE] 흔히 쓰는 패턴은 페이지의 [`load`](load) 함수에서 SEO 관련 `data`를 반환하고, 이를 루트 [레이아웃](routing#layout)의 `<svelte:head>`에서 ([`page.data`]($app-state)로) 사용하는 것입니다.

### 사이트맵 {#Sitemaps}

[사이트맵](https://developers.google.com/search/docs/advanced/sitemaps/build-sitemap)은 특히 콘텐츠 양이 많을 때, 검색 엔진이 사이트 안의 페이지에 우선순위를 매기는 데 도움이 됩니다. endpoint를 사용해 사이트맵을 동적으로 만들 수 있습니다.

```js
/// file: src/routes/sitemap.xml/+server.js
export async function GET() {
	return new Response(
		`
		<?xml version="1.0" encoding="UTF-8" ?>
		<urlset
			xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
			xmlns:xhtml="http://www.w3.org/1999/xhtml"
			xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
			xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
			xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
			xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"
		>
			<!-- <url> elements go here -->
		</urlset>`.trim(),
		{
			headers: {
				'Content-Type': 'application/xml'
			}
		}
	);
}
```
