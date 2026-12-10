---
title: "<svelte:window>"
sourceHash: e2ac83588798
status: draft
---

```svelte
<svelte:window onevent={handler} />
```

```svelte
<svelte:window bind:prop={value} />
```

`<svelte:window>` 요소를 사용하면 `window` 객체에 이벤트 리스너를 추가할 수 있습니다. 컴포넌트가 제거될 때 리스너를 직접 해제하거나, 서버 사이드 렌더링 중에 `window`가 존재하는지 확인할 필요가 없습니다.

이 요소는 컴포넌트의 최상위에만 올 수 있으며, 블록이나 다른 요소 안에는 둘 수 없습니다.

```svelte
<script>
	function handleKeydown(event) {
		alert(`pressed the ${event.key} key`);
	}
</script>

<svelte:window onkeydown={handleKeydown} />
```

다음 속성도 바인딩할 수 있습니다.

- `innerWidth`
- `innerHeight`
- `outerWidth`
- `outerHeight`
- `scrollX`
- `scrollY`
- `online` — `window.navigator.onLine`의 별칭
- `devicePixelRatio`

`scrollX`와 `scrollY`를 제외한 모든 속성은 읽기 전용입니다.

```svelte
<svelte:window bind:scrollY={y} />
```

> [!NOTE] 접근성 문제를 피하기 위해 페이지는 초기값 위치로 스크롤되지 않습니다. `scrollX`와 `scrollY`에 바인딩한 변수가 이후에 바뀔 때만 스크롤이 일어납니다. 컴포넌트를 렌더링할 때 스크롤해야 할 정당한 이유가 있다면 `$effect` 안에서 `scrollTo()`를 호출하세요.
