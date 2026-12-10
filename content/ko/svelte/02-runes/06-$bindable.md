---
title: $bindable
sourceHash: 1526d21579ea
status: draft
---

일반적으로 props는 부모에서 자식으로 한 방향으로만 흐릅니다. 덕분에 앱 안에서 데이터가 어떻게 흐르는지 이해하기 쉽습니다.

Svelte에서는 컴포넌트의 props를 *바인딩*할 수 있습니다. 즉 데이터가 자식에서 부모로 *거슬러 올라가* 흐를 수도 있습니다. 자주 쓸 만한 방식은 아닙니다. 남용하면 데이터 흐름을 예측하기 어려워지고 컴포넌트를 유지보수하기도 힘들어집니다. 하지만 꼭 필요한 곳에 신중하게 쓰면 코드를 단순하게 만들 수 있습니다.

또한 자식 컴포넌트에서 상태 프록시를 *변경(mutate)*할 수 있다는 뜻이기도 합니다.

> [!NOTE] 일반 props로도 상태를 변경할 수는 있지만 강력히 권장하지 않습니다. 컴포넌트가 자신이 '소유'하지 않은 상태를 변경하는 것을 감지하면 Svelte가 경고합니다.

prop을 바인딩 가능하게 표시하려면 `$bindable` 룬을 사용합니다.

<!-- prettier-ignore -->
```svelte
/// file: FancyInput.svelte
<script>
	let { value = $bindable(), ...props } = $props();
</script>

<input bind:value={value} {...props} />

<style>
	input {
		font-family: 'Comic Sans MS';
		color: deeppink;
	}
</style>
```

이제 `<FancyInput>`을 사용하는 컴포넌트에서 [`bind:`](bind) 지시어를 쓸 수 있습니다([데모](/playground/untitled#H4sIAAAAAAAAE3WQwWrDMBBEf2URBSfg2nfFMZRCoYeecqx6UJx1IyqvhLUONcb_XqSkTUOSk1az7DBvJtEai0HI90nw6FHIJIhckO7i78n7IhzQctS2OuAtvXHESByEFFVoeuO5VqTYdN71DC-amvGV_MDQ9q6DrCjP0skkWymKJxYZOgxBfyKs4SGwZlxke7TWZcuVoqo8-1P1z3lraCcP2g64nk4GM5S1osrXf0JV-lrkgvGbheR-wDm_g30V8JL-1vpOCZFogpQsEsWcemtxscyhKArfOx9gjps0Lq4hzRVfemaYfu-PoIqqwKPFY_XpaIqj4tYRP7a6M3aUkD27zjSw0RTgbZN6Z8WNs66XsEP03tBXUueUJFlelvYx_wCuI3leNwIAAA==)).

<!-- prettier-ignore -->
```svelte
/// file: App.svelte
<script>
	import FancyInput from './FancyInput.svelte';

	let message = $state('hello');
</script>

<FancyInput bind:value={message} />
<p>{message}</p>
```

부모 컴포넌트가 반드시 `bind:`를 써야 하는 것은 아닙니다. 일반 prop처럼 값만 넘겨도 됩니다. 자식의 이야기에 귀 기울이고 싶지 않은 부모도 있으니까요.

이런 경우를 위해, prop이 전혀 전달되지 않았을 때 쓸 폴백 값을 지정할 수 있습니다.

```js
/// file: FancyInput.svelte
let { value = $bindable('fallback'), ...props } = $props();
```

바인딩 가능한 prop에 폴백 값이 있을 때, 부모가 `bind:`를 사용한다면 `undefined`가 아닌 값을 전달해야 합니다. 바인딩에서는 부모와 자식이 같은 값을 공유해야 하는데, 어느 쪽 값을 적용할지 모호해지는 것을 막기 위해서입니다.
