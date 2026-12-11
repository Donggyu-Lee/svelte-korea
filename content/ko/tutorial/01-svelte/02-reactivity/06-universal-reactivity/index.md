---
title: 범용 반응성
sourceHash: 801e63850fa3
status: draft
---

앞선 연습에서는 룬을 사용해 컴포넌트 안에 반응성(reactivity)을 추가했습니다. 하지만 룬은 컴포넌트 *바깥*에서도 사용할 수 있습니다. 예를 들어 전역 상태를 공유할 때 유용합니다.

이 연습의 `<Counter>` 컴포넌트는 모두 `shared.js`에서 `counter` 객체를 가져옵니다. 그런데 이 객체는 평범한 객체라서 버튼을 클릭해도 아무 일도 일어나지 않습니다. 객체를 `$state(...)`로 감싸세요.

```js
/// file: shared.js
export const counter = +++$state({+++
	count: 0
+++})+++;
```

이렇게 하면 에러가 발생합니다. 일반 `.js` 파일에서는 룬을 사용할 수 없고, `.svelte.js` 파일에서만 사용할 수 있기 때문입니다. 파일 이름을 `shared.svelte.js`로 바꿔 해결합시다.

그런 다음 `Counter.svelte`의 import 선언을 수정하세요.

```svelte
/// file: Counter.svelte
<script>
	import { counter } from './shared+++.svelte+++.js';
</script>
```

이제 아무 버튼이나 클릭하면 세 개의 카운터가 동시에 업데이트됩니다.

> [!NOTE] 선언한 `$state`를 (변경(mutate)하는 데 그치지 않고) 재할당한다면 모듈에서 그 선언을 export할 수 없습니다. 가져오는 쪽에서 재할당이 일어났다는 사실을 알 방법이 없기 때문입니다.
