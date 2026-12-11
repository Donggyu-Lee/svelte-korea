---
title: 동적 어트리뷰트
sourceHash: 043a6a13270c
status: draft
---

텍스트를 제어할 때처럼 중괄호로 엘리먼트의 어트리뷰트도 제어할 수 있습니다.

이미지에 `src`가 빠져 있습니다. 하나 추가해 봅시다.

```svelte
/// file: App.svelte
<img +++src={src}+++ />
```

훨씬 낫네요. 하지만 에디터에서 `<img>`에 마우스를 올리면 Svelte가 경고를 보여 줍니다.

```
`<img>` element should have an alt attribute
```

웹 앱을 만들 때는 시력이나 운동 능력에 장애가 있는 사람, 고성능 하드웨어나 좋은 인터넷 환경을 갖추지 못한 사람까지 가능한 한 폭넓은 사용자가 *접근할 수 있도록(accessible)* 만드는 것이 중요합니다. 접근성(accessibility, 줄여서 a11y)을 제대로 갖추기는 늘 쉽지 않지만, 접근성을 해치는 마크업을 작성하면 Svelte가 경고로 알려 줍니다.

이 경우에는 `alt` 어트리뷰트가 빠져 있습니다. `alt`는 스크린 리더를 사용하는 사람이나, 인터넷 연결이 느리거나 불안정해서 이미지를 내려받지 못하는 사람에게 이미지를 설명해 줍니다. 하나 추가해 봅시다.

```svelte
/// file: App.svelte
<img src={src} +++alt="A man dances."+++ />
```

어트리뷰트 *안에서도* 중괄호를 쓸 수 있습니다. `"{name} dances."`로 바꿔 보세요. `<script>` 블록에 `name` 변수를 선언하는 것을 잊지 마세요.

## 단축 어트리뷰트 {#Shorthand-attributes}

`src={src}`처럼 어트리뷰트의 이름과 값이 같은 경우는 드물지 않습니다. Svelte는 이런 경우를 위해 편리한 단축 문법을 제공합니다.

```svelte
/// file: App.svelte
<img +++{src}+++ alt="{name} dances." />
```
