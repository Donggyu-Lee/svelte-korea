---
title: "<svelte:body>"
sourceHash: 8bf784a97b25
status: draft
---

`<svelte:window>`, `<svelte:document>`와 마찬가지로 `<svelte:body>` 요소를 사용하면 `document.body`에서 발생하는 이벤트를 수신할 수 있습니다. `window`에서는 발생하지 않는 `mouseenter`와 `mouseleave` 이벤트를 다룰 때 유용합니다.

`<svelte:body>` 태그에 `onmouseenter`와 `onmouseleave` 핸들러를 추가합니다...

```svelte
/// file: App.svelte
<svelte:body
	+++onmouseenter={() => hereKitty = true}+++
	+++onmouseleave={() => hereKitty = false}+++
/>
```

...그리고 `<body>` 위에 마우스를 올려 보세요.
