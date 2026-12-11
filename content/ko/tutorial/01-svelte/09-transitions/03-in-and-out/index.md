---
title: In과 out
sourceHash: 3d7c24c25d73
status: draft
---

`transition` 지시어 대신 요소에 `in` 또는 `out` 지시어를 붙일 수 있고, 둘을 함께 쓸 수도 있습니다. `fly`와 함께 `fade`를 import하세요...

```js
/// file: App.svelte
import { +++fade+++, fly } from 'svelte/transition';
```

...그런 다음 `transition` 지시어를 `in` 지시어와 `out` 지시어로 나누어 바꿉니다.

```svelte
/// file: App.svelte
<p +++in+++:fly={{ y: 200, duration: 2000 }} +++out:fade+++>
	Flies in, +++fades out+++
</p>
```

이 경우 트랜지션은 *반대로 재생되지* 않습니다.
