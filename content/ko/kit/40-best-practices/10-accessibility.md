---
title: 접근성
sourceHash: e4bb48321fe7
status: draft
---

SvelteKit은 기본적으로 앱에 접근성 높은 플랫폼을 제공하려고 노력합니다. Svelte의 [컴파일 타임 접근성 검사](../svelte/compiler-warnings)도 SvelteKit으로 만드는 모든 애플리케이션에 적용됩니다.

이 문서에서는 SvelteKit에 내장된 접근성 기능이 어떻게 동작하는지, 그리고 이 기능들이 최대한 잘 동작하도록 하려면 무엇을 해야 하는지 설명합니다. SvelteKit이 접근성 높은 기반을 제공하더라도, 애플리케이션 코드가 접근성을 갖추도록 만들 책임은 여전히 개발자에게 있다는 점을 기억하세요. 접근성이 처음이라면 이 문서의 ["더 읽어볼 자료"](accessibility#Further-reading) 섹션에서 추가 자료를 확인하세요.

접근성을 제대로 갖추기가 어렵다는 점을 잘 알고 있습니다. SvelteKit이 접근성을 다루는 방식을 개선할 방법이 있다면 [GitHub 이슈를 열어](https://github.com/sveltejs/kit/issues) 제안해 주세요.

## 라우트 안내 {#Route-announcements}

전통적인 서버 렌더링 애플리케이션에서는 내비게이션(예: `<a>` 태그 클릭)이 일어날 때마다 페이지 전체가 다시 로드됩니다. 이때 스크린 리더와 기타 보조 기술은 새 페이지의 제목을 읽어 주므로, 사용자는 페이지가 바뀌었음을 알 수 있습니다.

SvelteKit에서는 페이지를 다시 로드하지 않고 페이지 간 내비게이션이 이루어지므로([클라이언트 사이드 라우팅](glossary#Routing)이라고 합니다), SvelteKit이 페이지에 [라이브 리전(live region)](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/ARIA_Live_Regions)을 삽입하여 내비게이션이 끝날 때마다 새 페이지 이름을 읽어 줍니다. 안내할 페이지 이름은 `<title>` 요소를 살펴서 결정합니다.

이런 동작 때문에 앱의 모든 페이지에는 고유하면서 내용을 잘 설명하는 제목이 있어야 합니다. SvelteKit에서는 각 페이지에 `<svelte:head>` 요소를 두어 제목을 지정할 수 있습니다.

```svelte
<!--- file: src/routes/+page.svelte --->
<svelte:head>
	<title>Todo List</title>
</svelte:head>
```

이렇게 하면 내비게이션이 일어난 뒤 스크린 리더와 기타 보조 기술이 새 페이지를 식별할 수 있습니다. 내용을 잘 설명하는 제목은 [SEO](seo#Manual-setup-title-and-meta)에도 중요합니다.

## 포커스 관리 {#Focus-management}

전통적인 서버 렌더링 애플리케이션에서는 내비게이션이 일어날 때마다 포커스가 페이지 맨 위로 초기화됩니다. 덕분에 키보드나 스크린 리더로 웹을 탐색하는 사람은 페이지의 처음부터 상호작용을 시작할 수 있습니다.

클라이언트 사이드 라우팅에서도 이 동작을 흉내 내기 위해, SvelteKit은 내비게이션이 끝날 때와 [향상된 폼 제출](form-actions#Progressive-enhancement)이 끝날 때마다 `<body>` 요소에 포커스를 둡니다. 한 가지 예외가 있습니다. [`autofocus`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/autofocus) 어트리뷰트가 있는 요소가 있으면 SvelteKit은 대신 그 요소에 포커스를 둡니다. 이 어트리뷰트를 사용할 때는 [보조 기술에 미치는 영향을 반드시 고려](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/autofocus#accessibility_considerations)하세요.

SvelteKit의 포커스 관리를 직접 조정하고 싶다면 `afterNavigate` hook을 사용할 수 있습니다.

```js
/// <reference types="@sveltejs/kit" />
// ---cut---
import { afterNavigate } from '$app/navigation';

afterNavigate(() => {
	/** @type {HTMLElement | null} */
	const to_focus = document.querySelector('.focus-me');
	to_focus?.focus();
});
```

[`goto`]($app-navigation#goto) 함수를 사용하면 코드로 다른 페이지로 이동할 수도 있습니다. 기본적으로 링크를 클릭했을 때와 같은 클라이언트 사이드 라우팅 동작을 합니다. 다만 `goto`는 `reset: false` 옵션도 받습니다. 이 옵션을 쓰면 현재 스크롤 위치와 현재 포커스된 요소를 초기화하지 않고 그대로 유지합니다. 이 옵션을 사용한다면 내비게이션 이후에도 현재 포커스된 요소가 페이지에 계속 존재하는지 확인하세요. 요소가 더 이상 존재하지 않으면 사용자의 포커스가 사라져, 보조 기술 사용자에게 혼란스러운 경험을 주게 됩니다.

## "lang" 어트리뷰트 {#The-lang-attribute}

기본적으로 SvelteKit의 페이지 템플릿은 문서의 기본 언어를 영어로 설정합니다. 콘텐츠가 영어가 아니라면 `src/app.html`의 `<html>` 요소에 올바른 [`lang`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang#accessibility) 어트리뷰트를 지정하도록 수정해야 합니다. 그래야 문서를 읽는 보조 기술이 올바른 발음을 사용합니다. 예를 들어 콘텐츠가 독일어라면 `app.html`을 다음과 같이 수정합니다.

```html
/// file: src/app.html
<html lang="de">
```

콘텐츠를 여러 언어로 제공한다면 현재 페이지의 언어에 맞춰 `lang` 어트리뷰트를 설정해야 합니다. SvelteKit의 [handle hook](hooks#handle)으로 이를 처리할 수 있습니다.

```html
/// file: src/app.html
<html lang="%lang%">
```

```js
/// file: src/hooks.server.js
// @filename: utils.ts
export function get_lang(event: import('@sveltejs/kit').RequestEvent) {
	return 'en';
}

// @filename: hooks.server.js
import { get_lang } from './utils';
// ---cut---
/** @type {import('@sveltejs/kit/hooks').Handle} */
export function handle({ event, resolve }) {
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', get_lang(event))
	});
}
```

## 더 읽어볼 자료 {#Further-reading}

대체로 접근성 높은 SvelteKit 앱을 만드는 일은 접근성 높은 웹 앱을 만드는 일과 같습니다. 다음과 같은 일반적인 접근성 자료의 내용은 어떤 웹 경험을 만들 때든 적용할 수 있습니다.

- [MDN Web Docs: Accessibility](https://developer.mozilla.org/en-US/docs/Learn/Accessibility)
- [The A11y Project](https://www.a11yproject.com/)
- [How to Meet WCAG (Quick Reference)](https://www.w3.org/WAI/WCAG21/quickref/)
