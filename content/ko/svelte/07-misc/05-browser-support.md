---
title: 브라우저 지원
sourceHash: 0610d6bc4b40
status: draft
---

아래 표는 Svelte 내부 코드가 사용하는 브라우저 API를 기준으로, Svelte가 동작할 것으로 예상되는 최소 브라우저 버전을 보여줍니다.

@include .generated/browser-support.md

이 표는 Svelte 자체만 다룹니다. [SvelteKit](/docs/kit), 다른 Svelte 라이브러리, 직접 작성한 코드는 포함하지 않습니다.

## 예외 {#Exceptions}

일부 Svelte 기능은 더 높은 최소 브라우저 버전이 필요합니다. 아래 표는 해당 기능을 사용할 때만 고려하면 됩니다.

@include .generated/browser-support-features.md

## 오래된 브라우저 지원 {#Supporting-older-browsers}

스마트 TV 등에 탑재된 오래된 브라우저는 공식적으로 지원하지 않지만, 폴리필과 약간의 노력으로 대체로 동작하게 만들 수 있습니다.

Vite 설정에 [`@vitejs/plugin-legacy`](https://npmx.dev/package/@vitejs/plugin-legacy)를 추가하고, 비교적 최신 DOM API([`after`](https://developer.mozilla.org/en-US/docs/Web/API/Element/after), [`append`](https://developer.mozilla.org/en-US/docs/Web/API/Element/append), [`before`](https://developer.mozilla.org/en-US/docs/Web/API/Element/before), [`prepend`](https://developer.mozilla.org/en-US/docs/Web/API/Element/prepend), [`remove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/remove), [`replaceWith`](https://developer.mozilla.org/en-US/docs/Web/API/Element/replaceWith))를 폴리필하세요. 그리고 Svelte 컴포넌트를 import하기 전에 `globalThis.customElements ??= undefined`를 추가해 보세요.
