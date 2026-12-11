---
title: Select 바인딩
sourceHash: b52c306e897c
status: draft
---

`<select>` 요소에도 `bind:value`를 사용할 수 있습니다.

```svelte
/// file: App.svelte
<select
    +++bind:+++value={selected}
    onchange={() => answer = ''}
>
```

`<option>`의 값이 문자열이 아니라 객체라는 점에 주목하세요. Svelte는 개의치 않습니다.

> [!NOTE] `selected`의 초기값을 설정하지 않았으므로, 바인딩이 기본값(목록의 첫 번째 항목)을 자동으로 설정합니다. 하지만 주의하세요. 바인딩이 초기화되기 전까지 `selected`는 undefined 상태이므로, 템플릿에서 `selected.id` 같은 값을 무작정 참조할 수 없습니다.
