---
title: "<svelte:head>"
sourceHash: a119727da207
status: draft
---

`<svelte:head>` 요소를 사용하면 문서의 `<head>` 안에 요소를 삽입할 수 있습니다. `<title>`이나 `<meta>` 태그처럼 SEO에 중요한 요소를 다룰 때 유용합니다.

이런 태그는 이 튜토리얼에서 효과를 보여 주기 어려우므로, 여기서는 스타일시트를 불러오는 다른 용도로 사용해 보겠습니다.

```svelte
/// file: App.svelte
<script>
	const themes = ['margaritaville', 'retrowave', 'spaaaaace', 'halloween'];
	let selected = $state(themes[0]);
</script>

+++<svelte:head>
	<link rel="stylesheet" href="/tutorial/stylesheets/{selected}.css" />
</svelte:head>+++

<h1>Welcome to my site!</h1>
```

> [!NOTE] 서버 사이드 렌더링(SSR) 모드에서는 `<svelte:head>`의 내용이 나머지 HTML과 별도로 반환됩니다.
