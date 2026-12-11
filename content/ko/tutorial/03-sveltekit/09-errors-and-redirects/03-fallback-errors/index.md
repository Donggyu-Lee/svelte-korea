---
title: 폴백 에러
sourceHash: b8c593db3eb8
status: draft
---

*정말로* 심각한 문제가 생기면(루트 레이아웃 데이터를 불러오는 중이나 에러 페이지를 렌더링하는 중에 에러가 발생하는 경우) SvelteKit은 정적 에러 페이지로 폴백합니다.

`src/routes/+layout.server.js` 파일을 새로 추가해서 이를 확인해 보세요.

```js
/// file: src/routes/+layout.server.js
export function load() {
	throw new Error('yikes');
}
```

폴백 에러 페이지는 직접 꾸밀 수 있습니다. `src/error.html` 파일을 만드세요.

```html
/// file: src/error.html
<h1>Game over</h1>
<p>Code %sveltekit.status%</p>
<p>%sveltekit.error.message%</p>
```

이 파일에는 다음 값을 넣을 수 있습니다.

- `%sveltekit.status%` — HTTP 상태 코드
- `%sveltekit.error.message%` — 에러 메시지
