---
title: 컴파일러 경고
sourceHash: 9f6267a77e92
status: draft
---

Svelte는 접근성이 떨어지는 마크업을 작성하는 등 잠재적인 실수를 발견하면 컴파일 시점에 경고합니다.

일부 경고는 구체적인 사용 사례에서는 잘못된 경고일 수 있습니다. 이런 오탐(false positive)은 경고를 일으키는 줄 위에 `<!-- svelte-ignore <code> -->` 주석을 넣어 끌 수 있습니다. 예시:

```svelte
<!-- svelte-ignore a11y_autofocus -->
<input autofocus />
```

하나의 주석에 여러 규칙을 쉼표로 구분해 나열할 수 있고, 괄호 안에 설명을 덧붙일 수도 있습니다.

```svelte
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (because of reasons) -->
<div onclick>...</div>
```

@include .generated/compile-warnings.md
