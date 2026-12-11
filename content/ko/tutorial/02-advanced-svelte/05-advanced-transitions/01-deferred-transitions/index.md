---
title: 지연된 트랜지션
sourceHash: 74e236c5cbba
status: draft
---

Svelte 트랜지션 엔진의 특히 강력한 기능은 트랜지션을 *지연(defer)*시켜 여러 엘리먼트 사이에서 조율할 수 있다는 점입니다.

할 일 목록 두 개가 있고, 할 일을 토글하면 반대편 목록으로 이동하는 예제를 봅시다. 현실에서 물체는 그렇게 움직이지 않습니다. 사라졌다가 다른 곳에 다시 나타나는 대신, 일련의 중간 위치를 거쳐 이동합니다. 모션을 활용하면 사용자가 앱에서 무슨 일이 일어나는지 이해하는 데 큰 도움이 됩니다.

`transition.js`에서 볼 수 있듯이 `crossfade` 함수를 사용하면 이런 효과를 만들 수 있습니다. 이 함수는 `send`와 `receive`라는 한 쌍의 트랜지션을 만듭니다. 엘리먼트가 'send'되면 'receive'되는 대응 엘리먼트를 찾아, 엘리먼트를 상대 위치로 옮기면서 페이드 아웃시키는 트랜지션을 생성합니다. 엘리먼트가 'receive'될 때는 반대로 동작합니다. 대응하는 엘리먼트가 없으면 `fallback` 트랜지션이 사용됩니다.

`TodoList.svelte`를 엽니다. 먼저 transition.js에서 `send`와 `receive` 트랜지션을 가져옵니다.

```svelte
/// file: TodoList.svelte
<script>
	+++import { send, receive } from './transition.js';+++

	let { todos, remove } = $props();
</script>
```

그런 다음 `todo.id` 속성을 키로 사용해 엘리먼트를 서로 대응시키면서, 이 트랜지션을 `<li>` 엘리먼트에 추가합니다.

```svelte
/// file: TodoList.svelte
<li
	class={{ done: todo.done }}
	+++in:receive={{ key: todo.id }}+++
	+++out:send={{ key: todo.id }}+++
>
```

이제 항목을 토글하면 새 위치로 부드럽게 이동합니다. 트랜지션하지 않는 항목은 여전히 어색하게 튀어 오르는데, 이 문제는 다음 연습에서 해결합니다.
