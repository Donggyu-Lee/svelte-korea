---
title: page
sourceHash: 804eb6fde3c3
status: draft
---

SvelteKit은 `$app/state` 모듈을 통해 읽기 전용 상태 객체 세 가지, 즉 `page`, `navigating`, `updated`를 제공합니다. 이 중 가장 자주 쓰게 될 [`page`](/docs/kit/$app-state#Page)는 현재 페이지에 대한 정보를 담고 있습니다.

- `url` — 현재 페이지의 [URL](https://developer.mozilla.org/en-US/docs/Web/API/URL)
- `params` — 현재 페이지의 [매개변수](params)
- `route` — 현재 라우트를 나타내는 `id` 속성을 가진 객체
- `status` — 현재 페이지의 HTTP 상태 코드
- `error` — 현재 페이지의 에러 객체(있는 경우). 에러 처리는 [이후](error-basics) [연습 문제](handleerror)에서 더 자세히 배웁니다.
- `data` — 현재 페이지의 데이터. 모든 `load` 함수의 반환값을 합친 것입니다.
- `form` — [form action](the-form-element)에서 반환된 데이터

이 속성들은 모두 내부적으로 `$state.raw`를 사용하는 반응형입니다. 다음은 `page.url.pathname`을 사용하는 예시입니다.

```svelte
/// file: src/routes/+layout.svelte
<script>
	+++import { page } from '$app/state';+++

	let { children } = $props();
</script>

<nav>
	<a href="/" +++aria-current={page.url.pathname === '/'}+++>
		home
	</a>

	<a href="/about" +++aria-current={page.url.pathname === '/about'}+++>
		about
	</a>
</nav>

{@render children()}
```

> [!NOTE] SvelteKit 2.12 이전에는 같은 정보를 제공하는 `$page` store가 있는 `$app/stores`를 사용해야 했습니다. 이는 SvelteKit 3에서 `$app/state`로 대체되어 제거되었습니다.
