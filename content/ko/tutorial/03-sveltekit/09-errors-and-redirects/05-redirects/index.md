---
title: 리다이렉트
sourceHash: 37383c409ba2
status: draft
---

`redirect` 메커니즘을 사용하면 한 페이지에서 다른 페이지로 리다이렉트할 수 있습니다.

`src/routes/a/+page.server.js`에 새 `load` 함수를 만드세요.

```js
/// file: src/routes/a/+page.server.js
import { redirect } from '@sveltejs/kit';

export function load() {
	redirect(307, '/b');
}
```

이제 `/a`로 이동하면 곧바로 `/b`로 넘어갑니다.

`redirect(...)`는 `load` 함수, form action, API 라우트, 그리고 이후 장에서 다룰 `handle` hook 안에서 호출할 수 있습니다.

가장 자주 쓰는 상태 코드는 다음과 같습니다.

- `303` — form action에서 제출이 성공한 뒤에 사용합니다
- `307` — 임시 리다이렉트에 사용합니다
- `308` — 영구 리다이렉트에 사용합니다

> [!NOTE] `redirect(...)`는 `error(...)`처럼 예외를 던집니다(throw). 따라서 리다이렉트 *이후*의 코드는 실행되지 않습니다.
