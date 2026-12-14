---
title: 스토어(Stores)
sourceHash: e980e230a7ac
status: draft
---

<!-- - how to use
- how to write
- TODO should the details for the store methods belong to the reference section? -->

*store*는 단순한 *store 규약(store contract)*을 통해 값에 반응형으로 접근할 수 있게 해 주는 객체입니다. [`svelte/store` 모듈](../svelte-store)에는 이 규약을 충족하는 최소한의 store 구현이 들어 있습니다.

store에 대한 참조가 있으면 언제든지 앞에 `$` 문자를 붙여 컴포넌트 안에서 그 값에 접근할 수 있습니다. 그러면 Svelte가 `$`가 붙은 변수를 선언하고, 컴포넌트를 초기화할 때 store를 구독하며, 적절한 시점에 구독을 해제합니다.

`$`가 붙은 변수에 값을 할당하려면 그 변수가 쓰기 가능한(writable) store여야 하며, 할당하면 store의 `.set` 메서드가 호출됩니다.

store는 컴포넌트의 최상위 수준에서 선언해야 합니다. 예를 들어 `if` 블록이나 함수 안에서 선언하면 안 됩니다.

store 값을 나타내지 않는 지역 변수에는 `$` 접두사를 붙이면 *안 됩니다*.

```svelte
<script>
	import { writable } from 'svelte/store';

	const count = writable(0);
	console.log($count); // logs 0

	count.set(1);
	console.log($count); // logs 1

	$count = 2;
	console.log($count); // logs 2
</script>
```

## store를 사용해야 하는 경우 {#When-to-use-stores}

Svelte 5 이전에는 컴포넌트 간에 공유하는 반응형 상태를 만들거나 로직을 추출할 때 store가 가장 먼저 떠오르는 해결책이었습니다. 룬이 도입되면서 이런 사용 사례는 크게 줄었습니다.

- 로직을 추출할 때는 룬의 범용 반응성을 활용하는 편이 좋습니다. 룬은 컴포넌트의 최상위 수준 밖에서도 쓸 수 있고, JavaScript나 TypeScript 파일(`.svelte.js` 또는 `.svelte.ts` 확장자)에 넣을 수도 있습니다.
- 공유 상태를 만들 때는 필요한 값을 담은 `$state` 객체를 만들고 그 상태를 직접 조작하면 됩니다.

```ts
/// file: state.svelte.js
export const userState = $state({
	name: 'name',
	/* ... */
});
```

```svelte
<!--- file: App.svelte --->
<script>
	import { userState } from './state.svelte.js';
</script>

<p>User name: {userState.name}</p>
<button onclick={() => {
	userState.name = 'new name';
}}>
	change name
</button>
```

복잡한 비동기 데이터 스트림을 다루거나, 값을 갱신하거나 변경을 수신하는 과정을 더 직접 제어해야 할 때는 store가 여전히 좋은 해결책입니다. RxJs에 익숙하고 그 지식을 재활용하고 싶다면 `$` 접두사도 유용하게 쓰일 것입니다.

## store의 세분성 {#Granularity-of-stores}

store는 구독자에게 값 전체를 통지합니다. 깊은 반응성을 가진 [`$state` 프록시]($state#Deep-state)와 달리, store에 담긴 일반 객체는 개별 속성을 읽는지 추적하지 않습니다. 따라서 `$user.name`을 읽는 [`$effect`]($effect)는 `age` 같은 다른 속성이 바뀌어 store가 갱신될 때도 다시 실행됩니다.

이펙트가 특정 값에만 반응해야 한다면 [`$derived`]($derived)로 그 값을 선택하세요.

<!-- codeblock:start {"title":"$effect.tracking()"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import { writable } from 'svelte/store';

	const user = writable({ name: 'Ada', age: 36 });
	let name = $derived($user.name);

	$effect(() => {
		// Re-runs when either name or age changes
		console.log('Store updated:', $user.name);
	});

	$effect(() => {
		// Re-runs only when name changes
		console.log('Name changed:', name);
	});
</script>

<button onclick={() => ($user.age += 1)}>Increase age</button>
<button onclick={() => ($user.name += '!')}>Change name</button>
```
<!-- codeblock:end -->

## svelte/store {#svelte-store}

`svelte/store` 모듈에는 store 규약을 충족하는 최소한의 store 구현이 들어 있습니다. 외부에서 갱신할 수 있는 store, 내부에서만 갱신할 수 있는 store, 그리고 store를 결합하거나 파생하는 메서드를 제공합니다.

### `writable` {#writable}

컴포넌트 '외부'에서 값을 설정할 수 있는 store를 만드는 함수입니다. 만들어진 store는 `set`과 `update` 메서드가 추가된 객체입니다.

`set`은 설정할 값을 인수로 받는 메서드입니다. store의 현재 값이 인수와 이미 같지 않을 때만 store 값을 그 인수의 값으로 설정합니다.

`update`는 콜백을 인수로 받는 메서드입니다. 콜백은 store의 현재 값을 인수로 받고, store에 설정할 새 값을 반환합니다.

```js
/// file: store.js
import { writable } from 'svelte/store';

const count = writable(0);

count.subscribe((value) => {
	console.log(value);
}); // logs '0'

count.set(1); // logs '1'

count.update((n) => n + 1); // logs '2'
```

선택적인 두 번째 인수는 `start` 함수입니다. 이 함수는 첫 번째 구독자가 구독할 때 실행되므로, store가 사용 중일 때만 타이머를 시작하거나 공유 리스너를 연결하는 데 쓸 수 있습니다. `start` 함수는 store의 `set`과 `update` 함수를 받습니다. 정리(cleanup) 함수를 반환하면 마지막 구독자가 구독을 해제할 때 그 함수가 실행됩니다. 이후 새 구독자가 생기면 이 주기가 다시 시작됩니다.

```js
/// file: store.js
import { writable } from 'svelte/store';

const count = writable(0, () => {
	console.log('got a subscriber');
	return () => console.log('no more subscribers');
});

count.set(1); // updates the value without notifying any subscribers

const unsubscribe = count.subscribe((value) => {
	console.log(value);
}); // logs 'got a subscriber', then '1'

unsubscribe(); // logs 'no more subscribers'
```

`writable`의 값은 페이지를 새로고침하는 등 store가 소멸하면 사라집니다. 다만 `localStorage` 등에 값을 동기화하는 로직을 직접 작성할 수 있습니다.

### `readable` {#readable}

값을 '외부'에서 설정할 수 없는 store를 만듭니다. 첫 번째 인수는 store의 초기값이고, `readable`의 두 번째 인수는 `writable`의 두 번째 인수와 같습니다.

```ts
import { readable } from 'svelte/store';

const time = readable(new Date(), (set) => {
	set(new Date());

	const interval = setInterval(() => {
		set(new Date());
	}, 1000);

	return () => clearInterval(interval);
});

const ticktock = readable('tick', (set, update) => {
	const interval = setInterval(() => {
		update((sound) => (sound === 'tick' ? 'tock' : 'tick'));
	}, 1000);

	return () => clearInterval(interval);
});
```

### `derived` {#derived}

하나 이상의 다른 store에서 store를 파생합니다. 콜백은 첫 번째 구독자가 구독할 때 처음 실행되고, 이후 의존하는 store가 바뀔 때마다 실행됩니다.

가장 단순한 형태에서 `derived`는 store 하나를 받고, 콜백은 파생된 값을 반환합니다.

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const a: Writable<number>;
}

export {};

// @filename: index.ts
// ---cut---
import { derived } from 'svelte/store';

const doubled = derived(a, ($a) => $a * 2);
```

콜백이 두 번째 인수 `set`과 선택적인 세 번째 인수 `update`를 받도록 하면, 적절한 시점에 둘 중 하나 또는 둘 다 호출해 값을 비동기로 설정할 수 있습니다.

이 경우 `derived`에 세 번째 인수를 전달할 수도 있습니다. `set`이나 `update`가 처음 호출되기 전의 파생 store 초기값입니다. 초기값을 지정하지 않으면 store의 초기값은 `undefined`입니다.

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const a: Writable<number>;
}

export {};

// @filename: index.ts
// @errors: 18046 2769 7006
// ---cut---
import { derived } from 'svelte/store';

const delayed = derived(
	a,
	($a, set) => {
		setTimeout(() => set($a), 1000);
	},
	2000
);

const delayedIncrement = derived(a, ($a, set, update) => {
	set($a);
	setTimeout(() => update((x) => x + 1), 1000);
	// every time $a produces a value, this produces two
	// values, $a immediately and then $a + 1 a second later
});
```

콜백에서 함수를 반환하면, a) 콜백이 다시 실행될 때 또는 b) 마지막 구독자가 구독을 해제할 때 그 함수가 호출됩니다.

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const frequency: Writable<number>;
}

export {};

// @filename: index.ts
// ---cut---
import { derived } from 'svelte/store';

const tick = derived(
	frequency,
	($frequency, set) => {
		const interval = setInterval(() => {
			set(Date.now());
		}, 1000 / $frequency);

		return () => {
			clearInterval(interval);
		};
	},
	2000
);
```

두 경우 모두 첫 번째 인수로 store 하나 대신 인수의 배열을 전달할 수 있습니다.

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const a: Writable<number>;
	const b: Writable<number>;
}

export {};

// @filename: index.ts

// ---cut---
import { derived } from 'svelte/store';

const summed = derived([a, b], ([$a, $b]) => $a + $b);

const delayed = derived([a, b], ([$a, $b], set) => {
	setTimeout(() => set($a + $b), 1000);
});
```

### `readonly` {#readonly}

store를 읽기 전용으로 만드는 간단한 헬퍼 함수입니다. 이렇게 만든 새 readable store로도 원본 store의 변경을 계속 구독할 수 있습니다.

```js
import { readonly, writable } from 'svelte/store';

const writableStore = writable(1);
const readableStore = readonly(writableStore);

readableStore.subscribe(console.log);

writableStore.set(2); // console: 2
// @errors: 2339
readableStore.set(2); // ERROR
```

### `get` {#get}

일반적으로는 store를 구독해서, 시간에 따라 바뀌는 값을 사용하는 방식으로 store의 값을 읽어야 합니다. 하지만 가끔은 구독하지 않은 store의 값을 가져와야 할 때가 있습니다. `get`을 사용하면 됩니다.

> [!NOTE] `get`은 구독을 만들고, 값을 읽고, 구독을 해제하는 방식으로 동작합니다. 따라서 성능이 중요한 코드 경로(hot code path)에서는 권장하지 않습니다.

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const store: Writable<string>;
}

export {};

// @filename: index.ts
// ---cut---
import { get } from 'svelte/store';

const value = get(store);
```

## Store 규약 {#Store-contract}

```ts
// @noErrors
store = { subscribe: (subscription: (value: any) => void) => (() => void), set?: (value: any) => void }
```

*store 규약*을 구현하면 [`svelte/store`](../svelte-store)에 의존하지 않고도 직접 store를 만들 수 있습니다.

1. store에는 `.subscribe` 메서드가 있어야 하며, 이 메서드는 구독 함수를 인수로 받아야 합니다. `.subscribe`를 호출하면 이 구독 함수가 store의 현재 값과 함께 즉시, 그리고 동기적으로 호출되어야 합니다. 이후 store의 값이 바뀔 때마다 store의 활성 구독 함수가 모두 동기적으로 호출되어야 합니다.
2. `.subscribe` 메서드는 구독 해제 함수를 반환해야 합니다. 구독 해제 함수를 호출하면 해당 구독이 중단되어야 하며, 대응하는 구독 함수를 store가 다시 호출해서는 안 됩니다.
3. store에는 *선택적으로* `.set` 메서드를 둘 수 있습니다. 이 메서드는 store의 새 값을 인수로 받아야 하며, store의 활성 구독 함수를 모두 동기적으로 호출해야 합니다. 이런 store를 *writable store*라고 합니다.

RxJS Observable과의 상호 운용성을 위해, `.subscribe` 메서드는 구독 해제 함수를 직접 반환하는 대신 `.unsubscribe` 메서드가 있는 객체를 반환해도 됩니다. 다만 `.subscribe`가 구독 함수를 동기적으로 호출하지 않으면(Observable 명세는 이를 요구하지 않습니다), 호출할 때까지 Svelte는 store의 값을 `undefined`로 인식합니다.
