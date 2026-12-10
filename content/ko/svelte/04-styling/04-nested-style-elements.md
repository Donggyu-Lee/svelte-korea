---
title: "중첩된 <style> 요소"
sourceHash: 874d83280b44
status: draft
---

컴포넌트에는 최상위 `<style>` 태그를 하나만 둘 수 있습니다.

그러나 다른 요소나 로직 블록 안에 `<style>` 태그를 중첩하는 것은 가능합니다.

이 경우 `<style>` 태그는 DOM에 그대로 삽입되며, 스코프 적용이나 별도의 처리는 이루어지지 않습니다.

```svelte
<div>
	<style>
		/* this style tag will be inserted as-is */
		div {
			/* this will apply to all `<div>` elements in the DOM */
			color: red;
		}
	</style>
</div>
```
