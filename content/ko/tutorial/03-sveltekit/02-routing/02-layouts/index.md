---
title: 레이아웃
sourceHash: 464fc680bce9
status: draft
---

앱의 여러 라우트는 공통 UI를 공유하는 경우가 많습니다. 각 `+page.svelte` 컴포넌트마다 같은 UI를 반복하는 대신, 같은 디렉터리에 있는 모든 라우트에 적용되는 `+layout.svelte` 컴포넌트를 사용할 수 있습니다.

이 앱에는 `src/routes/+page.svelte`와 `src/routes/about/+page.svelte`라는 두 라우트가 있고, 둘 다 같은 내비게이션 UI를 담고 있습니다. 새 파일 `src/routes/+layout.svelte`를 만들어 보겠습니다...

```
src/routes/
├ about/
│ └ +page.svelte
+++├ +layout.svelte+++
└ +page.svelte
```

...그리고 `+page.svelte` 파일에 중복된 내용을 새 `+layout.svelte` 파일로 옮깁니다. `{@render children()}` 태그가 페이지 콘텐츠가 렌더링되는 위치입니다.

```svelte
/// file: src/routes/+layout.svelte
<script>
	let { children } = $props();
</script>

<nav>
	<a href="/">home</a>
	<a href="/about">about</a>
</nav>

{@render children()}
```

`+layout.svelte` 파일은 같은 디렉터리의 `+page.svelte`(있는 경우)를 포함해 모든 하위 라우트에 적용됩니다. 레이아웃은 원하는 깊이만큼 중첩할 수 있습니다.
