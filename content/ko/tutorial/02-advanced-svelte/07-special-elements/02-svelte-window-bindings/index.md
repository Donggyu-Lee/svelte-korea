---
title: "<svelte:window> 바인딩"
sourceHash: 76b487c896da
status: draft
---

`scrollY`처럼 `window`의 일부 속성에도 바인딩할 수 있습니다.

```svelte
/// file: App.svelte
<svelte:window +++bind:scrollY={y}+++ />
```

바인딩할 수 있는 속성은 다음과 같습니다.

- `innerWidth`
- `innerHeight`
- `outerWidth`
- `outerHeight`
- `scrollX`
- `scrollY`
- `online` — `window.navigator.onLine`의 별칭

`scrollX`와 `scrollY`를 제외한 나머지는 모두 읽기 전용입니다.
