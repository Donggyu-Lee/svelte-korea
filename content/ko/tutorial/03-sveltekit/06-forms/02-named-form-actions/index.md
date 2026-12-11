---
title: 이름 있는 form action
sourceHash: 276712ebcfba
status: draft
---

action이 하나뿐인 페이지는 실제로는 꽤 드뭅니다. 대부분은 한 페이지에 여러 action이 필요합니다. 이 앱에서도 할 일을 만드는 것만으로는 부족합니다. 완료한 할 일은 삭제할 수 있어야 합니다.

먼저 `default` action을 이름 있는 `create` action과 `delete` action으로 바꿉니다.

```js
/// file: src/routes/+page.server.js
export const actions = {
	+++create+++: async ({ cookies, request }) => {
		const data = await request.formData();
		db.createTodo(cookies.get('userid'), data.get('description'));
	}+++,+++

+++	delete: async ({ cookies, request }) => {
		const data = await request.formData();
		db.deleteTodo(cookies.get('userid'), data.get('id'));
	}+++
};
```

> [!NOTE] 기본 action은 이름 있는 action과 함께 쓸 수 없습니다.

`<form>` 요소에는 선택적으로 `action` 어트리뷰트를 쓸 수 있으며, `<a>` 요소의 `href` 어트리뷰트와 비슷합니다. 기존 폼이 새 `create` action을 가리키도록 수정하세요.

```svelte
/// file: src/routes/+page.svelte
<form method="POST" +++action="?/create"+++>
	<label>
		add a todo:
		<input
			name="description"
			autocomplete="off"
		/>
	</label>
</form>
```

> [!NOTE] `action` 어트리뷰트에는 어떤 URL이든 쓸 수 있습니다. action이 다른 페이지에 정의되어 있다면 `/todos?/create` 같은 값을 쓰면 됩니다. 여기서는 action이 *이* 페이지에 있으므로 경로명을 생략할 수 있고, 그래서 `?` 문자로 시작합니다. 네이티브 폼 제출과 마찬가지로, 다른 페이지의 action으로 제출하면 그 페이지로 이동합니다.

다음으로 할 일마다 폼을 만들고, 각 할 일을 고유하게 식별하는 숨겨진 `<input>`을 넣습니다.

```svelte
/// file: src/routes/+page.svelte
<ul class="todos">
	{#each data.todos as todo (todo.id)}
		<li>
+++			<form method="POST" action="?/delete">
				<input type="hidden" name="id" value={todo.id} />
				<span>{todo.description}</span>
				<button aria-label="Mark as complete"></button>
			</form>+++
		</li>
	{/each}
</ul>
```
