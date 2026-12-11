---
title: DOM 이벤트
sourceHash: f212e7cd7a97
status: draft
---

이미 잠깐 살펴본 것처럼, `on<name>` 함수를 사용하면 요소에서 발생하는 모든 DOM 이벤트(예: click이나 [pointermove](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointermove_event))를 수신할 수 있습니다.

```svelte
/// file: App.svelte
<div +++onpointermove={onpointermove}+++ role="presentation">
	The pointer is at {Math.round(m.x)} x {Math.round(m.y)}
</div>
```

이름과 값이 같은 다른 속성과 마찬가지로, 축약형을 사용할 수 있습니다.

```svelte
/// file: App.svelte
<div +++{onpointermove}+++ role="presentation">
	The pointer is at {Math.round(m.x)} x {Math.round(m.y)}
</div>
```
