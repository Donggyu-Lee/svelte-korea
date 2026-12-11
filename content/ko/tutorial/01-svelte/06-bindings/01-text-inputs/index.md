---
title: 텍스트 input
tags: template-bind
sourceHash: 7c2c31c9867a
status: draft
---

일반적으로 Svelte의 데이터 흐름은 *위에서 아래로* 흐릅니다. 부모 컴포넌트는 자식 컴포넌트에 props를 설정할 수 있고, 컴포넌트는 엘리먼트에 어트리뷰트를 설정할 수 있지만, 그 반대는 되지 않습니다.

하지만 이 규칙을 깨는 편이 유용할 때도 있습니다. 이 컴포넌트의 `<input>` 엘리먼트를 예로 들어 보겠습니다. `oninput` 이벤트 핸들러를 추가해서 `name`의 값을 `event.target.value`로 설정할 *수도* 있지만, 다소… 반복되는 코드가 많습니다. 앞으로 보겠지만 다른 폼 엘리먼트에서는 상황이 더 나빠집니다.

대신 `bind:value` 지시어를 사용할 수 있습니다.

```svelte
/// file: App.svelte
<input +++bind:+++value={name}>
```

이제 `name`이 바뀌면 `<input>`이 갱신될 뿐만 아니라, `<input>`이 바뀌어도 `name`이 갱신됩니다.
