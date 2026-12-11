---
title: Contenteditable 바인딩
sourceHash: 20bb337970a2
status: draft
---

`contenteditable` 어트리뷰트가 있는 요소는 `textContent`와 `innerHTML` 바인딩을 지원합니다.

```svelte
/// file: App.svelte
<div +++bind:innerHTML={html}+++ contenteditable></div>
```
