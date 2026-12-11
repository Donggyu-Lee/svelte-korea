---
title: "<form> 요소"
sourceHash: 9caa10cfa467
status: draft
---

[데이터 로드](page-data) 장에서는 서버에서 브라우저로 데이터를 가져오는 방법을 살펴봤습니다. 반대로 브라우저에서 서버로 데이터를 보내야 할 때도 있습니다. 이때 웹 플랫폼에서 데이터를 제출하는 방식인 `<form>`을 사용합니다.

할 일(todo) 앱을 만들어 보겠습니다. `src/lib/server/database.js`에는 인메모리 데이터베이스가 이미 준비되어 있고, `src/routes/+page.server.js`의 `load` 함수는 [`cookies`](/docs/kit/load#Cookies) API를 사용해 사용자별 할 일 목록을 제공합니다. 이제 새 할 일을 만들 `<form>`을 추가해야 합니다.

```svelte
/// file: src/routes/+page.svelte
<h1>todos</h1>

+++<form method="POST">
	<label>
		add a todo:
		<input
			name="description"
			autocomplete="off"
		/>
	</label>
</form>+++

<ul class="todos">
```

`<input>`에 내용을 입력하고 Enter를 누르면 브라우저는 (`method="POST"` 어트리뷰트에 따라) 현재 페이지로 POST 요청을 보냅니다. 하지만 POST 요청을 처리할 서버 사이드 *액션(action)*을 아직 만들지 않았으므로 에러가 발생합니다. 지금 만들어 보겠습니다.

```js
/// file: src/routes/+page.server.js
import * as db from '#lib/server/database.js';

export function load({ cookies }) {
	// ...
}

+++export const actions = {
	default: async ({ cookies, request }) => {
		const data = await request.formData();
		db.createTodo(cookies.get('userid'), data.get('description'));
	}
};+++
```

`request`는 표준 [Request](https://developer.mozilla.org/en-US/docs/Web/API/Request) 객체이며, `await request.formData()`는 [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 인스턴스를 반환합니다.

Enter를 누르면 데이터베이스가 업데이트되고, 페이지가 새 데이터로 다시 로드됩니다.

`fetch` 코드 같은 것을 작성하지 않아도 데이터가 자동으로 업데이트된다는 점에 주목하세요. 또한 `<form>` 요소를 사용하기 때문에 JavaScript가 비활성화되었거나 사용할 수 없는 환경에서도 이 앱은 동작합니다.
