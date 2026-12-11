---
title: setContext와 getContext
sourceHash: 3ec170a44aa5
status: draft
---

컨텍스트 API는 컴포넌트가 데이터와 함수를 props로 일일이 넘기거나 많은 이벤트를 디스패치하지 않고도 서로 '대화'할 수 있게 해 주는 메커니즘입니다. 고급 기능이지만 유용합니다. 이번 실습에서는 컨텍스트 API를 사용해 제너레이티브 아트의 선구자 중 한 명인 George Nees의 [Schotter](https://collections.vam.ac.uk/item/O221321/schotter-print-nees-georg/)를 다시 만들어 봅니다.

`Canvas.svelte` 안에는 캔버스에 항목을 추가하는 `addItem` 함수가 있습니다. `setContext`를 사용하면 이 함수를 `<Square>` 같은 `<Canvas>` 내부의 컴포넌트에서 쓸 수 있게 만들 수 있습니다.

```js
/// file: Canvas.svelte
+++import { setContext } from 'svelte';+++
import { SvelteSet } from 'svelte/reactivity';

let { width = 100, height = 100, children } = $props();

let canvas;
let items = new SvelteSet();

+++setContext('canvas', { addItem });+++

function addItem(fn) {
	$effect(() => {
		items.add(fn);
		return () => items.delete(fn);
	});
}
```

이제 자식 컴포넌트에서는 `getContext`로 컨텍스트를 가져올 수 있습니다.

```js
/// file: Square.svelte
+++import { getContext } from 'svelte';+++

let { x, y, size, rotate } = $props();

+++getContext('canvas').addItem(draw);+++
```

여기까지는 좀 지루하죠. 이제 격자에 무작위성을 더해 봅시다.

```svelte
/// file: App.svelte
<div class="container">
	<Canvas width={800} height={1200}>
		{#each Array(12) as _, c}
			{#each Array(22) as _, r}
				<Square
					x={180 + c * 40+++ + jitter(r * 2)+++}
					y={180 + r * 40+++ + jitter(r * 2)+++}
					size={40}
					+++rotate={jitter(r * 0.05)}+++
				/>
			{/each}
		{/each}
	</Canvas>
</div>
```

`setContext`와 `getContext`는 컨텍스트가 올바르게 바인딩되도록 컴포넌트를 초기화하는 동안 호출해야 합니다. 키(여기서는 `'canvas'`)는 문자열이 아닌 값을 포함해 원하는 무엇이든 될 수 있으며, 이를 활용하면 누가 컨텍스트에 접근할 수 있는지 제어할 수 있습니다.

> [!NOTE] 컨텍스트 객체에는 반응형 상태를 포함해 무엇이든 담을 수 있습니다. 덕분에 시간에 따라 변하는 값을 자식 컴포넌트에 전달할 수 있습니다.
>
> ```js
> // in a parent component
> import { setContext } from 'svelte';
>
> let context = $state({...});
> setContext('my-context', context);
> ```
>
> ```js
> // in a child component
> import { getContext } from 'svelte';
>
> const context = getContext('my-context');
> ```
