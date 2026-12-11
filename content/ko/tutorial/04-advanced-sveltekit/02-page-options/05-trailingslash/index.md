---
title: trailingSlash
sourceHash: 7467f601b47f
status: draft
---

`/foo`와 `/foo/` 같은 두 URL은 똑같아 보이지만 실제로는 서로 다릅니다. `./bar` 같은 상대 URL은 앞의 경우 `/bar`로, 뒤의 경우 `/foo/bar`로 해석됩니다. 또한 검색 엔진은 두 URL을 별개의 항목으로 취급하므로 SEO에 좋지 않습니다.

요컨대 끝 슬래시(trailing slash)를 느슨하게 다루는 것은 좋지 않습니다. SvelteKit은 기본적으로 끝 슬래시를 제거하므로, `/foo/`에 대한 요청은 `/foo`로 리디렉션됩니다.

반대로 끝 슬래시가 항상 붙도록 하고 싶다면 `trailingSlash` 옵션을 알맞게 지정하세요.

```js
/// file: src/routes/always/+page.server.js
export const trailingSlash = 'always';
```

두 경우를 모두 허용하려면(권장하지 않습니다!) `'ignore'`를 사용하세요.

```js
/// file: src/routes/ignore/+page.server.js
export const trailingSlash = 'ignore';
```

기본값은 `'never'`입니다.

끝 슬래시 적용 여부는 사전 렌더링에도 영향을 줍니다. `/always/` 같은 URL은 디스크에 `always/index.html`로 저장되고, `/never` 같은 URL은 `never.html`로 저장됩니다.
