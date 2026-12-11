---
title: handle
sourceHash: a5f2bb4743a4
status: draft
---

SvelteKit은 프레임워크의 기본 동작을 가로채거나 재정의하는 여러 *hooks*를 제공합니다.

가장 기본적인 hook은 `handle`이며, `src/hooks.server.js`에 위치합니다. `handle`은 `event` 객체와 `resolve` 함수를 받아서 [`Response`](https://developer.mozilla.org/en-US/docs/Web/API/Response)를 반환합니다.

`resolve`가 핵심 역할을 합니다. SvelteKit은 들어오는 요청 URL을 앱의 라우트와 매칭하고, 관련 코드(`+page.server.js`, `+page.svelte` 파일 등)를 가져오고, 라우트에 필요한 데이터를 로드한 뒤 응답을 생성합니다.

기본 `handle` hook은 다음과 같습니다.

```js
/// file: src/hooks.server.js
export async function handle({ event, resolve }) {
	return await resolve(event);
}
```

([API 라우트](get-handlers)가 아닌) 페이지의 경우 `transformPageChunk`로 생성된 HTML을 수정할 수 있습니다.

```js
/// file: src/hooks.server.js
export async function handle({ event, resolve }) {
	return await resolve(event, {
+++		transformPageChunk: ({ html }) => html.replace(
			'<body',
			'<body style="color: hotpink"'
		)+++
	});
}
```

완전히 새로운 라우트를 만들 수도 있습니다.

```js
/// file: src/hooks.server.js
export async function handle({ event, resolve }) {
+++	if (event.url.pathname === '/ping') {
		return new Response('pong');
	}+++

	return await resolve(event, {
		transformPageChunk: ({ html }) => html.replace(
			'<body',
			'<body style="color: hotpink"'
		)
	});
}
```
