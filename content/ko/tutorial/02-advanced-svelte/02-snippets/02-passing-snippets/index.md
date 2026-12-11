---
title: 컴포넌트에 snippet 전달하기
sourceHash: 9e345f2d8ccb
status: draft
---

snippet은 함수처럼 단순한 값이므로 props로 컴포넌트에 전달할 수 있습니다.

`<FilteredList>` 컴포넌트를 살펴보겠습니다. 이 컴포넌트는 전달받은 `data`를 필터링하는 역할을 하지만, 그 데이터를 어떻게 렌더링할지에는 관여하지 않습니다. 렌더링은 부모 컴포넌트의 몫입니다.

이미 정의된 snippet이 몇 개 있습니다. 먼저 이를 `<FilteredList>`에 전달하세요.

```svelte
/// file: App.svelte
<FilteredList
	data={colors}
	field="name"
	+++{header}+++
	+++{row}+++
></FilteredList>
```

그다음 반대편에서 `header`와 `row`를 props로 선언합니다.

```svelte
/// file: FilteredList.svelte
<script>
	let { data, field, +++header, row+++ } = $props();

	// ...
</script>
```

마지막으로 자리 표시용 콘텐츠를 render 태그로 교체합니다.

```svelte
/// file: FilteredList.svelte
<div class="header">
	+++{@render header()}+++
</div>

<div class="content">
	{#each filtered as d}
		+++{@render row(d)}+++
	{/each}
</div>
```

이제 `MistyRose`나 `PeachPuff`의 16진수 코드를 외우지 않아도 됩니다.
