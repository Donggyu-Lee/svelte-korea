---
title: "<svelte:window>"
sourceHash: 0403e4987460
status: draft
---

어떤 DOM 요소에든 이벤트 리스너를 추가할 수 있듯이, `<svelte:window>`를 사용하면 `window` 객체에도 이벤트 리스너를 추가할 수 있습니다.

`onkeydown` 함수는 이미 선언되어 있으므로, 이제 연결하기만 하면 됩니다.

```svelte
/// file: App.svelte
<svelte:window +++{onkeydown}+++ />
```
