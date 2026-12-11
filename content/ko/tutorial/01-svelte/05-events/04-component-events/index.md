---
title: 컴포넌트 이벤트
sourceHash: d823da744f26
status: draft
---

이벤트 핸들러도 다른 prop처럼 컴포넌트에 전달할 수 있습니다. `Stepper.svelte`에 `increment`와 `decrement` props를 추가하세요...

```svelte
/// file: Stepper.svelte
<script>
	let +++{ increment, decrement }+++ = $props();
</script>
```

...그리고 버튼에 연결합니다.

```svelte
/// file: Stepper.svelte
<button +++onclick={decrement}+++>-1</button>
<button +++onclick={increment}+++>+1</button>
```

`App.svelte`에서는 핸들러를 정의합니다.

```svelte
/// file: App.svelte
<Stepper
	+++increment={() => value += 1}+++
	+++decrement={() => value -= 1}+++
/>
```
