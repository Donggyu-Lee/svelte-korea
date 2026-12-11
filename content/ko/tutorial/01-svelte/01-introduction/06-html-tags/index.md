---
title: HTML 태그
tags: template-html
sourceHash: ef9805976ed8
status: draft
---

일반적으로 문자열은 일반 텍스트로 삽입되므로 `<`, `>` 같은 문자는 특별한 의미를 갖지 않습니다.

하지만 때로는 HTML을 컴포넌트에 직접 렌더링해야 할 때가 있습니다. 예를 들어 지금 읽고 있는 이 글도 마크다운 파일로 작성되어 있고, 이 페이지에는 HTML 덩어리로 변환되어 포함됩니다.

Svelte에서는 특별한 `{@html ...}` 태그로 이를 처리합니다.

```svelte
/// file: App.svelte
<p>{+++@html+++ string}</p>
```

> [!NOTE] 중요: Svelte는 `{@html ...}` 안의 표현식을 DOM에 삽입하기 전에 어떠한 새니타이징(sanitization)도 수행하지 않습니다. 직접 작성한 글처럼 신뢰할 수 있는 콘텐츠라면 문제가 되지 않습니다. 하지만 게시글에 달린 댓글처럼 신뢰할 수 없는 사용자 콘텐츠라면 반드시 직접 이스케이프해야 합니다. 그렇지 않으면 사용자가 <a href="https://owasp.org/www-community/attacks/xss/" target="_blank">크로스 사이트 스크립팅</a>(XSS) 공격에 노출될 수 있습니다.
