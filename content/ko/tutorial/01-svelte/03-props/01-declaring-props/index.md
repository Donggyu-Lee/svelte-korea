---
title: props 선언하기
tags: rune-props
sourceHash: d84d3eff784a
status: draft
---

지금까지는 내부 상태만 다뤘습니다. 즉, 값이 해당 컴포넌트 안에서만 접근 가능했습니다.

실제 애플리케이션에서는 한 컴포넌트의 데이터를 자식 컴포넌트로 전달해야 할 때가 많습니다. 이를 위해 *속성(property)*을 선언해야 하며, 보통 줄여서 'props'라고 부릅니다. Svelte에서는 `$props` 룬으로 props를 선언합니다. `Nested.svelte` 컴포넌트를 수정하세요.

```svelte
/// file: Nested.svelte
<script>
	let { answer } = +++$props()+++;
</script>
```
