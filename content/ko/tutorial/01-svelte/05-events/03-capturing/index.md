---
title: 캡처링
sourceHash: 4fb8969fa7d9
status: draft
---

일반적으로 이벤트 핸들러는 [*버블링*](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Event_bubbling) 단계에서 실행됩니다. 이 예제의 `<input>`에 무언가를 입력해 보세요. 이벤트가 대상에서 document까지 '버블링'되면서 안쪽 핸들러가 먼저 실행되고, 그다음 바깥쪽 핸들러가 실행됩니다.

대신 *캡처* 단계에서 핸들러를 실행하고 싶을 때가 있습니다. 이벤트 이름 끝에 `capture`를 붙이세요.

```svelte
/// file: App.svelte
<div onkeydown+++capture+++={(e) => alert(`<div> ${e.key}`)} role="presentation">
	<input onkeydown+++capture+++={(e) => alert(`<input> ${e.key}`)} />
</div>
```

이제 실행 순서가 반대로 바뀝니다. 같은 이벤트에 캡처링 핸들러와 캡처링이 아닌 핸들러가 함께 있으면, 캡처링 핸들러가 먼저 실행됩니다.
