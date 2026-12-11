---
title: 부모 데이터 사용하기
sourceHash: 156d469ea3b4
status: draft
---

[레이아웃 데이터](/tutorial/kit/layout-data) 소개에서 살펴봤듯이, `+page.svelte`와 `+layout.svelte` 컴포넌트는 부모 `load` 함수가 반환한 모든 데이터에 접근할 수 있습니다.

때로는 `load` 함수 자체가 부모의 데이터에 접근해야 할 때가 있습니다. 이럴 때는 `await parent()`를 사용합니다.

동작 방식을 보기 위해, 서로 다른 `load` 함수에서 나온 두 숫자를 더해 보겠습니다. 먼저 `src/routes/+layout.server.js`에서 데이터를 반환합니다.

```js
/// file: src/routes/+layout.server.js
export function load() {
	return { +++a: 1+++ };
}
```

그런 다음 `src/routes/sum/+layout.js`에서 그 데이터를 가져옵니다.

```js
/// file: src/routes/sum/+layout.js
export async function load(+++{ parent }+++) {
	+++const { a } = await parent();+++
	return { +++b: a + 1+++ };
}
```

> [!NOTE] [universal](/tutorial/kit/universal-load-functions) `load` 함수는 부모 *server* `load` 함수의 데이터를 가져올 수 있습니다. 그 반대는 성립하지 않습니다. server load 함수는 다른 server load 함수의 부모 데이터만 가져올 수 있습니다.

마지막으로 `src/routes/sum/+page.js`에서 두 `load` 함수의 부모 데이터를 모두 가져옵니다.

```js
/// file: src/routes/sum/+page.js
export async function load(+++{ parent }+++) {
	+++const { a, b } = await parent();+++
	return { +++c: a + b+++ };
}
```

> [!NOTE] `await parent()`를 사용할 때는 워터폴이 생기지 않도록 주의하세요. 부모 데이터에 의존하지 않는 다른 데이터를 `fetch`할 수 있다면 그것을 먼저 가져오세요.
