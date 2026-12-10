---
title: "반응형 $: 문장"
sourceHash: ea0421f5027f
status: draft
---

룬 모드에서는 상태 업데이트에 대한 반응을 [`$derived`]($derived)와 [`$effect`]($effect) 룬으로 처리합니다.

레거시 모드에서는 최상위 문장(블록이나 함수 안에 있지 않은 문장)이라면 어떤 것이든 앞에 `$:` [레이블](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/label)을 붙여 반응형으로 만들 수 있습니다. 이런 문장은 `<script>`의 다른 코드가 실행된 뒤, 컴포넌트 마크업이 렌더링되기 전에 실행되고, 이후에는 문장이 의존하는 값이 바뀔 때마다 다시 실행됩니다.

```svelte
<script>
	let a = 1;
	let b = 2;

	// this is a 'reactive statement', and it will re-run
	// when `a`, `b` or `sum` change
	$: console.log(`${a} + ${b} = ${sum}`);

	// this is a 'reactive assignment' — `sum` will be
	// recalculated when `a` or `b` change. It is
	// not necessary to declare `sum` separately
	$: sum = a + b;
</script>
```

문장은 의존성과 할당을 기준으로 *위상 정렬*됩니다. `console.log` 문장은 `sum`에 의존하므로, 소스에서는 `sum`이 나중에 나오더라도 `sum`이 먼저 계산됩니다.

여러 문장을 블록으로 묶어 하나로 합칠 수 있습니다.

```js
// @noErrors
$: {
	// recalculate `total` when `items` changes
	total = 0;

	for (const item of items) {
		total += item.value;
	}
}
```

반응형 할당의 왼쪽에는 식별자가 올 수도 있고, 구조 분해 할당이 올 수도 있습니다.

```js
// @noErrors
$: ({ larry, moe, curly } = stooges);
```

## 의존성 이해하기 {#Understanding-dependencies}

`$:` 문장의 의존성은 컴파일 시점에 결정됩니다. 문장 안에서 참조되는(할당되지는 않는) 변수가 모두 의존성입니다.

다시 말해, 아래와 같은 문장은 컴파일러가 의존성을 '볼' 수 없으므로 `count`가 바뀌어도 다시 실행되지 *않습니다*.

```js
// @noErrors
let count = 0;
let double = () => count * 2;

$: doubled = double();
```

마찬가지로 의존성이 간접적으로 참조되면 위상 정렬도 실패합니다. 아래 예제에서 `z`는 업데이트가 일어날 때 `y`가 '변경됨(dirty)'으로 간주되지 않기 때문에 절대 갱신되지 않습니다. `$: z = y`를 `$: setY(x)` 아래로 옮기면 해결됩니다.

```svelte
<script>
	let x = 0;
	let y = 0;

	$: z = y;
	$: setY(x);

	function setY(value) {
		y = value;
	}
</script>
```

## 브라우저 전용 코드 {#Browser-only-code}

반응형 문장은 브라우저뿐 아니라 서버 사이드 렌더링 중에도 실행됩니다. 따라서 브라우저에서만 실행해야 하는 코드는 반드시 `if` 블록으로 감싸야 합니다.

```js
// @noErrors
$: if (browser) {
	document.title = title;
}
```
