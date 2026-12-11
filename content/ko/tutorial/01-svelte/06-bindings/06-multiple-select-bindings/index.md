---
title: 다중 선택
sourceHash: a86a03bfe4a2
status: draft
---

`<select>` 요소에 `multiple` 어트리뷰트를 지정하면 단일 값을 선택하는 대신 배열을 채웁니다.

체크박스를 `<select multiple>`로 바꿔 보세요.

```svelte
/// file: App.svelte
<h2>Flavours</h2>

+++<select multiple bind:value={flavours}>+++
	{#each ['cookies and cream', 'mint choc chip', 'raspberry ripple'] as flavour}
+++		<option>{flavour}</option>+++
	{/each}
+++</select>+++
```

값이 요소의 내용과 같으므로 `<option>`의 `value` 어트리뷰트는 생략할 수 있습니다.

> [!NOTE] `control` 키(MacOS에서는 `command` 키)를 누른 채로 클릭하면 여러 옵션을 선택할 수 있습니다.
