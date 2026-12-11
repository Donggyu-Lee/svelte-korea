---
title: 헤더 설정하기
sourceHash: 4482ba4034da
status: draft
---

`load` 함수 안에서는(나중에 배울 [form actions](the-form-element), [hooks](handle), [API 라우트](get-handlers)에서도 마찬가지입니다) `setHeaders` 함수를 사용할 수 있습니다. 이름에서 짐작할 수 있듯이, 이 함수로 응답에 헤더를 설정합니다.

가장 흔하게는 [`Cache-Control`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control) 응답 헤더로 캐싱 동작을 조정할 때 쓰지만, 이 튜토리얼에서는 그다지 권장되지 않는 대신 효과가 더 극적인 일을 해보겠습니다.

```js
/// file: src/routes/+page.server.js
export function load(+++{ setHeaders }+++) {
+++	setHeaders({
		'Content-Type': 'text/plain'
	});+++
}
```

(효과를 확인하려면 iframe을 새로고침해야 할 수도 있습니다.)
