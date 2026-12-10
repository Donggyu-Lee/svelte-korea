---
title: 아이콘
sourceHash: 52d3ca4026b9
status: draft
---

## CSS {#CSS}

아이콘을 사용하는 좋은 방법은 순수하게 CSS만으로 정의하는 것입니다. Iconify는 [다양한 인기 아이콘 세트](https://icon-sets.iconify.design/)를 지원하며, 이를 [CSS로 포함](https://iconify.design/docs/usage/css/)할 수 있습니다. Iconify의 [Tailwind CSS 플러그인](https://iconify.design/docs/usage/css/tailwind/)이나 [UnoCSS 플러그인](https://iconify.design/docs/usage/css/unocss/)을 활용하면 인기 있는 CSS 프레임워크에서도 이 방법을 쓸 수 있습니다. Svelte 컴포넌트 기반 라이브러리와 달리, 아이콘마다 `.svelte` 파일에서 import할 필요가 없습니다.

## Svelte {#Svelte}

[Svelte용 아이콘 라이브러리](/packages#icons)는 많습니다. 아이콘 라이브러리를 고를 때는 아이콘마다 `.svelte` 파일을 하나씩 제공하는 라이브러리를 피하는 것이 좋습니다. 이런 라이브러리는 `.svelte` 파일이 수천 개에 이를 수 있어 [Vite의 의존성 최적화](https://vite.dev/guide/dep-pre-bundling.html)를 크게 느리게 만듭니다. 아이콘을 통합 import(umbrella import)와 하위 경로 import로 모두 가져오면 [`vite-plugin-svelte` FAQ에 설명된 대로](https://github.com/sveltejs/vite-plugin-svelte/blob/main/docs/faq.md#what-is-going-on-with-vite-and-pre-bundling-dependencies) 문제가 특히 심각해질 수 있습니다.
