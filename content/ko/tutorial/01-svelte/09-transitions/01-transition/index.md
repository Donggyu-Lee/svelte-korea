---
title: transition 지시어
tags: transitions
sourceHash: c6448fd48644
status: draft
---

요소가 DOM에 들어오고 나갈 때 부드럽게 전환되도록 만들면 사용자 인터페이스가 더 매력적으로 보입니다. Svelte에서는 `transition` 지시어로 이를 아주 쉽게 구현할 수 있습니다.

먼저 `svelte/transition`에서 `fade` 함수를 가져옵니다...

```svelte
/// file: App.svelte
<script>
	+++import { fade } from 'svelte/transition';+++

	let visible = $state(true);
</script>
```

...그런 다음 `<p>` 요소에 추가합니다.

```svelte
/// file: App.svelte
<p +++transition:fade+++>
	Fades in and out
</p>
```
