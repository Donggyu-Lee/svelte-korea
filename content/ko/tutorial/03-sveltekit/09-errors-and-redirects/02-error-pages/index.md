---
title: 에러 페이지
sourceHash: 121e312544a0
status: draft
---

`load` 함수 안이나 렌더링 중에 문제가 생기면 SvelteKit은 에러 페이지를 렌더링합니다.

기본 에러 페이지는 다소 밋밋합니다. `src/routes/+error.svelte` 컴포넌트를 만들어 원하는 대로 바꿀 수 있습니다.

```svelte
/// file: src/routes/+error.svelte
<script>
	import { page } from '$app/state';
	import { emojis } from './emojis.js';
</script>

<h1>{page.status} {page.error.message}</h1>
<span style="font-size: 10em">
	{emojis[page.status] ?? emojis[500]}
</span>
```

`+error.svelte` 컴포넌트는 루트 `+layout.svelte` 안에서 렌더링됩니다. 더 세분화된 `+error.svelte` 경계도 만들 수 있습니다.

```svelte
/// file: src/routes/app/+error.svelte
<h1>this error was expected</h1>
```

이 컴포넌트는 `/app`에서 발생한 에러에 렌더링되고, 그 외의 에러에는 루트 `src/routes/+error.svelte` 페이지가 렌더링됩니다.
