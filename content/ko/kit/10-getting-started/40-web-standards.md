---
title: 웹 표준
sourceHash: fe10822f3b19
status: draft
---

이 문서 전반에서 SvelteKit이 기반으로 삼는 표준 [Web API](https://developer.mozilla.org/en-US/docs/Web/API)에 대한 언급을 볼 수 있습니다. SvelteKit은 바퀴를 다시 발명하는 대신 *플랫폼을 사용*합니다. 따라서 이미 가지고 있는 웹 개발 지식을 SvelteKit에서 그대로 활용할 수 있습니다. 반대로 SvelteKit을 배우는 데 들인 시간은 다른 곳에서도 더 나은 웹 개발자가 되는 데 도움이 됩니다.

이 API는 모든 최신 브라우저와 Cloudflare Workers, Deno, Vercel Functions 같은 여러 비브라우저 환경에서 사용할 수 있습니다. 특히 다음 API에 익숙해질 것입니다.

## Fetch API {#Fetch-APIs}

SvelteKit은 네트워크에서 데이터를 가져올 때 [`fetch`](https://developer.mozilla.org/en-US/docs/Web/API/fetch)를 사용합니다. `fetch`는 브라우저뿐 아니라 [hooks](hooks)와 [서버 라우트](routing#server)에서도 사용할 수 있습니다.

> [!NOTE] [`load`](load) 함수, [서버 hooks](hooks), [API 라우트](routing#server), [remote functions](remote-functions)에서는 특별한 버전의 `fetch`를 사용할 수 있습니다. 이 `fetch`는 서버 사이드 렌더링 중에 HTTP 호출 없이 endpoint를 직접 호출하면서도 자격 증명(credentials)을 유지합니다. (`load` 밖의 서버 사이드 코드에서 자격 증명이 포함된 fetch를 하려면 `cookie` 헤더나 `authorization` 헤더, 또는 둘 다를 명시적으로 전달해야 합니다.) 또한 상대 경로 요청도 보낼 수 있습니다. 서버 사이드의 일반 `fetch`는 보통 완전한 URL이 필요합니다.

`fetch` 외에도 [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)에는 다음 인터페이스가 포함됩니다.

### Request {#Request}

[`Request`](https://developer.mozilla.org/en-US/docs/Web/API/Request) 인스턴스는 [hooks](hooks)와 [서버 라우트](routing#server)에서 `event.request`로 접근할 수 있습니다. endpoint로 전송된 데이터를 가져오는 `request.json()`, `request.formData()` 같은 유용한 메서드가 들어 있습니다.

### Response {#Response}

[`Response`](https://developer.mozilla.org/en-US/docs/Web/API/Response) 인스턴스는 `await fetch(...)`와 `+server.js` 파일의 핸들러에서 반환됩니다. 근본적으로 SvelteKit 앱은 `Request`를 `Response`로 바꾸는 기계입니다.

### Headers {#Headers}

[`Headers`](https://developer.mozilla.org/en-US/docs/Web/API/Headers) 인터페이스로 들어오는 `request.headers`를 읽고 나가는 `response.headers`를 설정할 수 있습니다. 예를 들어 아래와 같이 `request.headers`를 가져오고, [`Response.json`](https://developer.mozilla.org/en-US/docs/Web/API/Response/json_static)을 사용해 수정한 `response.headers`를 보낼 수 있습니다.

```js
// @errors: 2461
/// file: src/routes/what-is-my-user-agent/+server.js
/** @type {import('./$types').RequestHandler} */
export function GET({ request }) {
	// log all headers
	console.log(...request.headers);

	// create a JSON Response using a header we received
	return Response.json({
		// retrieve a specific header
		userAgent: request.headers.get('user-agent')
	}, {
		// set a header on the response
		headers: { 'x-custom-header': 'potato' }
	});
}
```

## FormData {#FormData}

HTML 기본 폼 제출을 다룰 때는 [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 객체를 사용하게 됩니다.

```js
// @errors: 2461
/// file: src/routes/hello/+server.js
/** @type {import('./$types').RequestHandler} */
export async function POST(event) {
	const body = await event.request.formData();

	// log all fields
	console.log([...body]);

	return Response.json({
		// get a specific field's value
		name: body.get('name') ?? 'world'
	});
}
```

## Stream API {#Stream-APIs}

대부분의 경우 endpoint는 위의 `userAgent` 예제처럼 완전한 데이터를 반환합니다. 하지만 메모리에 한 번에 담기에는 너무 큰 응답을 반환하거나 응답을 조각(chunk)으로 나눠 전달해야 할 때가 있습니다. 이를 위해 플랫폼은 [스트림](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)인 [ReadableStream](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream), [WritableStream](https://developer.mozilla.org/en-US/docs/Web/API/WritableStream), [TransformStream](https://developer.mozilla.org/en-US/docs/Web/API/TransformStream)을 제공합니다.

## URL API {#URL-APIs}

URL은 [`URL`](https://developer.mozilla.org/en-US/docs/Web/API/URL) 인터페이스로 표현됩니다. 이 인터페이스에는 `origin`, `pathname`(브라우저에서는 `hash`도) 같은 유용한 속성이 있습니다. 이 인터페이스는 여러 곳에서 나타납니다. [hooks](hooks)와 [서버 라우트](routing#server)의 `event.url`, [페이지](routing#page)의 [`page.url`]($app-state), [`beforeNavigate`와 `afterNavigate`]($app-navigation)의 `from`과 `to` 등이 그 예입니다.

### URLSearchParams {#URLSearchParams}

URL이 있는 곳이면 어디서든 `url.searchParams`로 쿼리 매개변수에 접근할 수 있습니다. `url.searchParams`는 [`URLSearchParams`](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams)의 인스턴스입니다.

```js
// @filename: ambient.d.ts
declare global {
	const url: URL;
}

export {};

// @filename: index.js
// ---cut---
const foo = url.searchParams.get('foo');
```

## Web Crypto {#Web-Crypto}

[Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)는 `crypto` 전역 객체로 사용할 수 있습니다. 내부적으로는 [Content Security Policy](@sveltejs-kit-vite#csp) 헤더에 사용되지만, UUID 생성 같은 용도로도 쓸 수 있습니다.

```js
const uuid = crypto.randomUUID();
```
