---
title: @debug 태그
sourceHash: 5b12ef73c600
status: draft
---

앱을 통해 흐르는 데이터를 확인해야 할 때가 있습니다.

한 가지 방법은 마크업 안에서 `console.log(...)`를 사용하는 것입니다. 하지만 실행을 일시 중지하고 싶다면, 확인하려는 값을 쉼표로 구분해 나열한 `{@debug ...}` 태그를 사용할 수 있습니다.

```svelte
/// file: App.svelte
+++{@debug user}+++

<h1>Hello {user.firstname}!</h1>
```

이제 개발자 도구를 열고 `<input>` 요소를 조작하면 `user`의 값이 바뀔 때마다 디버거가 실행됩니다. (이 튜토리얼에서는 iframe 보안 제한 때문에 콜 스택과 지역 변수가 숨겨져 있습니다.)
