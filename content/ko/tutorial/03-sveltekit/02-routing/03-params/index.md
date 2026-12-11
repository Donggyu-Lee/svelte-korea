---
title: 라우트 매개변수
path: "/blog"
sourceHash: 2be9a55bf375
status: draft
---

동적 매개변수가 있는 라우트를 만들려면 유효한 변수 이름을 대괄호로 감싸세요. 예를 들어 `src/routes/blog/[slug]/+page.svelte` 같은 파일은 `/blog/one`, `/blog/two`, `/blog/three` 등과 일치하는 라우트를 만듭니다.

이제 해당 파일을 만들어 보겠습니다.

```svelte
/// file: src/routes/blog/[slug]/+page.svelte
<h1>blog post</h1>
```

이제 `/blog` 페이지에서 개별 블로그 게시물로 이동할 수 있습니다. 다음 장에서는 게시물의 내용을 불러오는 방법을 살펴봅니다.

> [!NOTE] 하나의 URL 세그먼트 *안에* 여러 라우트 매개변수를 둘 수도 있습니다. 단, 매개변수 사이를 고정 문자가 하나 이상 구분해야 합니다. `foo/[bar]x[baz]`는 `[bar]`와 `[baz]`가 동적 매개변수인 유효한 라우트입니다.
