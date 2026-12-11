---
title: 유효성 검사
sourceHash: b23952873fd9
status: draft
---

사용자는 장난꾸러기라서 기회만 주어지면 온갖 엉뚱한 데이터를 제출합니다. 이런 혼란을 막으려면 폼 데이터의 유효성을 검사하는 것이 중요합니다.

첫 번째 방어선은 브라우저의 [내장 폼 유효성 검사](https://developer.mozilla.org/en-US/docs/Learn/Forms/Form_validation#using_built-in_form_validation)입니다. 예를 들어 `<input>`을 필수 항목으로 지정하는 일이 간단해집니다.

```svelte
/// file: src/routes/+page.svelte
<form method="POST" action="?/create">
	<label>
		add a todo
		<input
			name="description"
			autocomplete="off"
			+++required+++
		/>
	</label>
</form>
```

`<input>`이 비어 있는 상태에서 Enter 키를 눌러 보세요.

이런 유효성 검사는 유용하지만 충분하지는 않습니다. 고유성(uniqueness) 같은 일부 검증 규칙은 `<input>` 어트리뷰트로 표현할 수 없습니다. 게다가 사용자가 실력 좋은 해커라면 브라우저 개발자 도구로 어트리뷰트를 간단히 지워 버릴 수도 있습니다. 이런 속임수를 막으려면 항상 서버 사이드 유효성 검사를 사용해야 합니다.

`src/lib/server/database.js`에서 description이 존재하고 고유한지 검사하세요.

```js
/// file: src/lib/server/database.js
export function createTodo(userid, description) {
+++	if (description === '') {
		throw new Error('todo must have a description');
	}+++

	const todos = db.get(userid);

+++	if (todos.find((todo) => todo.description === description)) {
		throw new Error('todos must be unique');
	}+++

	todos.push({
		id: crypto.randomUUID(),
		description,
		done: false
	});
}
```

중복된 todo를 제출해 보세요. 이런! SvelteKit이 보기 불편한 에러 페이지로 이동시킵니다. 서버에는 'todos must be unique' 에러가 표시되지만, SvelteKit은 알 수 없는 에러 메시지에 민감한 데이터가 들어 있는 경우가 많기 때문에 사용자에게는 숨깁니다.

같은 페이지에 머물면서 무엇이 잘못됐는지 알려 주어 사용자가 직접 고칠 수 있게 하는 편이 훨씬 낫습니다. 이를 위해 `fail` 함수를 사용하면 적절한 HTTP 상태 코드와 함께 action에서 데이터를 반환할 수 있습니다.

```js
/// file: src/routes/+page.server.js
+++import { fail } from '@sveltejs/kit';+++
import * as db from '#lib/server/database.js';

export function load({ cookies }) {...}

export const actions = {
	create: async ({ cookies, request }) => {
		const data = await request.formData();

+++		try {+++
			db.createTodo(cookies.get('userid'), data.get('description'));
+++		} catch (error) {
			return fail(422, {
				description: data.get('description'),
				error: error.message
			});
		}+++
	}
```

`src/routes/+page.svelte`에서는 `form` prop으로 반환값에 접근할 수 있습니다. 이 prop은 폼을 제출한 뒤에만 채워집니다.

```svelte
/// file: src/routes/+page.svelte
<script>
	let { data, +++form+++ } = $props();
</script>

<div class="centered">
	<h1>todos</h1>

	+++{#if form?.error}
		<p class="error">{form.error}</p>
	{/if}+++

	<form method="POST" action="?/create">
		<label>
			add a todo:
			<input
				name="description"
				+++value={form?.description ?? ''}+++
				autocomplete="off"
				required
			/>
		</label>
	</form>
```

> [!NOTE] 데이터를 저장했을 때 '성공!' 메시지를 보여 주는 경우처럼, `fail`로 감싸지 *않고* action에서 데이터를 반환할 수도 있습니다. 이렇게 반환한 데이터도 `form` prop으로 사용할 수 있습니다.
