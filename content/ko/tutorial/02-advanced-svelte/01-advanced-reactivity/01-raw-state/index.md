---
title: 원시 상태
sourceHash: 155c6c516c07
status: draft
---

이전 연습에서 상태가 [깊은 반응성](deep-state)을 가진다는 것을 배웠습니다. 예를 들어 객체의 속성을 바꾸거나 배열에 값을 push하면 UI가 업데이트됩니다. 이는 읽기와 쓰기를 가로채는 [프록시](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy)를 만드는 방식으로 동작합니다.

하지만 이 동작이 필요하지 않을 때도 있습니다. 개별 속성을 바꾸지 않거나 참조 동일성(referential equality)을 유지해야 한다면 *원시 상태(raw state)*를 대신 사용할 수 있습니다.

이 예제에는 꾸준히 오르는 Svelte 주가를 보여주는 차트가 있습니다. 새 데이터가 들어올 때 차트가 업데이트되게 하려면 `data`를 상태로 만들면 됩니다...

```js
/// file: App.svelte
let data = +++$state(poll())+++;
```

...하지만 몇 밀리초 뒤에 버려질 데이터를 깊은 반응형으로 만들 필요는 없습니다. 대신 `$state.raw`를 사용하세요.

```js
/// file: App.svelte
let data = +++$state.raw(poll())+++;
```

> [!NOTE] 원시 상태를 변경해도 직접적인 효과는 없습니다. 일반적으로 반응형이 아닌 상태를 변경하는 것은 강력히 권장하지 않습니다.
