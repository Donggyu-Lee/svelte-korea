---
title: Else 블록
sourceHash: 9fdb1c372317
status: draft
---

JavaScript와 마찬가지로 `if` 블록에도 `else` 블록을 쓸 수 있습니다.

```svelte
/// file: App.svelte
{#if count > 10}
	<p>{count} is greater than 10</p>
+++{:else}
	<p>{count} is between 0 and 10</p>+++
{/if}
```

`{#...}`는 블록을 열고, `{/...}`는 블록을 닫고, `{:...}`는 블록을 *이어갑니다*. 축하합니다. Svelte가 HTML에 추가하는 문법을 이미 거의 다 배웠습니다.
