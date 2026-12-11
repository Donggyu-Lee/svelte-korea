---
title: GET handlers
sourceHash: 3e709bd3d13e
status: draft
---

SvelteKit으로는 페이지만 만드는 것이 아닙니다. HTTP 메서드인 `GET`, `PUT`, `POST`, `PATCH`, `DELETE`에 대응하는 함수를 내보내는 `+server.js` 파일을 추가하면 *API 라우트*도 만들 수 있습니다.

이 앱은 버튼을 클릭하면 `/roll` API 라우트에서 데이터를 가져옵니다. `src/routes/roll/+server.js` 파일을 추가해 이 라우트를 만드세요.

```js
/// file: src/routes/roll/+server.js
export function GET() {
	const number = Math.floor(Math.random() * 6) + 1;

	return new Response(number, {
		headers: {
			'Content-Type': 'application/json'
		}
	});
}
```

이제 버튼이 동작합니다.

요청 핸들러는 반드시 [Response](https://developer.mozilla.org/en-US/docs/Web/API/Response/Response) 객체를 반환해야 합니다. API 라우트에서 JSON을 반환하는 일이 흔하기 때문에, `Response` 객체에는 이런 응답을 간편하게 만들어 주는 정적 메서드가 있습니다.

```js
/// file: src/routes/roll/+server.js
export function GET() {
	const number = Math.floor(Math.random() * 6) + 1;

---	return new Response(number, {
		headers: {
			'Content-Type': 'application/json'
		}
	});---
+++	return Response.json(number);+++
}
```
