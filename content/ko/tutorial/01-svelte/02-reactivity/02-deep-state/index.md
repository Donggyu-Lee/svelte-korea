---
title: 깊은 상태
sourceHash: e8330c331238
status: draft
---

이전 연습에서 봤듯이 상태는 *재할당*에 반응합니다. 그런데 *변경(mutation)*에도 반응합니다. 이를 *깊은 반응성(deep reactivity)*이라고 합니다.

`numbers`를 반응형 배열로 만드세요.

```js
/// file: App.svelte
let numbers = +++$state([1, 2, 3, 4])+++;
```

이제 배열을 변경하면...

```js
/// file: App.svelte
function addNumber() {
	+++numbers[numbers.length] = numbers.length + 1;+++
}
```

...컴포넌트가 업데이트됩니다. 더 좋은 방법으로, 배열에 `push`를 사용할 수도 있습니다.

```js
/// file: App.svelte
function addNumber() {
	+++numbers.push(numbers.length + 1);+++
}
```

> [!NOTE] 깊은 반응성은 [프록시](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy)로 구현되며, 프록시를 변경해도 원본 객체에는 영향이 없습니다.
