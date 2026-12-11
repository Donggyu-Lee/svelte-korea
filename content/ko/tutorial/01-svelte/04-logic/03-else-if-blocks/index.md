---
title: Else-if 블록
sourceHash: 7bff1ea66c9f
status: draft
---

`else if`로 여러 조건을 '연결'할 수 있습니다.

```svelte
/// file: App.svelte
{#if count > 10}
	<p>{count} is greater than 10</p>
+++{:else if count < 5}
	<p>{count} is less than 5</p>+++
{:else}
	<p>{count} is between +++5+++ and 10</p>
{/if}
```
