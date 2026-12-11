---
title: 이벤트 스프레드
sourceHash: d924f1969126
status: draft
---

이벤트 핸들러도 요소에 직접 [스프레드](spread-props)할 수 있습니다. 여기서는 `App.svelte`에 `onclick` 핸들러를 정의해 두었으므로, `BigRedButton.svelte`의 `<button>`에 props를 전달하기만 하면 됩니다.

```svelte
/// file: BigRedButton.svelte
<button +++{...props}+++>
	Push
</button>
```
