---
title: 이펙트
tags: rune-effect
sourceHash: 0c8d487d607d
status: draft
---

지금까지는 반응성(reactivity)을 상태 중심으로 이야기했습니다. 하지만 그것은 절반에 불과합니다. 상태는 무언가가 그 변화에 *반응*할 때에만 반응형이 됩니다. 그렇지 않으면 반짝이는 변수일 뿐입니다.

반응하는 주체를 *이펙트*라고 합니다. 이미 이펙트를 접해 보셨습니다. 상태가 바뀔 때 DOM을 업데이트하려고 Svelte가 대신 만들어 주는 것이 바로 이펙트입니다. 물론 `$effect` 룬으로 직접 만들 수도 있습니다.

> [!NOTE] 대부분의 경우에는 직접 만들지 않는 편이 좋습니다. `$effect`는 자주 쓰는 도구가 아니라 비상구(escape hatch)로 생각하세요. 예를 들어 부수 효과를 [이벤트 핸들러](dom-events)에 넣을 수 있다면, 거의 항상 그쪽이 더 낫습니다.

`setInterval`을 사용해 컴포넌트가 마운트된 지 얼마나 지났는지 추적한다고 해 봅시다. 이펙트를 만듭니다.

```svelte
/// file: App.svelte
<script>
	let elapsed = $state(0);
	let interval = $state(1000);

+++	$effect(() => {
		setInterval(() => {
			elapsed += 1;
		}, interval);
	});+++
</script>
```

'speed up' 버튼을 몇 번 클릭해 보세요. `interval`이 작아질 때마다 `setInterval`을 다시 호출하므로 `elapsed`가 더 빠르게 올라갑니다.

그런데 'slow down' 버튼을 클릭하면… 제대로 동작하지 않습니다. 이펙트가 업데이트될 때 이전 인터벌을 정리하지 않기 때문입니다. 정리(cleanup) 함수를 반환하면 해결할 수 있습니다.

```js
/// file: App.svelte
$effect(() => {
	+++const id =+++ setInterval(() => {
		elapsed += 1;
	}, interval);

+++	return () => {
		clearInterval(id);
	};+++
});
```

정리 함수는 `interval`이 바뀌어 이펙트 함수가 다시 실행되기 직전에 호출되며, 컴포넌트가 제거될 때도 호출됩니다.

이펙트 함수가 실행 중에 어떤 상태도 읽지 않으면, 컴포넌트가 마운트될 때 한 번만 실행됩니다.

> [!NOTE] 이펙트는 서버 사이드 렌더링 중에는 실행되지 않습니다.
