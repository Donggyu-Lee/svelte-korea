---
title: Getter와 setter
sourceHash: edee0e660562
status: draft
---

클래스는 데이터를 검증해야 할 때 특히 유용합니다. 이 `Box` 클래스에서는 슬라이더가 허용하는 최댓값을 넘어서 계속 키울 수 없어야 하지만, 지금은 바로 그런 일이 벌어집니다.

`width`와 `height`를 *getter*와 *setter*(*접근자(accessor)*라고도 합니다)로 바꾸면 이 문제를 해결할 수 있습니다. 먼저 두 값을 [private 속성](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties)으로 바꿉니다.

```js
/// file: App.svelte
class Box {
	+++#width+++ = $state(0);
	+++#height+++ = $state(0);
	area = $derived(this.+++#width+++ * this.+++#height+++);

	constructor(width, height) {
		this.+++#width+++ = width;
		this.+++#height+++ = height;
	}

	// ...
}
```

그다음 getter와 setter를 만듭니다.

```js
/// file: App.svelte
class Box {
	// ...

+++	get width() {
		return this.#width;
	}

	get height() {
		return this.#height;
	}

	set width(value) {
		this.#width = value;
	}

	set height(value) {
		this.#height = value;
	}+++

	embiggen(amount) {
		this.width += amount;
		this.height += amount;
	}
}
```

마지막으로 setter에 검증 로직을 추가합니다.

```js
/// file: App.svelte
set width(value) {
	this.#width = +++Math.max(0, Math.min(MAX_SIZE, value));+++
}

set height(value) {
	this.#height = +++Math.max(0, Math.min(MAX_SIZE, value));+++
}
```

이제 range 입력의 `bind:value`를 사용하든 `embiggen` 메서드를 사용하든, 버튼을 아무리 세게 눌러도 박스 크기가 안전한 한계를 넘어 커지지 않습니다.
