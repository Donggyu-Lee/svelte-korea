---
title: 반응형 내장 객체
sourceHash: 43da0ba1f1cf
status: draft
---

Svelte는 JavaScript 내장 객체인 `Map`, `Set`, `Date`, `URL`, `URLSearchParams`를 대신해 쓸 수 있는 반응형 클래스를 여러 개 제공합니다.

이번 연습에서는 `$state(new Date())`로 `date`를 선언하고 `setInterval` 안에서 다시 할당*할 수도* 있습니다. 하지만 [`svelte/reactivity`](/docs/svelte/svelte-reactivity)의 `SvelteDate`를 쓰면 더 깔끔합니다.

```svelte
/// file: App.svelte
<script>
	+++import { SvelteDate } from 'svelte/reactivity';+++

	let date = new +++SvelteDate();+++

	// ...
</script>
```
