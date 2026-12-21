---
title: "use:"
sourceHash: bd2ee6c889f1
status: draft
---

> [!NOTE]
> action은 Svelte 5.29부터 사용할 수 있는 [attachment](@attach)로 대체되어 더 이상 권장되지 않습니다(deprecated). 기존 action은 [`fromAction`](svelte-attachments#fromAction)으로 attachment로 변환할 수 있습니다.

action은 요소가 마운트될 때 호출되는 함수입니다. `use:` 지시어로 추가하며, 보통 `$effect`를 사용해 요소가 언마운트될 때 상태를 초기화합니다.

```svelte
<!--- file: App.svelte --->
<script>
	/** @type {import('svelte/action').Action} */
	function myaction(node) {
		// the node has been mounted in the DOM

		$effect(() => {
			// setup goes here

			return () => {
				// teardown goes here
			};
		});
	}
</script>

<div use:myaction>...</div>
```

action은 인수와 함께 호출할 수 있습니다.

```svelte
<!--- file: App.svelte --->
<script>
	/** @type {import('svelte/action').Action} */
	function myaction(node, +++data+++) {
		// ...
	}
</script>

<div use:myaction={+++data+++}>...</div>
```

action은 한 번만 호출되며(서버 사이드 렌더링 중에는 호출되지 않습니다), 인수가 바뀌어도 *다시 실행되지 않습니다*.

> [!LEGACY]
> `$effect` 룬이 생기기 전에는 action이 `update`와 `destroy` 메서드를 가진 객체를 반환할 수 있었고, 인수가 바뀌면 `update`가 최신 값과 함께 호출되었습니다. 이제는 이펙트를 사용하는 방식을 권장합니다.

## Typing {#Typing}

`Action` 인터페이스는 선택적 타입 인수를 세 개 받습니다. 노드 타입(action이 모든 요소에 적용된다면 `Element`일 수 있습니다), 매개변수, 그리고 action이 만드는 커스텀 이벤트 핸들러입니다.

```svelte
<!--- file: App.svelte --->
<script>
	/**
	 * @type {import('svelte/action').Action<
	 * 	HTMLDivElement,
	 * 	undefined,
	 * 	{
	 * 		onswiperight: (e: CustomEvent) => void;
	 * 		onswipeleft: (e: CustomEvent) => void;
	 * 		// ...
	 * 	}
	 * >}
	 */
	function gestures(node) {
		$effect(() => {
			// ...
			node.dispatchEvent(new CustomEvent('swipeleft'));

			// ...
			node.dispatchEvent(new CustomEvent('swiperight'));
		});
	}
</script>

<div
	use:gestures
	onswipeleft={next}
	onswiperight={prev}
>...</div>
```
