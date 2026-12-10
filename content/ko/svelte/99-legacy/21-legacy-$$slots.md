---
title: $$slots
sourceHash: 68bda3ae0cf8
status: draft
---

룬 모드에서는 컴포넌트에 어떤 [snippet](snippet)이 전달되었는지 알 수 있습니다. snippet은 일반 props일 뿐이기 때문입니다.

레거시 모드에서 특정 slot에 콘텐츠가 전달되었는지 알려면 `$$slots` 객체를 사용합니다. 이 객체의 키는 부모가 컴포넌트에 전달한 slot의 이름입니다.

```svelte
<!--- file: Card.svelte --->
<div>
	<slot name="title" />
	{#if $$slots.description}
		<!-- This <hr> and slot will render only if `slot="description"` is provided. -->
		<hr />
		<slot name="description" />
	{/if}
</div>
```

```svelte
<!--- file: App.svelte --->
<Card>
	<h1 slot="title">Blog Post Title</h1>
	<!-- No slot named "description" was provided so the optional slot will not be rendered. -->
</Card>
```
