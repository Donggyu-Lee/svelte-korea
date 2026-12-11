---
title: "<svelte:document>"
sourceHash: de12ac90d98c
status: draft
---

`<svelte:document>` 요소를 사용하면 `document`에서 발생하는 이벤트를 수신할 수 있습니다. `window`에서는 발생하지 않는 `selectionchange` 같은 이벤트를 다룰 때 유용합니다.

`<svelte:document>` 태그에 `onselectionchange` 핸들러를 추가하세요.

```svelte
/// file: App.svelte
<svelte:document +++{onselectionchange}+++ />
```

> [!NOTE] 이 요소에서는 `mouseenter`와 `mouseleave` 핸들러를 사용하지 마세요. 이 이벤트는 모든 브라우저에서 `document`에 발생하지 않습니다. 대신 `<svelte:body>`를 사용하세요.
