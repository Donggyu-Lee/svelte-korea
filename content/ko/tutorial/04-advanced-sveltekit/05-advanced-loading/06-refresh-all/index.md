---
title: refreshAll
path: "/Europe/London"
sourceHash: c3230d7e32d9
status: draft
---

마지막으로 최후의 수단인 `refreshAll()`이 있습니다. 이 함수는 의존하는 대상과 관계없이 현재 페이지의 모든 `load` 함수와 현재 활성화된 모든 [remote functions](/docs/kit/remote-functions)를 무차별적으로 다시 실행합니다. 페이지를 새로 고침하는 것과 달리 `page.state`는 초기화되지 않습니다.

이전 연습 문제의 `src/routes/[...timezone]/+page.svelte`를 다음과 같이 수정하세요.

```svelte
/// file: src/routes/[...timezone]/+page.svelte
<script>
	import { onMount } from 'svelte';
	import { +++refreshAll+++ } from '$app/navigation';

	let { data } = $props();

	onMount(() => {
		const interval = setInterval(() => {
			+++refreshAll();+++
		}, 1000);

		return () => {
			clearInterval(interval);
		};
	});
</script>
```

이제 `src/routes/+layout.js`의 `depends` 호출은 필요하지 않습니다.

```js
/// file: src/routes/+layout.js
export async function load(---{ depends }---) {
	---depends('data:now');---

	return {
		now: Date.now()
	};
}
```

> [!NOTE] `invalidate(() => true)`와 `refreshAll()`은 같지 *않습니다*. `invalidate(() => true)`는 URL에 의존하는 `load` 함수만 다시 실행하는 반면, `refreshAll()`은 현재 페이지의 모든 `load` 함수와 현재 활성화된 모든 remote function을 다시 실행합니다. `invalidateAll()`은 SvelteKit 3에서 더 이상 사용되지 않습니다(deprecated).
