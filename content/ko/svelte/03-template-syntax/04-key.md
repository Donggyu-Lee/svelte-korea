---
title: "{#key ...}"
tags: template-key
sourceHash: dc7de49f5e15
status: draft
---

```svelte
<!--- copy: false  --->
{#key expression}...{/key}
```

key 블록은 표현식의 값이 바뀔 때 내용을 제거하고 다시 만듭니다. 컴포넌트를 key 블록으로 감싸면 컴포넌트가 다시 인스턴스화되고 초기화됩니다.

```svelte
{#key value}
	<Component />
{/key}
```

값이 바뀔 때마다 트랜지션을 재생하고 싶을 때도 유용합니다.

```svelte
{#key value}
	<div transition:fade>{value}</div>
{/key}
```

배열을 사용하면 여러 값을 추적할 수 있습니다. 다음 컴포넌트는 `a`, `b`, `c` 중 어느 하나라도 바뀌면 다시 만들어집니다. 값이 바뀌면 배열 자체가 다시 계산되기 때문입니다.

```svelte
{#key [a, b, c]}
	<Component />
{/key}
```
