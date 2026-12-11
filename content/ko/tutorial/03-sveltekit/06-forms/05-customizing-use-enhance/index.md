---
title: "use:enhance 커스터마이징"
sourceHash: 8cd5054752b2
status: draft
---

`use:enhance`로 브라우저의 기본 동작을 흉내 내는 것보다 더 많은 일을 할 수 있습니다. 콜백을 제공하면 **대기 상태(pending state)**와 **낙관적 UI(optimistic UI)** 같은 기능을 추가할 수 있습니다. 두 action에 인위적인 지연을 추가해서 느린 네트워크를 시뮬레이션해 보겠습니다.

```js
/// file: src/routes/+page.server.js
export const actions = {
	create: async ({ cookies, request }) => {
		+++await new Promise((fulfil) => setTimeout(fulfil, 1000));+++
		...
	},

	delete: async ({ cookies, request }) => {
		+++await new Promise((fulfil) => setTimeout(fulfil, 1000));+++
		...
	}
};
```

항목을 만들거나 삭제하면 UI가 갱신되기까지 꼬박 1초가 걸리기 때문에, 사용자는 뭔가 잘못했나 싶어 헷갈릴 수 있습니다. 이를 해결하려면 로컬 상태를 추가합니다...

```svelte
/// file: src/routes/+page.svelte
<script>
	import { fly, slide } from 'svelte/transition';
	import { enhance } from '$app/forms';

	let { data, form } = $props();

+++	let creating = $state(false);
	let deleting = $state([]);+++
</script>
```

...그리고 첫 번째 `use:enhance` 안에서 `creating`을 전환합니다.

```svelte
/// file: src/routes/+page.svelte
<form
	method="POST"
	action="?/create"
+++	use:enhance={() => {
		creating = true;

		return async ({ update }) => {
			await update();
			creating = false;
		};
	}}+++
>
	<label>
		add a todo:
		<input
			+++disabled={creating}+++
			name="description"
			value={form?.description ?? ''}
			autocomplete="off"
			required
		/>
	</label>
</form>
```

이제 데이터를 저장하는 동안 메시지를 보여 줄 수 있습니다.

```svelte
/// file: src/routes/+page.svelte
<ul class="todos">
	<!-- ... -->
</ul>

+++{#if creating}
	<span class="saving">saving...</span>
{/if}+++
```

삭제의 경우 서버가 무언가를 검증할 때까지 기다릴 필요가 없습니다. UI를 즉시 갱신하면 됩니다.

```svelte
/// file: src/routes/+page.svelte
<ul class="todos">
	{#each +++data.todos.filter((todo) => !deleting.includes(todo.id))+++ as todo (todo.id)}
		<li in:fly={{ y: 20 }} out:slide>
			<form
				method="POST"
				action="?/delete"
				+++use:enhance={() => {
					deleting = [...deleting, todo.id];
					return async ({ update }) => {
						await update();
						deleting = deleting.filter((id) => id !== todo.id);
					};
				}}+++
			>
				<input type="hidden" name="id" value={todo.id} />
				<button aria-label="Mark as complete">✔</button>

				{todo.description}
			</form>
		</li>
	{/each}
</ul>
```

> [!NOTE] `use:enhance`는 커스터마이징 범위가 매우 넓습니다. 제출을 `cancel()`하거나, 리다이렉트를 처리하거나, 폼을 초기화할지 여부를 제어하는 등의 작업이 가능합니다. 자세한 내용은 [문서](/docs/kit/$app-forms#enhance)를 참고하세요.
