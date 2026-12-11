---
title: 점진적 향상
sourceHash: 518b5dba7295
status: draft
---

`<form>`을 사용하고 있으므로 사용자가 JavaScript를 쓰지 않는 환경에서도 앱이 동작합니다([생각보다 자주 일어나는 일입니다](https://kryogenix.org/code/browser/everyonehasjs.html)). 앱이 견고해진다는 뜻이니 좋은 일입니다.

대부분의 경우 사용자는 JavaScript를 *사용합니다*. 이럴 때는 SvelteKit이 클라이언트 사이드 라우팅으로 `<a>` 요소를 점진적으로 향상시키는 것처럼, 사용자 경험을 *점진적으로 향상*시킬 수 있습니다.

`$app/forms`에서 `enhance` 함수를 가져옵니다...

```svelte
/// file: src/routes/+page.svelte
<script>
	+++import { enhance } from '$app/forms';+++

	let { data, form } = $props();
</script>
```

...그리고 `<form>` 요소에 `use:enhance` 지시어를 추가합니다.

```svelte
/// file: src/routes/+page.svelte
<form method="POST" action="?/create" +++use:enhance+++>
```

```svelte
/// file: src/routes/+page.svelte
<form method="POST" action="?/delete" +++use:enhance+++>
```

이것으로 끝입니다! 이제 JavaScript가 활성화되어 있으면 `use:enhance`가 전체 페이지 새로고침을 제외한 브라우저 기본 동작을 대신합니다. 구체적으로 다음과 같이 동작합니다.

- `form` prop을 업데이트합니다
- `<form>` 요소를 초기화합니다
- 응답이 성공하면 모든 데이터를 새로 고쳐 `load` 함수를 다시 실행합니다
- 리다이렉트 응답이 오면 새 페이지로 이동합니다
- 에러가 발생하면 가장 가까운 에러 페이지를 렌더링합니다

이제 페이지를 새로고침하지 않고 업데이트하므로 트랜지션 같은 효과를 멋지게 적용할 수 있습니다.

```svelte
/// file: src/routes/+page.svelte
<script>
	+++import { fly, slide } from 'svelte/transition';+++
	import { enhance } from '$app/forms';

	let { data, form } = $props();
</script>
```

```svelte
/// file: src/routes/+page.svelte
<li +++in:fly={{ y: 20 }} out:slide+++>...</li>
```
