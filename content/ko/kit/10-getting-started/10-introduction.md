---
title: 소개
sourceHash: 1db445cab01e
status: draft
---

## 시작하기 전에 {#Before-we-begin}

> [!NOTE] Svelte나 SvelteKit이 처음이라면 [인터랙티브 튜토리얼](/tutorial/kit)을 먼저 살펴보시길 권합니다.
>
> 막히는 부분이 있다면 [Discord 채팅방](/chat)에서 도움을 요청하세요.

## SvelteKit이란? {#What-is-SvelteKit}

SvelteKit은 [Svelte](../svelte)로 견고하고 성능 좋은 웹 애플리케이션을 빠르게 개발하기 위한 프레임워크입니다. React를 사용해 왔다면 SvelteKit은 Next와 비슷하고, Vue를 사용해 왔다면 Nuxt와 비슷합니다.

SvelteKit으로 만들 수 있는 애플리케이션의 종류가 궁금하다면 [프로젝트 유형에 관한 문서](project-types)를 참고하세요.

## Svelte란? {#What-is-Svelte}

간단히 말해, Svelte는 내비게이션 바, 댓글 영역, 문의 양식처럼 사용자가 브라우저에서 보고 상호작용하는 사용자 인터페이스 컴포넌트를 작성하는 방법입니다. Svelte 컴파일러는 컴포넌트를 페이지의 HTML을 렌더링하는 JavaScript와 페이지의 스타일을 지정하는 CSS로 변환합니다. 이 가이드의 나머지 내용을 이해하는 데 Svelte를 알아야 하는 것은 아니지만, 알고 있으면 도움이 됩니다. 더 알아보고 싶다면 [Svelte 튜토리얼](/tutorial)을 확인하세요.

## SvelteKit과 Svelte의 차이 {#SvelteKit-vs-Svelte}

Svelte는 UI 컴포넌트를 렌더링합니다. 이 컴포넌트들을 조합해 Svelte만으로 페이지 전체를 렌더링할 수도 있지만, 앱 전체를 작성하려면 Svelte 외에 더 많은 것이 필요합니다.

SvelteKit은 최신 모범 사례를 따르면서 개발 중 흔히 마주치는 문제의 해결책을 제공해, 웹 앱을 만드는 일을 도와줍니다. 링크를 클릭하면 UI를 업데이트하는 [라우터](glossary#Routing) 같은 기본 기능부터 고급 기능까지 두루 갖추고 있습니다. 주요 기능은 다음과 같습니다. 필요한 최소한의 코드만 로드하는 [빌드 최적화](https://vitejs.dev/guide/features.html#build-optimizations), [오프라인 지원](service-workers), 사용자가 이동하기 전에 페이지를 미리 불러오는 [프리로딩](link-options#data-sveltekit-preload-data), 앱의 각 부분을 서버에서 [SSR](glossary#SSR)로, 브라우저에서 [클라이언트 사이드 렌더링](glossary#CSR)으로, 또는 빌드 시점에 [사전 렌더링](glossary#Prerendering)으로 처리하도록 하는 [설정 가능한 렌더링](page-options), [이미지 최적화](images) 등입니다. 모든 최신 모범 사례를 갖춘 앱을 만드는 일은 지독하게 복잡하지만, SvelteKit이 따분한 일을 모두 대신 처리해 주므로 여러분은 창의적인 작업에 집중할 수 있습니다.

SvelteKit은 [Vite](https://vitejs.dev/)와 [Svelte 플러그인](https://github.com/sveltejs/vite-plugin-svelte)을 활용해 [핫 모듈 교체(Hot Module Replacement, HMR)](https://github.com/sveltejs/vite-plugin-svelte/blob/main/docs/config.md#hot)를 수행하므로, 코드 변경 사항이 브라우저에 즉시 반영되어 매우 빠르고 기능이 풍부한 개발 경험을 제공합니다.
