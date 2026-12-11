---
title: 암시적 snippet props
sourceHash: 5d6041d4934b
status: draft
---

작성 편의를 위해, 컴포넌트 안에 직접 선언한 snippet은 해당 컴포넌트의 props가 됩니다. `header`와 `row` snippet을 `<FilteredList>` 안으로 옮겨 보세요.

```svelte
/// file: App.svelte
<FilteredList
	data={colors}
	field="name"
	{header}
	{row}
>
	+++{#snippet header()}...{/snippet}+++

	+++{#snippet row(d)}...{/snippet}+++
</FilteredList>

---{#snippet header()}...{/snippet}---

---{#snippet row(d)}...{/snippet}---
```

이제 명시적 props에서는 제거해도 됩니다.

```svelte
/// file: App.svelte
<FilteredList data={colors} field="name" ---{header} {row}--->
	{#snippet header()}...{/snippet}

	{#snippet row(d)}...{/snippet}
</FilteredList>
```

컴포넌트 안에서 선언된 snippet에 속하지 *않는* 모든 내용은 특별한 `children` snippet이 됩니다. `header`에는 매개변수가 없으므로, 블록 태그를 제거해서 `children`으로 바꿀 수 있습니다...

```svelte
/// file: App.svelte
---{#snippet header()}---
<header>
	<span class="color"></span>
	<span class="name">name</span>
	<span class="hex">hex</span>
	<span class="rgb">rgb</span>
	<span class="hsl">hsl</span>
</header>
---{/snippet}---
```

...그리고 반대편에서는 `header` prop의 이름을 `children`으로 바꿉니다.

```svelte
/// file: FilteredList.svelte
<script>
	let { data, field, +++children+++, row } = $props();

	// ...
</script>
```

```svelte
/// file: FilteredList.svelte
<div class="header">
	+++{@render children()}+++
</div>
```
