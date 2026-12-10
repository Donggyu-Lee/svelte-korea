---
title: 용어집
sourceHash: 658d3048993f
status: draft
---

SvelteKit의 핵심은 설정을 폭넓게 바꿀 수 있는 렌더링 엔진입니다. 이 절에서는 렌더링을 이야기할 때 쓰는 몇 가지 용어를 설명합니다. 이 옵션들을 설정하는 방법은 위의 문서를 참고하세요.

## CSR {#CSR}

클라이언트 사이드 렌더링(client-side rendering, CSR)은 웹 브라우저에서 JavaScript로 페이지 콘텐츠를 생성하는 방식입니다.

SvelteKit은 최초 문서를 불러온 뒤에는 기본적으로 클라이언트 사이드 렌더링을 사용하며, [`csr = false` 페이지 옵션](page-options#csr)으로 JavaScript를 끌 수 있습니다.

## 엣지 {#Edge}

엣지 렌더링(rendering on the edge)은 사용자와 가까운 콘텐츠 전송 네트워크(CDN)에서 애플리케이션을 렌더링하는 방식입니다. 페이지의 요청과 응답이 이동하는 거리가 짧아지므로 지연 시간이 줄어듭니다.

## 하이브리드 앱 {#Hybrid-app}

SvelteKit은 기본적으로 하이브리드 렌더링 모드를 사용합니다. 최초 HTML은 서버에서 불러오고(SSR), 이후 내비게이션에서는 클라이언트 사이드 렌더링(CSR)으로 페이지 콘텐츠를 갱신합니다.

## 하이드레이션 {#Hydration}

Svelte 컴포넌트는 상태를 저장하고, 상태가 바뀌면 DOM을 업데이트합니다. SSR 중에 데이터를 가져오면 SvelteKit은 기본적으로 이 데이터를 저장해 두었다가 서버에서 렌더링한 HTML과 함께 클라이언트로 전송합니다. 덕분에 클라이언트는 같은 API endpoint를 다시 호출하지 않고도 그 데이터로 컴포넌트를 초기화할 수 있습니다. 그런 다음 Svelte가 DOM이 예상한 상태인지 확인하고 이벤트 리스너를 연결하는데, 이 과정을 하이드레이션이라고 합니다. 컴포넌트가 완전히 하이드레이트되면 새로 만든 Svelte 컴포넌트와 똑같이 속성 변경에 반응할 수 있습니다.

SvelteKit은 기본적으로 페이지를 하이드레이트하며, [`csr = false` 페이지 옵션](page-options#csr)으로 JavaScript를 끌 수 있습니다.

## ISR {#ISR}

점진적 정적 재생성(incremental static regeneration, ISR)을 사용하면 다시 배포하지 않고도 방문자가 페이지를 요청하는 시점에 사이트의 정적 페이지를 생성할 수 있습니다. 페이지 수가 많은 [SSG](#SSG) 사이트와 비교해 빌드 시간을 줄일 수 있습니다. [`adapter-vercel`로 ISR](adapter-vercel#Incremental-Static-Regeneration)을 사용할 수 있습니다.

## MPA {#MPA}

JavaScript가 아닌 언어로 작성한 애플리케이션처럼, 페이지를 볼 때마다 서버에서 렌더링하는 전통적인 애플리케이션을 흔히 멀티 페이지 앱(multi-page app, MPA)이라고 부릅니다.

## 사전 렌더링 {#Prerendering}

사전 렌더링은 빌드 시점에 페이지 콘텐츠를 계산해 HTML을 저장해 두고 그대로 보여 주는 방식입니다. 전통적인 서버 렌더링 페이지와 장점이 같으면서도 방문자마다 페이지를 다시 계산하지 않으므로, 방문자가 늘어나도 거의 비용 없이 확장할 수 있습니다. 대신 빌드 과정이 더 무거워지고, 사전 렌더링한 콘텐츠는 애플리케이션의 새 버전을 빌드하고 배포해야만 갱신할 수 있습니다.

콘텐츠를 사전 렌더링하려면, 서버에 직접 접근한 두 사용자가 항상 같은 콘텐츠를 받아야 하고 페이지에 [action](form-actions)이 없어야 합니다. 페이지의 매개변수에 따라 불러오는 콘텐츠라도 모든 사용자가 같은 사전 렌더링 결과를 본다면 사전 렌더링할 수 있습니다. 모든 페이지를 사전 렌더링하는 것을 [정적 사이트 생성](#SSG)이라고도 합니다.

사전 렌더링한 페이지가 정적 콘텐츠로 한정되는 것은 아닙니다. 사용자별 데이터를 클라이언트에서 가져와 렌더링한다면 개인화된 페이지도 만들 수 있습니다. 다만 그 콘텐츠에는 위에서 설명한 대로 SSR을 하지 않는 데 따른 단점이 있습니다.

SvelteKit에서는 [`prerender` 페이지 옵션](page-options#prerender)과 `vite.config.js`에 있는 SvelteKit 플러그인의 [`prerender` 설정](@sveltejs-kit-vite#prerender)으로 사전 렌더링을 제어할 수 있습니다.

## PWA {#PWA}

프로그레시브 웹 앱(progressive web app, PWA)은 웹 API와 기술로 만들었지만 모바일 앱이나 데스크톱 앱처럼 동작하는 앱입니다. [PWA로 제공하는 사이트는 설치](https://web.dev/learn/pwa/installation)할 수 있어서, 런처나 홈 화면, 시작 메뉴에 애플리케이션 바로 가기를 추가할 수 있습니다. 많은 PWA가 [service worker](service-workers)를 사용해 오프라인 기능을 구현합니다.

## 라우팅 {#Routing}

기본적으로 링크를 클릭하거나 브라우저의 앞으로·뒤로 버튼을 사용해 새 페이지로 이동하려고 하면, SvelteKit이 이 내비게이션을 가로채서 직접 처리합니다. 브라우저가 대상 페이지를 얻으려고 서버에 요청을 보내지 않습니다. 그 대신 SvelteKit은 새 페이지의 컴포넌트를 렌더링해 클라이언트에 표시된 콘텐츠를 갱신하고, 이 컴포넌트가 필요한 API endpoint를 호출할 수 있습니다. 이렇게 내비게이션 시도에 반응해 클라이언트에서 페이지를 갱신하는 과정을 클라이언트 사이드 라우팅이라고 합니다.

SvelteKit은 기본적으로 클라이언트 사이드 라우팅을 사용하며, [`data-sveltekit-reload`](link-options#data-sveltekit-reload)로 건너뛸 수 있습니다.

## SPA {#SPA}

싱글 페이지 앱(single-page app, SPA)은 서버로 가는 모든 요청이 하나의 HTML 파일을 불러오고, 이 파일이 요청된 URL에 따라 클라이언트 사이드 렌더링을 하는 애플리케이션입니다. 모든 내비게이션을 클라이언트 사이드 라우팅이라는 과정으로 클라이언트에서 처리하며, 페이지별 콘텐츠만 갱신하고 공통 레이아웃 요소는 대체로 그대로 유지합니다. 이 사이트에서 SPA라고 하면, 최초 요청에 빈 셸만 제공하는 이 정의를 뜻합니다. 최초 요청에 HTML을 제공하는 [하이브리드 앱](#Hybrid-app)과 혼동하지 마세요. SPA는 렌더링을 시작하기 전에 네트워크 왕복이 두 번 필요해서 성능에 큰 영향을 줍니다. SPA 모드는 성능과 SEO에 큰 악영향을 주므로, 모바일 앱에 감싸서 쓰는 경우처럼 아주 제한된 상황에서만 권장합니다.

SvelteKit에서는 [`adapter-static`으로 SPA를 빌드](single-page-apps)할 수 있습니다.

## SSG {#SSG}

정적 사이트 생성(Static Site Generation, SSG)은 모든 페이지를 사전 렌더링한 사이트를 가리키는 용어입니다. 사이트 전체를 사전 렌더링하면 SSR을 수행할 서버를 유지하거나 비용을 낼 필요가 없다는 장점이 있습니다. 한 번 생성한 사이트는 CDN에서 제공할 수 있어 "첫 바이트까지의 시간(time to first byte)" 성능이 뛰어납니다. 이런 전달 방식을 흔히 JAMstack이라고 부릅니다.

SvelteKit에서는 [`adapter-static`](adapter-static)을 사용하거나, [`prerender` 페이지 옵션](page-options#prerender) 또는 `vite.config.js`에 있는 SvelteKit 플러그인의 [`prerender` 설정](@sveltejs-kit-vite#prerender)으로 모든 페이지를 [사전 렌더링](#Prerendering)하도록 설정해 정적 사이트를 생성할 수 있습니다.

## SSR {#SSR}

서버 사이드 렌더링(server-side rendering, SSR)은 서버에서 페이지 콘텐츠를 생성하는 방식입니다. 성능과 SEO 면에서 SSR이나 사전 렌더링으로 서버에서 페이지 콘텐츠를 반환하는 방식을 강력히 권장합니다. SPA에서 필요한 추가 왕복을 없애 성능을 크게 높이고, JavaScript가 실패하거나 꺼져 있어도 사용자가 앱을 이용할 수 있습니다. JavaScript가 꺼져 있는 경우는 [생각보다 자주](https://kryogenix.org/code/browser/everyonehasjs.html) 일어납니다. 클라이언트에서 동적으로 생성한 콘텐츠를 색인하는 검색 엔진도 있지만, 그런 경우에도 시간이 더 오래 걸릴 가능성이 높습니다.

SvelteKit은 기본적으로 최초 페이지 요청을 서버 사이드에서 렌더링합니다. [`ssr` 페이지 옵션](page-options#ssr)으로 SSR을 끌 수 있습니다.
