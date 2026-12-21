---
title: $state
tags: rune-state
sourceHash: 8da39f6ac25d
status: draft
---

`$state` 룬으로 *반응형 상태*를 만들 수 있습니다. 상태가 바뀌면 UI가 *반응*한다는 뜻입니다.

```svelte
<script>
	let count = $state(0);
</script>

<button onclick={() => count++}>
	clicks: {count}
</button>
```

여러분이 접해 본 다른 프레임워크와 달리, 상태를 다루기 위한 별도의 API는 없습니다. `count`는 객체나 함수가 아닌 그냥 숫자이며, 다른 변수를 갱신하듯 그대로 갱신하면 됩니다.

### 깊은 상태 {#Deep-state}

`$state`를 배열이나 단순 객체와 함께 사용하면, 결과는 깊은 반응성을 가진 *상태 프록시*가 됩니다. [프록시](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy)를 이용하면 Svelte는 속성을 읽거나 쓸 때 코드를 실행할 수 있으며, `array.push(...)` 같은 메서드를 거치는 경우도 마찬가지입니다. 덕분에 필요한 부분만 세밀하게 갱신됩니다.

상태는 재귀적으로 프록시로 감싸지다가, 배열이나 단순 객체가 아닌 것(클래스, `Object.create`로 만든 객체 등)을 만나면 멈춥니다. 다음과 같은 경우...

```js
let todos = $state([
	{
		done: false,
		text: 'add more todos'
	}
]);
```

...개별 todo의 속성을 수정하면, 그 속성에 의존하는 UI의 모든 부분이 갱신됩니다:

```js
let todos = [{ done: false, text: 'add more todos' }];
// ---cut---
todos[0].done = !todos[0].done;
```

배열에 새 객체를 추가하면 그 객체도 프록시로 감싸집니다:

```js
let todos = [{ done: false, text: 'add more todos' }];
// ---cut---
todos.push({
	done: false,
	text: 'eat lunch'
});
```

> [!NOTE] 프록시의 속성을 갱신해도 원본 객체는 변경되지 *않습니다*. 상태 프록시에 직접 만든 프록시 핸들러를 사용해야 한다면, [`$state`로 감싼 *뒤에* 객체를 감싸야 합니다](https://svelte.dev/playground/hello-world?version=latest#H4sIAAAAAAAACpWR3WoDIRCFX2UqhWyIJL3erAulL9C7XnQLMe5ksbUqOpsfln33YuyGFNJC8UKdc2bOhw7Myk9kJXsJ0nttO9jcR5KEG9AWJDwHdzwxznbaYGTl68Do5JM_FRifuh-9X8Y9Gkq1rYx4q66cJbQUWcmqqIL2VDe2IYMEbvuOikBADi-GJDSkXG-phId0G-frye2DO2psQYDFQ0Ys8gQO350dUkEydEg82T0GOs0nsSG9g2IqgxACZueo2ZUlpdvoDC6N64qsg1QKY8T2bpZp8gpIfbCQ85Zn50Ud82HkeY83uDjspenxv3jXcSDyjPWf9L1vJf0GH666J-jLu1ery4dV257IWXBWGa0-xFDMQdTTn2ScxWKsn86ROsLwQxqrVR5QM84Ij8TKFD2-cUZSm4O2LSt30kQcvwCgCmfZnAIAAA==).

반응형 값을 구조 분해하면 그 참조는 반응형이 아니라는 점에 유의하세요. 일반 JavaScript처럼 구조 분해하는 시점에 값이 평가됩니다:

```js
let todos = [{ done: false, text: 'add more todos' }];
// ---cut---
let { done, text } = todos[0];

// this will not affect the value of `done`
todos[0].done = !todos[0].done;
```

### 클래스 {#Classes}

클래스 인스턴스는 프록시로 감싸지 않습니다. 대신 클래스 필드(public이든 private이든)에 `$state`를 쓰거나, `constructor` 안에서 속성에 처음 할당할 때 `$state`를 쓸 수 있습니다:

```js
// @errors: 7006 2554
class Todo {
	done = $state(false);

	constructor(text) {
		this.text = $state(text);
	}

	reset() {
		this.text = '';
		this.done = false;
	}
}
```

> [!NOTE] 컴파일러는 `done`과 `text`를 클래스 프로토타입의 `get`/`set` 메서드로 변환하며, 이 메서드는 private 필드를 참조합니다. 따라서 이 속성들은 열거할 수 없습니다.

JavaScript에서 메서드를 호출할 때는 [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this)의 값이 중요합니다. 다음 코드는 동작하지 않습니다. `reset` 메서드 안의 `this`가 `Todo`가 아니라 `<button>`이 되기 때문입니다:

```svelte
<button onclick={todo.reset}>
	reset
</button>
```

인라인 함수를 사용하거나...

```svelte
<button onclick=+++{() => todo.reset()}>+++
	reset
</button>
```

...클래스 정의에서 화살표 함수를 사용하면 됩니다:

```js
// @errors: 7006 2554
class Todo {
	done = $state(false);

	constructor(text) {
		this.text = $state(text);
	}

	+++reset = () => {+++
		this.text = '';
		this.done = false;
	}
}
```

### 내장 클래스 {#Built-in-classes}

Svelte는 `Set`, `Map`, `Date`, `URL` 같은 내장 클래스의 반응형 구현을 제공합니다. [`svelte/reactivity`](svelte-reactivity)에서 가져와 사용할 수 있습니다.

## `$state.deep` {#$state.deep}

> [!NOTE] `$state.deep`은 Svelte 5.63부터 사용할 수 있습니다.

선언에서 `$state.deep`은 `$state`와 완전히 똑같이 동작합니다. 표현식이 올 수 있는 곳이라면 어디서든 쓸 수도 있습니다. 예를 들어 함수에서 깊은 반응형 프록시를 반환할 수 있습니다:

```js
function createTodo() {
	return $state.deep({ done: false, text: '' });
}
```

## `$state.raw` {#$state.raw}

객체와 배열을 깊은 반응형으로 만들고 싶지 않다면 `$state.raw`를 사용할 수 있습니다.

`$state.raw`로 선언한 상태는 변경(mutate)할 수 없고, *재할당*만 할 수 있습니다. 즉, 객체의 속성에 값을 할당하거나 `push` 같은 배열 메서드를 쓰는 대신, 갱신하려면 객체나 배열 전체를 교체해야 합니다:

```js
let person = $state.raw({
	name: 'Heraclitus',
	age: 49
});

// this will have no effect
person.age += 1;

// this will work, because we're creating a new person
person = {
	name: 'Heraclitus',
	age: 50
};
```

어차피 변경할 계획이 없는 큰 배열이나 객체에 사용하면, 반응형으로 만드는 비용을 아낄 수 있어 성능이 좋아질 수 있습니다. raw 상태 안에 반응형 상태를 *담을* 수도 있습니다(예: 반응형 객체로 이루어진 raw 배열).

`$state`와 마찬가지로 `$state.raw`로 클래스 필드를 선언할 수 있습니다.

## `$state.snapshot` {#$state.snapshot}

깊은 반응형 `$state` 프록시의 정적 스냅샷을 만들려면 `$state.snapshot`을 사용합니다:

```svelte
<script>
	let counter = $state({ count: 0 });

	function onclick() {
		// Will log `{ count: ... }` rather than `Proxy { ... }`
		console.log($state.snapshot(counter));
	}
</script>
```

`structuredClone`처럼 프록시를 예상하지 않는 외부 라이브러리나 API에 상태를 넘길 때 유용합니다.

값에 `toJSON` 메서드가 있으면, 스냅샷은 원본 객체 대신 `toJSON`이 반환한 값을 복제합니다.

## `$state.eager` {#$state.eager}

상태가 `await` 표현식에서 사용되고 있으면, [갱신이 동기화되기](await-expressions#Synchronized-updates) 때문에 상태가 바뀌어도 UI에 즉시 반영되지 않을 수 있습니다.

상태가 바뀌는 즉시 UI를 갱신하고 싶을 때도 있습니다. 예를 들어 사용자가 링크를 클릭했을 때 내비게이션 바를 바로 갱신하면, 새 페이지가 로드되길 기다리는 동안 시각적인 피드백을 줄 수 있습니다. 이럴 때는 `$state.eager(value)`를 사용합니다:

```svelte
<nav>
	<a href="/" aria-current={$state.eager(pathname) === '/' ? 'page' : null}>home</a>
	<a href="/about" aria-current={$state.eager(pathname) === '/about' ? 'page' : null}>about</a>
</nav>
```

이 기능은 아껴서 사용하고, 사용자 동작에 대한 피드백을 줄 때만 쓰세요. 일반적으로는 Svelte가 갱신을 조율하도록 두는 편이 더 나은 사용자 경험을 제공합니다.

## 함수에 상태 전달하기 {#Passing-state-into-functions}

JavaScript는 *값에 의한 전달(pass-by-value)* 언어입니다. 함수를 호출할 때 인수는 *변수*가 아니라 *값*입니다. 다시 말해:

```js
/// file: index.js
// @filename: index.js
// ---cut---
/**
 * @param {number} a
 * @param {number} b
 */
function add(a, b) {
	return a + b;
}

let a = 1;
let b = 2;
let total = add(a, b);
console.log(total); // 3

a = 3;
b = 4;
console.log(total); // still 3!
```

`add`가 `a`와 `b`의 *현재* 값에 접근하고 현재 `total` 값을 반환하게 하려면, 대신 함수를 사용해야 합니다:

```js
/// file: index.js
// @filename: index.js
// ---cut---
/**
 * @param {() => number} getA
 * @param {() => number} getB
 */
function add(+++getA, getB+++) {
	return +++() => getA() + getB()+++;
}

let a = 1;
let b = 2;
let total = add+++(() => a, () => b)+++;
console.log(+++total()+++); // 3

a = 3;
b = 4;
console.log(+++total()+++); // 7
```

Svelte의 상태도 다르지 않습니다. `$state` 룬으로 선언한 것을 참조하면...

```js
let a = +++$state(1)+++;
let b = +++$state(2)+++;
```

...*현재 값*에 접근하게 됩니다.

여기서 '함수'는 넓은 의미입니다. 프록시의 속성과 [`get`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get)/[`set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set) 속성도 포함합니다...

```js
/// file: index.js
// @filename: index.js
// ---cut---
/**
 * @param {{ a: number, b: number }} input
 */
function add(input) {
	return {
		get value() {
			return input.a + input.b;
		}
	};
}

let input = $state({ a: 1, b: 2 });
let total = add(input);
console.log(total.value); // 3

input.a = 3;
input.b = 4;
console.log(total.value); // 7
```

...다만 이런 코드를 작성하고 있다면 [클래스](#Classes)를 대신 사용하는 것을 고려해 보세요.

## 모듈 간 상태 전달하기 {#Passing-state-across-modules}

`.svelte.js`와 `.svelte.ts` 파일에서 상태를 선언할 수 있지만, 직접 재할당하지 않는 상태만 *내보낼* 수 있습니다. 즉, 다음과 같이 할 수 없습니다:

```js
/// file: state.svelte.js
export let count = $state(0);

export function increment() {
	count += 1;
}
```

`count`에 대한 모든 참조를 Svelte 컴파일러가 변환하기 때문입니다. 위 코드는 대략 다음과 같습니다:

```js
/// file: state.svelte.js (compiler output)
// @filename: index.ts
interface Signal<T> {
	value: T;
}

interface Svelte {
	state<T>(value?: T): Signal<T>;
	get<T>(source: Signal<T>): T;
	set<T>(source: Signal<T>, value: T): void;
}
declare const $: Svelte;
// ---cut---
export let count = $.state(0);

export function increment() {
	$.set(count, $.get(count) + 1);
}
```

> [!NOTE] [플레이그라운드](/playground)에서 'JS Output' 탭을 클릭하면 Svelte가 생성한 코드를 볼 수 있습니다.

컴파일러는 한 번에 파일 하나만 처리하므로, 다른 파일이 `count`를 가져오면 Svelte는 각 참조를 `$.get`과 `$.set`으로 감싸야 한다는 사실을 알 수 없습니다:

```js
// @filename: state.svelte.js
export let count = 0;

// @filename: index.js
// ---cut---
import { count } from './state.svelte.js';

console.log(typeof count); // 'object', not 'number'
```

따라서 모듈 간에 상태를 공유하는 방법은 두 가지입니다. 재할당하지 않거나...

```js
// This is allowed — since we're updating
// `counter.count` rather than `counter`,
// Svelte doesn't wrap it in `$.state`
export const counter = $state({
	count: 0
});

export function increment() {
	counter.count += 1;
}
```

...직접 내보내지 않는 것입니다:

```js
let count = $state(0);

export function getCount() {
	return count;
}

export function increment() {
	count += 1;
}
```
