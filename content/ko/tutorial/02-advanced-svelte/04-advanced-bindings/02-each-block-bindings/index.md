---
title: each 블록 바인딩
sourceHash: 91f2e9f151fe
status: draft
---

`each` 블록 안에 있는 속성에도 바인딩할 수 있습니다.

```svelte
/// file: App.svelte
{#each todos as todo}
	<li class={{ done: todo.done }}>
		<input
			type="checkbox"
			+++bind:+++checked={todo.done}
		/>

		<input
			type="text"
			placeholder="What needs to be done?"
			+++bind:+++value={todo.text}
		/>
	</li>
{/each}
```
