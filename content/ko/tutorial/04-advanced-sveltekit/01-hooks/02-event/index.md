---
title: RequestEvent 객체
sourceHash: bc952759b4b2
status: draft
---

`handle`에 전달되는 `event` 객체는 [`RequestEvent`](/docs/kit/@sveltejs-kit#RequestEvent)의 인스턴스이며, `+server.js` 파일의 [API 라우트](get-handlers), `+page.server.js` 파일의 [form action](the-form-element), `+page.server.js`와 `+layout.server.js`의 `load` 함수에 전달되는 객체와 같습니다.

이 객체에는 유용한 속성과 메서드가 많이 들어 있으며, 그중 일부는 이미 앞에서 살펴보았습니다.

- `cookies` — [쿠키 API](cookies)
- `fetch` — 추가 기능이 더해진 표준 [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- `getClientAddress()` — 클라이언트의 IP 주소를 가져오는 함수
- `isDataRequest` — 클라이언트 사이드 내비게이션 중 브라우저가 페이지의 데이터를 요청하면 `true`, 페이지/라우트를 직접 요청하면 `false`
- `locals` — 임의의 데이터를 담아 두는 공간
- `params` — 라우트 매개변수
- `request` — [Request](https://developer.mozilla.org/en-US/docs/Web/API/Request) 객체
- `route` — 일치한 라우트를 나타내는 `id` 속성을 가진 객체
- `setHeaders(...)` — 응답에 [HTTP 헤더를 설정](headers)하는 함수
- `url` — 현재 요청을 나타내는 [URL](https://developer.mozilla.org/en-US/docs/Web/API/URL) 객체

`handle`에서 `event.locals`에 데이터를 추가해 두면 이후의 `load` 함수에서 읽을 수 있어 유용합니다.

```js
/// file: src/hooks.server.js
export async function handle({ event, resolve }) {
	+++event.locals.answer = 42;+++
	return await resolve(event);
}
```

```js
/// file: src/routes/+page.server.js
export function load(+++event+++) {
	return {
		message: `the answer is ${+++event.locals.answer+++}`
	};
}
```
