---
title: svelte/reactivity/window
sourceHash: a4fa536ab6f7
status: draft
---

이 모듈은 다양한 `window` 값의 반응형 버전을 내보냅니다. 각 값에는 반응형 `current` 속성이 있어서, [`<svelte:window>`](svelte-window) 바인딩이나 직접 만든 이벤트 리스너 없이도 반응형 컨텍스트(템플릿, [파생 상태]($derived), [이펙트]($effect))에서 참조할 수 있습니다.

```svelte
<script>
	import { innerWidth, innerHeight } from 'svelte/reactivity/window';
</script>

<p>{innerWidth.current}x{innerHeight.current}</p>
```

> MODULE: svelte/reactivity/window
