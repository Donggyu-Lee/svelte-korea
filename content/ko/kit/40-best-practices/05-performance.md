---
title: 성능
sourceHash: 649bde5036a6
status: draft
---

SvelteKit은 기본적으로 애플리케이션이 최대한 빠르게 동작하도록 많은 작업을 처리합니다.

- 코드 분할(code-splitting): 현재 페이지에 필요한 코드만 로드합니다
- 에셋 프리로딩: 파일이 다른 파일을 요청하는 '워터폴'을 방지합니다
- 파일 해싱: 에셋을 영구적으로 캐시할 수 있습니다
- 요청 병합: 서로 다른 서버 `load` 함수에서 가져오는 데이터를 하나의 HTTP 요청으로 묶습니다
- 병렬 로딩: 서로 다른 유니버설 `load` 함수가 동시에 데이터를 가져옵니다
- 데이터 인라이닝: 서버 렌더링 중 `fetch`로 보낸 요청을 새 요청 없이 브라우저에서 그대로 재현할 수 있습니다
- 보수적인 무효화: `load` 함수는 꼭 필요할 때만 다시 실행됩니다
- 사전 렌더링(필요하면 라우트별로 설정 가능): 동적 데이터가 없는 페이지를 즉시 제공할 수 있습니다
- 링크 프리로딩: 클라이언트 사이드 내비게이션에 필요한 데이터와 코드를 미리 예측해서 가져옵니다

그래도 느려지는 원인을 (아직) 모두 없앨 수는 없습니다. 최고의 성능을 끌어내려면 아래 팁을 염두에 두세요.

## 문제 진단 {#Diagnosing-issues}

Google의 [PageSpeed Insights](https://pagespeed.web.dev/)와 (더 고급 분석을 원한다면) [WebPageTest](https://www.webpagetest.org/)는 이미 인터넷에 배포된 사이트의 성능 특성을 파악하는 데 아주 좋은 도구입니다.

브라우저에도 사이트를 분석할 수 있는 유용한 개발자 도구가 들어 있습니다. 배포된 사이트든 로컬에서 실행 중인 사이트든 사용할 수 있습니다.

* Chrome - [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview#devtools), [Network](https://developer.chrome.com/docs/devtools/network), [Performance](https://developer.chrome.com/docs/devtools/performance) 개발자 도구
* Edge - [Lighthouse](https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/lighthouse/lighthouse-tool), [Network](https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/network/), [Performance](https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/evaluate-performance/) 개발자 도구
* Firefox - [Network](https://firefox-source-docs.mozilla.org/devtools-user/network_monitor/), [Performance](https://hacks.mozilla.org/2022/03/performance-tool-in-firefox-devtools-reloaded/) 개발자 도구
* Safari - [웹페이지 성능 향상하기](https://developer.apple.com/library/archive/documentation/NetworkingInternetWeb/Conceptual/Web_Inspector_Tutorial/EnhancingyourWebpagesPerformance/EnhancingyourWebpagesPerformance.html)

로컬에서 `dev` 모드로 실행하는 사이트는 프로덕션 앱과 동작이 다르므로, 성능 테스트는 빌드한 뒤 [preview](building-your-app#Preview-your-app) 모드에서 해야 합니다.

### 계측 {#Instrumenting}

브라우저의 네트워크 탭에서 API 호출이 오래 걸리는 것을 발견했고 그 이유를 알고 싶다면, [OpenTelemetry](https://opentelemetry.io/)나 [Server-Timing 헤더](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Server-Timing) 같은 도구로 백엔드를 계측(instrumenting)하는 방법을 고려해 보세요.

## 에셋 최적화 {#Optimizing-assets}

### 이미지 {#Images}

이미지 파일 크기를 줄이는 것은 사이트 성능에 가장 큰 영향을 주는 개선 중 하나인 경우가 많습니다. Svelte는 이를 쉽게 해 주는 `@sveltejs/enhanced-img` 패키지를 제공합니다. 자세한 내용은 [이미지](images) 페이지를 참고하세요. 또한 Lighthouse를 사용하면 가장 문제가 되는 이미지를 찾아내는 데 도움이 됩니다.

### 비디오 {#Videos}

비디오 파일은 매우 클 수 있으므로 최적화에 각별히 신경 써야 합니다.

- [Handbrake](https://handbrake.fr/) 같은 도구로 비디오를 압축하세요. `.webm`이나 `.mp4`처럼 웹에 적합한 형식으로 변환하는 것도 고려해 보세요.
- 스크롤하지 않으면 보이지 않는 위치의 비디오는 `preload="none"`으로 [지연 로딩](https://web.dev/articles/lazy-loading-video)할 수 있습니다(단, 사용자가 재생을 시작할 때는 재생이 느려집니다).
- [FFmpeg](https://ffmpeg.org/) 같은 도구로 음소거된 비디오의 오디오 트랙을 제거하세요.

### 폰트 {#Fonts}

SvelteKit은 사용자가 페이지를 방문할 때 핵심 `.js`와 `.css` 파일을 자동으로 프리로드하지만, 폰트는 기본적으로 프리로드하지 *않습니다*. CSS에서 참조하지만 현재 페이지에서는 실제로 쓰이지 않는 폰트 굵기처럼 불필요한 파일을 내려받게 될 수 있기 때문입니다. 그렇더라도 폰트를 올바르게 프리로드하면 사이트가 체감되는 속도가 크게 달라질 수 있습니다. [`handle`](hooks#handle) hook에서 폰트를 포함하는 `preload` 필터와 함께 `resolve`를 호출하면 됩니다.

```js
/// file: src/hooks.server.js
/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	return resolve(event, {
		preload: (asset) => {
			if (asset.type === 'font') {
				return asset.filename === 'node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2';
			}

			return true;
		}
	});
}
```

`filename`은 프로젝트 루트를 기준으로 한 소스 파일 이름이며, JS와 CSS 에셋은 Vite가 번들하므로 `asset.type === 'font'`일 때만 사용할 수 있습니다.

폰트를 [서브셋](https://web.dev/learn/performance/optimize-web-fonts#subset_your_web_fonts)으로 만들면 폰트 파일 크기를 줄일 수 있습니다.

## 코드 크기 줄이기 {#Reducing-code-size}

### Svelte 버전 {#Svelte-version}

최신 버전의 Svelte를 사용하길 권장합니다. Svelte 5는 Svelte 4보다 작고 빠르며, Svelte 4는 Svelte 3보다 작고 빠릅니다.

### 패키지 {#Packages}

[`rollup-plugin-visualizer`](https://www.npmjs.com/package/rollup-plugin-visualizer)를 사용하면 어떤 패키지가 사이트 크기에 가장 크게 기여하는지 파악하는 데 도움이 됩니다. 빌드 결과물을 직접 살펴보거나(출력을 읽기 쉽게 하려면 [Vite 설정](https://vitejs.dev/config/build-options.html#build-minify)에 `build: { minify: false }`를 사용하되, 앱을 배포하기 전에 반드시 되돌리세요) 브라우저 개발자 도구의 네트워크 탭을 통해서도 제거할 코드를 찾을 수 있습니다.

### 외부 스크립트 {#External-scripts}

브라우저에서 실행되는 서드파티 스크립트의 수를 최소화하세요. 예를 들어 JavaScript 기반 분석 도구 대신, SvelteKit adapter를 제공하는 많은 플랫폼이 지원하는 서버 사이드 구현을 사용해 보세요. [Cloudflare](https://www.cloudflare.com/web-analytics/), [Netlify](https://docs.netlify.com/monitor-sites/site-analytics/), [Vercel](https://vercel.com/docs/analytics)이 그 예입니다.

서드파티 스크립트를 웹 워커에서 실행하려면(메인 스레드가 차단되지 않습니다) [Partytown의 SvelteKit 통합](https://partytown.qwik.dev/sveltekit/)을 사용하세요.

### 선택적 로딩 {#Selective-loading}

정적 `import` 선언으로 가져온 코드는 페이지의 나머지 코드와 함께 자동으로 번들됩니다. 특정 조건을 만족할 때만 필요한 코드가 있다면, 동적 `import(...)` 형식을 사용해 컴포넌트를 선택적으로 지연 로딩하세요.

## 내비게이션 {#Navigation}

### 프리로딩 {#Preloading}

[링크 옵션](link-options)을 사용하면 필요한 코드와 데이터를 미리 가져와 클라이언트 사이드 내비게이션 속도를 높일 수 있습니다. 새 SvelteKit 앱을 만들면 `<body>` 요소에 기본으로 설정되어 있습니다.

### 중요하지 않은 데이터 {#Non-essential-data}

바로 필요하지 않고 로딩이 느린 데이터는, `load` 함수가 반환하는 객체에 데이터 자체 대신 프로미스를 담을 수 있습니다. 서버 `load` 함수에서는 내비게이션(또는 최초 페이지 로드) 이후에 데이터가 [스트리밍](load#Streaming-with-promises)됩니다.

### 워터폴 방지 {#Preventing-waterfalls}

성능을 가장 크게 떨어뜨리는 요인 중 하나가 *워터폴*입니다. 워터폴은 요청이 순차적으로 이어지는 현상을 말합니다. 서버에서도 브라우저에서도 발생할 수 있지만, 모바일 사용자가 먼 서버를 호출하는 경우처럼 데이터가 더 멀리, 또는 더 느린 네트워크를 거쳐야 할 때 특히 큰 비용이 듭니다.

브라우저에서는 HTML이 요청 체인을 시작할 때 워터폴이 생길 수 있습니다. 예를 들어 JS를 요청하고, 그 JS가 CSS를 요청하고, 다시 그 CSS가 배경 이미지와 웹 폰트를 요청하는 식입니다. SvelteKit은 [`modulepreload`](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel/modulepreload) 태그나 헤더를 추가해 이런 종류의 문제를 대부분 해결해 주지만, 추가로 프리로드해야 하는 리소스가 있는지 [개발자 도구의 네트워크 탭](#Diagnosing-issues)에서 확인해야 합니다.
- [웹 폰트](#Optimizing-assets-Fonts)는 직접 처리해야 하므로 특히 주의하세요.
- [싱글 페이지 앱(SPA) 모드](single-page-apps)를 켜면 이런 워터폴이 생깁니다. SPA 모드에서는 빈 페이지가 생성되고, 이 페이지가 JavaScript를 가져와 마지막에 페이지를 로드하고 렌더링합니다. 그 결과 픽셀 하나를 표시하기 전에 네트워크 왕복이 추가로 발생합니다.

백엔드 호출에서도 브라우저와 서버를 가리지 않고 워터폴이 발생할 수 있습니다. 예를 들어 유니버설 `load` 함수가 API를 호출해 현재 사용자를 가져오고, 그 응답의 정보로 저장된 항목 목록을 가져오고, *그* 응답으로 각 항목의 상세 정보를 가져오면 브라우저는 순차적인 요청을 여러 번 보내게 됩니다. 이는 성능에 치명적이며, 백엔드에서 물리적으로 멀리 떨어진 사용자에게는 특히 그렇습니다.
- 이 문제는 [서버 `load` 함수](load#Universal-vs-server)를 사용해 의존 관계에 있는 백엔드 서비스로의 요청을 브라우저가 아닌 서버에서 보내는 방식으로 피할 수 있습니다. 다만 서버 `load` 함수도 워터폴에서 자유롭지는 않습니다(지연 시간이 긴 왕복이 거의 없으므로 비용은 훨씬 적습니다). 예를 들어 데이터베이스에서 현재 사용자를 조회한 뒤 그 데이터로 저장된 항목 목록을 두 번째 쿼리로 조회하는 것보다, 데이터베이스 조인을 사용해 쿼리 하나로 처리하는 편이 대개 더 빠릅니다.

## 호스팅 {#Hosting}

지연 시간을 최소화하려면 프론트엔드를 백엔드와 같은 데이터 센터에 두어야 합니다. 중앙 백엔드가 없는 사이트라면 많은 SvelteKit adapter가 *엣지*(edge) 배포를 지원합니다. 엣지 배포는 각 사용자의 요청을 가까운 서버에서 처리하는 방식이며, 로딩 시간을 크게 줄일 수 있습니다. 일부 adapter는 [라우트별 배포 설정](page-options#config)까지 지원합니다. 이미지를 CDN(보통 엣지 네트워크입니다)에서 제공하는 것도 고려해 보세요. 많은 SvelteKit adapter의 호스트가 이를 자동으로 처리합니다.

호스트가 HTTP/2 이상을 사용하는지 확인하세요. Vite의 코드 분할은 캐시 효율을 높이기 위해 작은 파일을 많이 만들며, 덕분에 뛰어난 성능을 얻을 수 있습니다. 하지만 이는 HTTP/2로 파일을 병렬로 로드할 수 있다는 전제에서 성립합니다.

## 더 읽을거리 {#Further-reading}

성능이 좋은 SvelteKit 앱을 만드는 일은 대체로 성능이 좋은 일반 웹 앱을 만드는 일과 같습니다. [Core Web Vitals](https://web.dev/explore/learn-core-web-vitals) 같은 일반적인 성능 자료의 정보를 여러분이 만드는 어떤 웹 경험에도 적용할 수 있습니다.
