---
title: 스토어(Stores)
sourceHash: 042d1fa895a2
status: draft
---

Svelte 5에 룬이 도입되기 전에는 store가 컴포넌트 밖에서 반응형 상태를 다루는 표준 방식이었습니다. 지금은 더 이상 그렇지 않지만, 기존 코드베이스와 라이브러리에서는 여전히 store를 마주치게 되므로 사용법을 알아 두는 것이 좋습니다.

> [!NOTE] 직접 커스텀 store를 만드는 방법은 다루지 않습니다. 이에 대해서는 [문서를 참고하세요](/docs/svelte/stores).

[범용 반응성](universal-reactivity) 연습 문제의 예제를 다시 살펴보되, 이번에는 store로 공유 상태를 구현해 보겠습니다.

`shared.js`는 현재 숫자인 `count`를 내보내고 있습니다. 이것을 writable store로 바꿉니다.

```js
/// file: shared.js
+++import { writable } from 'svelte/store';+++

export const count = +++writable(0)+++;
```

store의 값을 참조하려면 이름 앞에 `$` 기호를 붙입니다. `Counter.svelte`에서 `<button>` 안의 텍스트를 수정해 더 이상 `[object Object]`가 표시되지 않게 하세요.

```svelte
/// file: Counter.svelte
<button onclick={() => {}}>
	clicks: {+++$count+++}
</button>
```

마지막으로 이벤트 핸들러를 추가합니다. writable store이므로 `set` 또는 `update` 메서드로 값을 직접 갱신할 수 있습니다...

```js
count.update((n) => n + 1);
```

...하지만 컴포넌트 안에서는 `$` 접두사를 계속 사용할 수 있습니다.

```svelte
/// file: Counter.svelte
<button onclick={() => +++$count += 1+++}>
	clicks: {$count}
</button>
```
