---
title: navigating
sourceHash: f709fcee99d3
status: draft
---

`navigating` 객체는 현재 진행 중인 내비게이션을 나타냅니다. 링크 클릭, 뒤로/앞으로 가기, 또는 프로그래밍 방식의 `goto` 때문에 내비게이션이 시작되면 `navigating`의 값은 다음 속성을 가진 객체가 됩니다.

- `from`과 `to` — `params`, `route`, `url` 속성을 가진 객체
- `type` — 내비게이션의 종류. 예: `link`, `popstate`, `goto`

> [!NOTE] 전체 타입 정보는 [`Navigation`](/docs/kit/$app-navigation#Navigation) 문서를 참고하세요.

오래 걸리는 내비게이션에서 로딩 표시기를 보여줄 때 사용할 수 있습니다. 이번 연습에서는 `src/routes/+page.server.js`와 `src/routes/about/+page.server.js`에 모두 인위적인 지연이 걸려 있습니다. `src/routes/+layout.svelte`에서 `navigating` 객체를 import하고 내비게이션 바에 메시지를 추가하세요.

```svelte
/// file: src/routes/+layout.svelte
<script>
	import { page, +++navigating+++ } from '$app/state';

	let { children } = $props();
</script>

<nav>
	<a href="/" aria-current={page.url.pathname === '/'}>
		home
	</a>

	<a href="/about" aria-current={page.url.pathname === '/about'}>
		about
	</a>

+++	{#if navigating.to}
		navigating to {navigating.to.url.pathname}
	{/if}+++
</nav>

{@render children()}
```

> [!NOTE] SvelteKit 2.12 이전에는 같은 정보를 제공하는 `$navigating` store를 `$app/stores`에서 가져와 써야 했습니다. 이 store는 SvelteKit 3에서 `$app/state`로 대체되며 제거되었습니다.
