---
title: attach 태그
tags: attachments
sourceHash: 37d03046472c
status: draft
---

attachment는 본질적으로 요소 수준의 생명주기 함수입니다. 다음과 같은 용도에 유용합니다.

- 서드파티 라이브러리와 연동
- 지연 로딩 이미지
- 툴팁
- 커스텀 이벤트 핸들러 추가

이 앱에서는 `<canvas>`에 낙서를 하고, 메뉴에서 색상과 브러시 크기를 바꿀 수 있습니다. 그런데 메뉴를 열고 Tab 키로 옵션을 순서대로 이동해 보면, 포커스가 모달 안에 *갇히지* 않는다는 것을 금방 알 수 있습니다.

> [!NOTE] Safari는 기본적으로 Tab 키로 텍스트 필드와 팝업 메뉴에만 포커스를 이동합니다. Safari에서 이 연습을 따라 하려면 Option + Tab을 사용하거나, Safari 고급 설정에서 Tab으로 항목 강조 표시를 켜세요.

attachment로 이 문제를 해결할 수 있습니다. `attachments.svelte.js`에서 `trapFocus`를 가져옵니다...

```svelte
/// file: App.svelte
<script>
	import Canvas from './Canvas.svelte';
	+++import { trapFocus } from './attachments.svelte.js';+++

	const colors = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet', 'white', 'black'];

	let selected = $state(colors[0]);
	let size = $state(10);
	let showMenu = $state(true);
</script>
```

...그런 다음 `{@attach}` 태그로 메뉴에 추가합니다.

```svelte
/// file: App.svelte
<div class="menu" +++{@attach trapFocus}+++>
```

`attachments.svelte.js`의 `trapFocus` 함수를 살펴보겠습니다. attachment 함수는 노드가 DOM에 마운트될 때 `node`와 함께 호출됩니다. 여기서 `node`는 `<div class="menu">`입니다. attachment는 [이펙트](effects) 안에서 실행되므로, 함수 안에서 읽은 상태가 바뀔 때마다 다시 실행됩니다.

먼저 Tab 키 입력을 가로채는 이벤트 리스너를 추가해야 합니다.

```js
/// file: attachments.svelte.js
focusable()[0]?.focus();
+++const off = on(node, 'keydown', handleKeydown);+++
```

> [!NOTE] [`on`](/docs/svelte/svelte-events#on)은 <a href="/docs/svelte/basic-markup#Events-Event-delegation">이벤트 위임</a>을 사용하는 `addEventListener`의 래퍼입니다. 핸들러를 제거하는 함수를 반환합니다.

다음으로, 노드가 언마운트될 때 정리 작업이 필요합니다. 이벤트 리스너를 제거하고, 요소가 마운트되기 전에 포커스가 있던 곳으로 포커스를 되돌립니다. 이펙트와 마찬가지로 attachment도 정리(teardown) 함수를 반환할 수 있으며, 이 함수는 attachment가 다시 실행되기 직전이나 요소가 DOM에서 제거된 뒤에 실행됩니다.

```js
/// file: attachments.svelte.js
focusable()[0]?.focus();
const off = on(node, 'keydown', handleKeydown);

+++return () => {
	off();
	previous?.focus();
};+++
```

이제 메뉴를 열면 Tab 키로 옵션을 순서대로 이동할 수 있습니다.
