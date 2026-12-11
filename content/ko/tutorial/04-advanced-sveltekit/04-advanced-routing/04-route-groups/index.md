---
title: 라우트 그룹
sourceHash: 76229119928b
status: draft
---

[라우팅 소개](/tutorial/kit/layouts)에서 살펴봤듯이, 레이아웃은 서로 다른 라우트 사이에서 UI와 데이터 로딩 로직을 공유하는 방법입니다.

라우트에는 영향을 주지 않고 레이아웃만 사용하고 싶을 때가 있습니다. 예를 들어 `/app`과 `/account` 라우트는 인증이 필요하지만, `/about` 페이지는 누구에게나 열려 있어야 할 수 있습니다. 이럴 때는 괄호로 감싼 디렉터리인 *라우트 그룹*을 사용합니다.

`account`를 `(authed)/account`로, `app`을 `(authed)/app`으로 이름을 바꿔 `(authed)` 그룹을 만드세요.

이제 `src/routes/(authed)/+layout.server.js`를 만들어 이 라우트들에 대한 접근을 제어할 수 있습니다.

```js
/// file: src/routes/(authed)/+layout.server.js
import { redirect } from '@sveltejs/kit';

export function load({ cookies, url }) {
	if (!cookies.get('logged_in')) {
		redirect(303, `/login?redirectTo=${url.pathname}`);
	}
}
```

이 페이지들에 접속하면 `/login` 라우트로 리디렉션됩니다. `/login` 라우트의 `src/routes/login/+page.server.js`에는 `logged_in` 쿠키를 설정하는 form action이 있습니다.

`src/routes/(authed)/+layout.svelte` 파일을 추가해 이 두 라우트에 UI를 더할 수도 있습니다.

```svelte
/// file: src/routes/(authed)/+layout.svelte
<script>
	let { children } = $props();
</script>

{@render children()}

<form method="POST" action="/logout">
	<button>log out</button>
</form>
```
