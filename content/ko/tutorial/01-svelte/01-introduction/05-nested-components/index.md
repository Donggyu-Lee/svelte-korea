---
title: 중첩 컴포넌트
sourceHash: 7f2dc0d45d59
status: draft
---

앱 전체를 하나의 컴포넌트에 담는 것은 현실적이지 않습니다. 대신 다른 파일에서 컴포넌트를 import해 마크업에 포함할 수 있습니다.

`App.svelte` 상단에 `<script>` 태그를 추가하고 `Nested.svelte`를 import하세요...

```svelte
/// file: App.svelte
+++<script>
	import Nested from './Nested.svelte';
</script>+++
```

...그리고 `<Nested />` 컴포넌트를 포함하세요.

```svelte
/// file: App.svelte
<p>This is a paragraph.</p>
+++<Nested />+++
```

`Nested.svelte`에도 `<p>` 요소가 있지만 `App.svelte`의 스타일이 적용되지 않는다는 점에 주목하세요.

> [!NOTE] 컴포넌트 이름은 HTML 요소와 구분하기 위해 대문자로 시작합니다.
