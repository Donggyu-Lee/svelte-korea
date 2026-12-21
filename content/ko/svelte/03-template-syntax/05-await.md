---
title: "{#await ...}"
tags: template-await
sourceHash: 448205ad6aa4
status: draft
---

> [!NOTE] `experimental.async`를 활성화하면 `{#await ...}` 블록은 더 이상 사용되지 않습니다(deprecated). 대신 [`await` 표현식](await-expressions)을 사용하세요.

```svelte
<!--- copy: false  --->
{#await expression}...{:then name}...{:catch name}...{/await}
```

```svelte
<!--- copy: false  --->
{#await expression}...{:then name}...{/await}
```

```svelte
<!--- copy: false  --->
{#await expression then name}...{/await}
```

```svelte
<!--- copy: false  --->
{#await expression catch name}...{/await}
```

await 블록은 [`Promise`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)의 세 가지 상태(대기 중, 이행됨, 거부됨)에 따라 분기할 수 있게 해줍니다.

```svelte
{#await promise}
	<!-- promise is pending -->
	<p>waiting for the promise to resolve...</p>
{:then value}
	<!-- promise was fulfilled or not a Promise -->
	<p>The value is {value}</p>
{:catch error}
	<!-- promise was rejected -->
	<p>Something went wrong: {error.message}</p>
{/await}
```

> [!NOTE] 서버 사이드 렌더링 중에는 대기 중 분기만 렌더링됩니다.
>
> 전달한 표현식이 `Promise`가 아니라면 서버 사이드 렌더링 중에도 `:then` 분기만 렌더링됩니다.

promise가 거부되었을 때(또는 에러가 발생할 수 없을 때) 아무것도 렌더링할 필요가 없다면 `catch` 블록은 생략할 수 있습니다.

```svelte
{#await promise}
	<!-- promise is pending -->
	<p>waiting for the promise to resolve...</p>
{:then value}
	<!-- promise was fulfilled -->
	<p>The value is {value}</p>
{/await}
```

대기 중 상태가 필요 없다면 첫 번째 블록도 생략할 수 있습니다.

```svelte
{#await promise then value}
	<p>The value is {value}</p>
{/await}
```

마찬가지로 에러 상태만 보여주고 싶다면 `then` 블록을 생략할 수 있습니다.

```svelte
{#await promise catch error}
	<p>The error is {error}</p>
{/await}
```

> [!NOTE] `#await`를 [`import(...)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import)와 함께 사용하면 컴포넌트를 지연 렌더링할 수 있습니다.
>
> ```svelte
> {#await import('./Component.svelte') then { default: Component }}
> 	<Component />
> {/await}
> ```
