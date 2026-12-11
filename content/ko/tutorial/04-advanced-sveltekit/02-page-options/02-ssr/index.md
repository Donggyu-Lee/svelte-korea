---
title: ssr
sourceHash: 4df2f7fd4818
status: draft
---

서버 사이드 렌더링(SSR)은 서버에서 HTML을 생성하는 과정이며, SvelteKit의 기본 동작입니다. SSR은 성능과 [복원력](https://kryogenix.org/code/browser/everyonehasjs.html)에 중요하고, 검색 엔진 최적화(SEO)에도 큰 도움이 됩니다. 일부 검색 엔진은 브라우저에서 JavaScript로 렌더링한 콘텐츠도 색인할 수 있지만, 그런 경우는 드물고 신뢰하기도 어렵습니다.

다만 일부 컴포넌트는 서버에서 렌더링할 *수 없습니다*. 예를 들어 `window` 같은 브라우저 전역 객체에 즉시 접근할 수 있다고 가정하는 경우입니다. 가능하다면 이런 컴포넌트를 서버에서도 렌더링할 *수 있도록* 고치는 것이 좋습니다. 그럴 수 없다면 SSR을 비활성화할 수 있습니다.

```js
/// file: src/routes/+page.server.js
export const ssr = false;
```

> [!NOTE] 루트 `+layout.server.js`에서 `ssr`을 `false`로 설정하면 사실상 앱 전체가 싱글 페이지 앱(SPA)이 됩니다.
