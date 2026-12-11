---
title: Attachment 팩토리
sourceHash: 55042e399334
status: draft
---

attachment가 매개변수나 컴포넌트 상태에 의존해야 하는 경우가 자주 있습니다. 이럴 때는 attachment를 *반환하는* 함수인 [attachment 팩토리](/docs/svelte/@attach#Attachment-factories)를 사용할 수 있습니다.

이번 연습에서는 [`Tippy.js`](https://atomiks.github.io/tippyjs/) 라이브러리를 사용해 `<button>`에 툴팁을 추가합니다. attachment는 이미 `{@attach tooltip}`으로 연결되어 있지만, 버튼 위에 마우스를 올리거나 키보드로 포커스를 맞춰도 툴팁에 내용이 없습니다.

먼저 단순한 attachment를 attachment를 반환하는 *팩토리* 함수로 바꿔야 합니다.

```js
/// file: App.svelte
function tooltip(---node---) {
+++	return (node) => {+++
		const tooltip = tippy(node);
		return tooltip.destroy;
+++	};+++
}
```

다음으로, 팩토리가 Tippy에 전달할 옵션(여기서는 `content`뿐입니다)을 받도록 합니다.

```js
/// file: App.svelte
function tooltip(+++content+++) {
	return (node) => {
		const tooltip = tippy(node+++, { content }+++);
		return tooltip.destroy;
	};
}
```

> [!NOTE] `tooltip(content)` 표현식은 이펙트 안에서 실행되므로, content가 바뀔 때마다 attachment가 제거되고 다시 만들어집니다.

마지막으로, `{@attach}` 태그에서 attachment 팩토리를 호출하고 `content` 인수를 전달합니다.

```svelte
/// file: App.svelte
<button {@attach tooltip+++(content)+++}>
	Hover me
</button>
```
