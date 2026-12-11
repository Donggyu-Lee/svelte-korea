---
title: Await 블록
tags: template-await
sourceHash: 6f569ad63bf4
status: draft
---

대부분의 웹 애플리케이션은 어디선가 비동기 데이터를 다뤄야 합니다. Svelte에서는 [프로미스(promise)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)의 값을 마크업 안에서 바로 *await*할 수 있습니다.

```svelte
/// file: App.svelte
+++{#await promise}+++
	<p>...rolling</p>
+++{:then number}
	<p>you rolled a {number}!</p>
{:catch error}
	<p style="color: red">{error.message}</p>
{/await}+++
```

> [!NOTE] 가장 최근의 `promise`만 처리하므로 경쟁 상태(race condition)를 걱정하지 않아도 됩니다.

프로미스가 reject되지 않는다고 확신한다면 `catch` 블록을 생략할 수 있습니다. 프로미스가 resolve되기 전에는 아무것도 보여주지 않으려면 첫 번째 블록도 생략할 수 있습니다.

```svelte
{#await promise then number}
	<p>you rolled a {number}!</p>
{/await}
```
