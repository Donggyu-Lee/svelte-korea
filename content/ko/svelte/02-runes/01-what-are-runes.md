---
title: 룬이란?
sourceHash: 95ab07efbf06
status: draft
---

> [!NOTE] **룬(rune)** /ruːn/ *명사*
>
> 신비롭거나 마법적인 상징으로 사용되는 문자 또는 표식.

룬은 `.svelte` 파일과 `.svelte.js`/`.svelte.ts` 파일에서 Svelte 컴파일러를 제어하기 위해 사용하는 기호입니다. Svelte를 하나의 언어로 본다면, 룬은 문법의 일부이며 *키워드*에 해당합니다.

룬은 `$` 접두사가 붙고 함수처럼 생겼습니다.

```js
let message = $state('hello');
```

하지만 일반적인 JavaScript 함수와는 중요한 차이가 있습니다.

- import할 필요가 없습니다. 룬은 언어의 일부입니다.
- 값이 아닙니다. 변수에 할당하거나 함수의 인수로 전달할 수 없습니다.
- JavaScript 키워드처럼 특정 위치에서만 유효합니다. 잘못된 위치에 쓰면 컴파일러가 알려줍니다.

> [!LEGACY]
> 룬은 Svelte 5 이전에는 존재하지 않았습니다.
