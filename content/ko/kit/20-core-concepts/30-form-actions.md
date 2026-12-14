---
title: 폼 액션(Form actions)
tags: forms
sourceHash: eb4c616a3a3c
status: draft
---

`+page.server.js` 파일은 *actions*를 내보낼 수 있으며, 이를 사용하면 `<form>` 요소로 서버에 데이터를 `POST`할 수 있습니다.

`<form>`을 사용할 때 클라이언트 사이드 JavaScript는 선택 사항이지만, JavaScript로 폼 상호작용을 *점진적으로 향상(progressively enhance)*해 최고의 사용자 경험을 제공할 수 있습니다.

> [!NOTE] 실험적 기능인 [`form` remote function](remote-functions#form)은 form actions와 같은 사용 사례를 다루면서 타입 안전성과 [single-flight mutations](remote-functions#Single-flight-mutations)를 더합니다. Form actions는 기능이 완성되어 있고 앞으로도 계속 동작하지만, 새로운 개발은 서버와 통신하는 권장 방식이 되는 것을 목표로 하는 remote function에 집중되고 있습니다. 새 프로젝트라면 remote function을 고려해 보세요. 단, 이 기능이 실험적인 동안에는 API가 바뀔 수 있다는 점을 염두에 두세요.

## 기본 action {#Default-actions}

가장 단순한 경우, 페이지는 `default` action 하나를 선언합니다.

```js
/// file: src/routes/login/+page.server.js
/** @satisfies {import('./$types').Actions} */
export const actions = {
	default: async (event) => {
		// TODO log the user in
	}
};
```

`/login` 페이지에서 이 action을 호출하려면 `<form>`을 추가하기만 하면 됩니다. JavaScript는 필요 없습니다.

```svelte
<!--- file: src/routes/login/+page.svelte --->
<form method="POST">
	<label>
		Email
		<input name="email" type="email">
	</label>
	<label>
		Password
		<input name="password" type="password">
	</label>
	<button>Log in</button>
</form>
```

버튼을 클릭하면 브라우저가 폼 데이터를 `POST` 요청으로 서버에 보내고, 기본 action이 실행됩니다.

> [!NOTE] `GET` 요청에는 부수 효과가 있으면 안 되므로, action은 항상 `POST` 요청을 사용합니다.

`action` 어트리뷰트에 해당 페이지를 지정하면 다른 페이지에서도 action을 호출할 수 있습니다(예: 루트 레이아웃의 내비게이션에 로그인 위젯이 있는 경우).

```html
/// file: src/routes/+layout.svelte
<form method="POST" action="/login">
	<!-- content -->
</form>
```

이 폼을 제출하면 action이 성공하든 실패하든 `/login`으로 이동합니다. 이는 브라우저의 기본 동작이며, [`use:enhance`](#Progressive-enhancement-use:enhance)도 이를 그대로 모방합니다. 이동하지 않고 현재 위치에서 결과를 처리하고 싶다면 [점진적 향상](#Progressive-enhancement-use:enhance) 섹션에 방법이 있습니다.

## 이름 있는 action {#Named-actions}

페이지에는 `default` action 하나 대신, 필요한 만큼 이름 있는 action을 둘 수 있습니다.

```js
/// file: src/routes/login/+page.server.js
/** @satisfies {import('./$types').Actions} */
export const actions = {
---	default: async (event) => {---
+++	login: async (event) => {+++
		// TODO log the user in
	},
+++	register: async (event) => {
		// TODO register the user
	}+++
};
```

이름 있는 action을 호출하려면 `/` 문자를 앞에 붙인 이름을 쿼리 매개변수로 추가합니다.

```svelte
<!--- file: src/routes/login/+page.svelte --->
<form method="POST" action="?/register">
```

```svelte
<!--- file: src/routes/+layout.svelte --->
<form method="POST" action="/login?/register">
```

`action` 어트리뷰트 외에도 버튼에 `formaction` 어트리뷰트를 사용하면, 부모 `<form>`과 다른 action으로 같은 폼 데이터를 `POST`할 수 있습니다.

```svelte
/// file: src/routes/login/+page.svelte
<form method="POST" +++action="?/login"+++>
	<label>
		Email
		<input name="email" type="email">
	</label>
	<label>
		Password
		<input name="password" type="password">
	</label>
	<button>Log in</button>
	+++<button formaction="?/register">Register</button>+++
</form>
```

> [!NOTE] 기본 action을 이름 있는 action과 함께 둘 수는 없습니다. 리다이렉트 없이 이름 있는 action으로 POST하면 쿼리 매개변수가 URL에 남고, 그러면 다음 기본 POST가 이전의 이름 있는 action으로 처리되기 때문입니다.

## action의 구조 {#Anatomy-of-an-action}

각 action은 `RequestEvent` 객체를 받으며, `request.formData()`로 데이터를 읽을 수 있습니다. 요청을 처리한 뒤(예: 쿠키를 설정해 사용자를 로그인시킨 뒤) action은 데이터를 응답할 수 있습니다. 이 데이터는 해당 페이지의 `form` 속성으로, 그리고 다음 업데이트 전까지 앱 전체에서 `page.form`으로 사용할 수 있습니다.

```js
/// file: src/routes/login/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/db.js';

// @filename: index.js
// ---cut---
import * as db from '#lib/server/db.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ cookies }) {
	const user = await db.getUserFromSession(cookies.get('sessionid'));
	return { user };
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
	login: async ({ cookies, request }) => {
		const data = await request.formData();
		const email = data.get('email');
		const password = data.get('password');

		const user = await db.getUser(email);
		cookies.set('sessionid', await db.createSession(user));

		return { success: true };
	},
	register: async (event) => {
		// TODO register the user
	}
};
```

```svelte
<!--- file: src/routes/login/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data, form } = $props();
</script>

{#if form?.success}
	<!-- this message is ephemeral; it exists because the page was rendered in
	       response to a form submission. it will vanish if the user reloads -->
	<p>Successfully logged in! Welcome back, {data.user.name}</p>
{/if}
```

> [!LEGACY]
> `PageProps`는 2.16.0에서 추가되었습니다. 이전 버전에서는 `data`와 `form` 속성의 타입을 각각 지정해야 했습니다.
> ```js
> /// file: +page.svelte
> /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
> let { data, form } = $props();
> ```
>
> Svelte 4에서는 속성을 선언할 때 `export let data`와 `export let form`을 대신 사용합니다.

### 유효성 검사 에러 {#Validation-errors}

잘못된 데이터 때문에 요청을 처리할 수 없다면, 이전에 제출한 폼 값과 함께 유효성 검사 에러를 사용자에게 돌려보내 다시 시도하게 할 수 있습니다. `fail` 함수를 사용하면 데이터와 함께 HTTP 상태 코드(유효성 검사 에러라면 보통 400 또는 422)를 반환할 수 있습니다. 상태 코드는 `page.status`로, 데이터는 `form`으로 사용할 수 있습니다.

`use:enhance`를 사용하거나(또는 `accept: application/json` 헤더를 붙여 `fetch` 요청을 보내면) HTTP 응답 상태 코드는 `fail`에 전달한 상태 코드와 일치합니다. action이 데이터를 반환하면 응답 상태는 200이고, 아무것도 반환하지 않으면(즉 `undefined`이면) 응답 상태는 204입니다. 덕분에 관측성(observability) 도구로 폼 제출 결과를 추적하기가 더 쉬워집니다.

```js
/// file: src/routes/login/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/db.js';

// @filename: index.js
// ---cut---
+++import { fail } from '@sveltejs/kit';+++
import * as db from '#lib/server/db.js';

/** @satisfies {import('./$types').Actions} */
export const actions = {
	login: async ({ cookies, request }) => {
		const data = await request.formData();
		const email = data.get('email');
		const password = data.get('password');

+++		if (!email) {
			return fail(400, { email, missing: true });
		}+++

		const user = await db.getUser(email);

+++		if (!user || user.password !== db.hash(password)) {
			return fail(400, { email, incorrect: true });
		}+++

		cookies.set('sessionid', await db.createSession(user));

		return { success: true };
	},
	register: async (event) => {
		// TODO register the user
	}
};
```

> [!NOTE] 만일을 대비해 페이지로는 이메일만 돌려보내고 비밀번호는 돌려보내지 않는 점에 주목하세요.

```svelte
/// file: src/routes/login/+page.svelte
<form method="POST" action="?/login">
+++	{#if form?.missing}<p class="error">The email field is required</p>{/if}
	{#if form?.incorrect}<p class="error">Invalid credentials!</p>{/if}+++
	<label>
		Email
		<input name="email" type="email" +++value={form?.email ?? ''}+++>
	</label>
	<label>
		Password
		<input name="password" type="password">
	</label>
	<button>Log in</button>
	<button formaction="?/register">Register</button>
</form>
```

반환하는 데이터는 JSON으로 직렬화할 수 있어야 합니다. 그 외에 구조는 전적으로 자유입니다. 예를 들어 페이지에 폼이 여러 개 있다면, `id` 속성 같은 것을 사용해 반환된 `form` 데이터가 어느 `<form>`에 대한 것인지 구분할 수 있습니다.

### 리다이렉트 {#Redirects}

리다이렉트(와 에러)는 [`load`](load#Redirects)에서와 똑같이 동작합니다.

```js
// @errors: 2345
/// file: src/routes/login/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/db.js';

// @filename: index.js
// ---cut---
import { fail, +++redirect+++ } from '@sveltejs/kit';
import * as db from '#lib/server/db.js';

/** @satisfies {import('./$types').Actions} */
export const actions = {
	login: async ({ cookies, request, +++url+++ }) => {
		const data = await request.formData();
		const email = data.get('email');
		const password = data.get('password');

		const user = await db.getUser(email);
		if (!user) {
			return fail(400, { email, missing: true });
		}

		if (user.password !== db.hash(password)) {
			return fail(400, { email, incorrect: true });
		}

		cookies.set('sessionid', await db.createSession(user));

+++		if (url.searchParams.has('redirectTo')) {
			redirect(303, url.searchParams.get('redirectTo'));
		}+++

		return { success: true };
	},
	register: async (event) => {
		// TODO register the user
	}
};
```

## 데이터 로드 {#Loading-data}

action이 실행된 뒤에는(리다이렉트나 예기치 않은 에러가 발생하지 않는 한) 페이지가 다시 렌더링되며, action의 반환값은 `form` prop으로 페이지에 전달됩니다. 즉, action이 끝난 뒤에 페이지의 `load` 함수가 실행됩니다.

`handle`은 action이 호출되기 전에 실행되며, `load` 함수 전에 다시 실행되지 않습니다. 따라서 예를 들어 `handle`에서 쿠키를 기반으로 `event.locals`를 채운다면, action에서 쿠키를 설정하거나 삭제할 때 `event.locals`도 함께 업데이트해야 합니다.

```js
/// file: src/hooks.server.js
// @filename: ambient.d.ts
declare namespace App {
	interface Locals {
		user: {
			name: string;
		} | null
	}
}

// @filename: global.d.ts
declare global {
	function getUser(sessionid: string | undefined): {
		name: string;
	};
}

export {};

// @filename: index.js
// ---cut---
/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	event.locals.user = await getUser(event.cookies.get('sessionid'));
	return resolve(event);
}
```

```js
/// file: src/routes/account/+page.server.js
// @filename: ambient.d.ts
declare namespace App {
	interface Locals {
		user: {
			name: string;
		} | null
	}
}

// @filename: index.js
// ---cut---
/** @type {import('./$types').PageServerLoad} */
export function load(event) {
	return {
		user: event.locals.user
	};
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
	logout: async (event) => {
		event.cookies.delete('sessionid');
		event.locals.user = null;
	}
};
```

## 점진적 향상 {#Progressive-enhancement}

앞선 섹션에서 `/login` action을 만들었고, 이 action은 `fetch`가 전혀 없이도 [클라이언트 사이드 JavaScript 없이 동작합니다](https://kryogenix.org/code/browser/everyonehasjs.html). 훌륭하지만, JavaScript를 *사용할 수 있을 때*는 폼 상호작용을 점진적으로 향상해 더 나은 사용자 경험을 제공할 수 있습니다.

### use:enhance {#use:enhance}

폼을 점진적으로 향상하는 가장 쉬운 방법은 `use:enhance` action을 추가하는 것입니다.

```svelte
/// file: src/routes/login/+page.svelte
<script>
	+++import { enhance } from '$app/forms';+++

	/** @type {import('./$types').PageProps} */
	let { form } = $props();
</script>

<form method="POST" +++use:enhance+++>
```

> [!NOTE] `use:enhance`는 `method="POST"`가 지정되어 있고 `+page.server.js` 파일에 정의된 action을 가리키는 폼에서만 사용할 수 있습니다. method를 지정하지 않은 폼의 기본값인 `method="GET"`에서는 동작하지 않습니다. `method="POST"`가 없는 폼에 `use:enhance`를 사용하거나 `+server.js` endpoint로 POST하려 하면 에러가 발생합니다.

> [!NOTE] `enhance` action과 `<form action>`이 둘 다 'action'이라고 불려서 조금 헷갈리는 건 맞습니다. 이 문서는 온통 action투성이네요. 죄송합니다.

인수 없이 `use:enhance`를 사용하면 브라우저 고유의 동작을 모방하되, 페이지 전체를 새로 불러오지는 않습니다. 구체적으로 다음과 같이 동작합니다.

- action이 제출하는 페이지와 같은 페이지에 있다면, 현재 페이지의 새로고침을 모방합니다. 성공 또는 실패 응답이면 `form` 속성, `page.form`, `page.status`를 업데이트합니다
- action이 다른 페이지에 있다면(예: `<form action="/somewhere/else" ..>`), 성공 *또는* 실패 응답일 때 action의 URL로 이동하고, 네이티브 제출과 똑같이 해당 페이지의 `form` 속성과 `page.status`를 채웁니다. 새 히스토리 항목이 추가됩니다
- `<form>` 요소를 리셋합니다
- 성공 응답이면 `refreshAll`로 모든 데이터를 새로 고칩니다
- 리다이렉트 응답이면 `goto`를 호출합니다
- 예기치 않은 에러가 발생하면 가장 가까운 `+error` 경계를 렌더링합니다. action이 다른 페이지에 있다면 *action의* 라우트에서 가장 가까운 경계를 사용합니다
- 적절한 요소로 [포커스를 리셋](accessibility#Focus-management)합니다

> [!NOTE] URL과 관련해 알아 둘 만한 세부 사항이 두 가지 있습니다.
>
> 제출 결과가 도착하는 위치는 `result.location`이며, 이는 폼의 `action`에서 `?/actionName` 매개변수를 제거한 값입니다. action이 실행되고 나면 이 매개변수는 역할을 다했기 때문입니다. `action="/login?/do-login"`은 `/login`에 도착하고, 다른 쿼리 매개변수는 유지되므로 `action="/login?redirectTo=/dashboard&/do-login"`은 `/login?redirectTo=/dashboard`에 도착합니다. 도착한 페이지의 `load` 함수는 `url.search`로 이 URL을 볼 수 있습니다.
>
> 이로 인해 알아 둘 점이 두 가지 있습니다.
>
> - *상대* action은 URL 해석의 부수 효과로 쿼리 문자열 전체를 대체합니다. `/items?page=2`에서 `action="?/delete"`는 `/items?/delete`로 해석되므로, enhance된 제출과 네이티브 제출 모두 `page=2`를 잃습니다. 이를 유지하려면 `action="?page=2&/delete"`라고 쓰세요.
> - JavaScript가 없으면 브라우저가 아무것도 제거할 수 없으므로, enhance되지 않은 제출은 가공되지 않은 action URL(`/login?/do-login`)에 머뭅니다. 이 URL을 새로 고치면 단순한 `GET`이어서 action을 다시 실행하지 않고 페이지를 정상적으로 렌더링하므로 차이는 겉모습뿐입니다. 다만 `load` 함수는 JavaScript 사용 여부에 따라 서로 다른 `url.search`를 볼 수 있습니다.

레이아웃에 있으면서 다른 페이지의 action으로 POST하는 로그인이나 뉴스레터 위젯처럼, 페이지 간 제출에서 이동하고 싶지 않은 경우가 흔합니다. 이럴 때는 `update`에 `navigate: false`를 전달하면 SvelteKit 2와 같은 동작을 얻습니다.

```svelte
<form
	method="POST"
	action="/other/page?/subscribe"
	use:enhance={() => async ({ update }) => {
		await update({ navigate: false });
	}}
>
```

결과는 현재 있는 페이지에 적용됩니다. `form`, `page.form`, `page.status`가 업데이트되고, 에러 결과는 현재 라우트에서 가장 가까운 `+error` 경계를 렌더링합니다.

### use:enhance 커스터마이징 {#Customising-use:enhance}

동작을 커스터마이징하려면 폼이 제출되기 직전에 실행되는 `SubmitFunction`을 제공하면 됩니다. 이 함수는 (선택적으로) `ActionResult`와 함께 실행되는 콜백을 반환할 수 있습니다.

```svelte
<form
	method="POST"
	use:enhance={({ formElement, formData, action, cancel, submitter }) => {
		// `formElement` is this `<form>` element
		// `formData` is its `FormData` object that's about to be submitted
		// `action` is the URL to which the form is posted
		// calling `cancel()` will prevent the submission
		// `submitter` is the `HTMLElement` that caused the form to be submitted

		return async ({ result, update }) => {
			// `result` is an `ActionResult` object
			// `update` is a function which triggers the default logic that would be triggered if this callback wasn't set
		};
	}}
>
```

이 함수들을 사용해 로딩 UI를 표시하거나 숨기는 등의 작업을 할 수 있습니다.

콜백을 반환하면 제출 후의 기본 동작을 덮어쓰게 됩니다. 기본 동작을 되살리려면 `navigate`, `refreshAll`, `reset` 매개변수를 받는 `update`를 호출하거나, 결과에 `applyAction`을 사용하세요.

```svelte
/// file: src/routes/login/+page.svelte
<script>
	import { enhance, +++applyAction+++ } from '$app/forms';

	/** @type {import('./$types').PageProps} */
	let { form } = $props();
</script>

<form
	method="POST"
	use:enhance={({ formElement, formData, action, cancel }) => {
		return async ({ result }) => {
			// `result` is an `ActionResult` object
+++			if (result.type === 'redirect') {
				goto(result.location);
			} else {
				await applyAction(result);
			}+++
		};
	}}
>
```

> [!NOTE] `update`는 다음 옵션을 받습니다.
>
> - `reset: false`: 제출에 성공한 뒤 `<form>` 값을 리셋하지 않으려는 경우에 사용합니다
> - `refreshAll`: 제출 후 모든 데이터를 새로 고칠지 제어합니다. 성공 결과에서는 기본값이 `true`이고 실패에서는 `false`입니다. 제출로 다른 페이지로 이동하는 경우 이 값을 `false`로 설정해도 도착한 페이지 자체의 `load` 함수가 실행되는 것을 막지는 *않으며*, 공유 레이아웃 데이터를 재사용할 수 있게 할 뿐입니다. `invalidateAll`은 `refreshAll`의 사용 중단(deprecated)된 별칭입니다
> - `navigate: false`: 리다이렉트가 아닌 결과를 `result.location`으로 이동하는 대신 현재 페이지에 적용합니다. 리다이렉트는 항상 따라갑니다

`applyAction(result)`의 동작은 `result.type`에 따라 달라집니다.

- `success`, `failure` — `page.status`를 `result.status`로 설정하고 `form`과 `page.form`을 `result.data`로 업데이트합니다
- `redirect` — `goto(result.location, { refreshAll: true })`를 호출합니다
- `error` — `result.error`와 함께 현재 라우트에서 가장 가까운 `+error` 경계를 렌더링합니다

모든 경우에 [포커스가 리셋됩니다](accessibility#Focus-management). `applyAction`은 리다이렉트가 아닌 결과의 `location`으로 이동하지 않으며 데이터를 새로 고치지도 않습니다. 페이지 간 내비게이션에 폼 데이터와 상태를 함께 넘기는 것을 포함한 완전한 기본 enhance 동작이 필요하다면 `update`를 사용하세요. 향상 기능을 직접 구현할 때는 `result.location`을 확인한 뒤 상황에 맞게 [`goto`]($app-navigation#goto)나 [`refreshAll`]($app-navigation#refreshAll)을 사용하세요.

### 커스텀 이벤트 리스너 {#Custom-event-listener}

`use:enhance` 없이도 `<form>`에 일반 이벤트 리스너를 붙여 직접 점진적 향상을 구현할 수 있습니다.

```svelte
<!--- file: src/routes/login/+page.svelte --->
<script>
	import { refreshAll, goto } from '$app/navigation';
	import { applyAction, deserialize } from '$app/forms';

	/** @type {import('./$types').PageProps} */
	let { form } = $props();

	/** @param {SubmitEvent & { currentTarget: EventTarget & HTMLFormElement}} event */
	async function handleSubmit(event) {
		event.preventDefault();
		const data = new FormData(event.currentTarget, event.submitter);

		const response = await fetch(event.currentTarget.action, {
			method: 'POST',
			body: data
		});

		/** @type {import('$app/forms').ActionResult} */
		const result = deserialize(await response.text());

		if (result.type !== 'redirect' && result.location !== undefined) {
			if (result.location === location.pathname + location.search) {
				if (result.type === 'success') await refreshAll();
			} else {
				await goto(result.location, { refreshAll: result.type === 'success' });
			}
		}

		await applyAction(result);
	}
</script>

<form method="POST" onsubmit={handleSubmit}>
	<!-- content -->
</form>
```

응답을 더 처리하기 전에 `$app/forms`의 해당 메서드로 `deserialize`해야 합니다. form actions도 `load` 함수처럼 `Date`나 `BigInt` 객체를 반환할 수 있으므로 `JSON.parse()`만으로는 충분하지 않습니다.

`+page.server.js`와 같은 위치에 `+server.js`가 있으면 `fetch` 요청은 기본적으로 `+server.js`로 라우팅됩니다. 대신 `+page.server.js`의 action으로 `POST`하려면 커스텀 `x-sveltekit-action` 헤더를 사용하세요.

```js
// @errors: 2532 2304
const response = await fetch(this.action, {
	method: 'POST',
	body: data,
+++	headers: {
		'x-sveltekit-action': 'true'
	}+++
});
```

## 대안 {#Alternatives}

Form actions는 점진적으로 향상할 수 있으므로 서버에 데이터를 보내는 권장 방식이지만, [`+server.js`](routing#server) 파일을 사용해 (예를 들어) JSON API를 노출할 수도 있습니다. 이런 상호작용은 다음과 같이 구현할 수 있습니다.

```svelte
<!--- file: src/routes/send-message/+page.svelte --->
<script>
	function rerun() {
		fetch('/api/ci', {
			method: 'POST'
		});
	}
</script>

<button onclick={rerun}>Rerun CI</button>
```

```js
// @errors: 2355 1360 2322
/// file: src/routes/api/ci/+server.js
/** @type {import('./$types').RequestHandler} */
export function POST() {
	// do something
}
```

## GET vs POST {#GET-vs-POST}

지금까지 본 것처럼, form action을 호출하려면 `method="POST"`를 사용해야 합니다.

검색 입력처럼 서버에 데이터를 `POST`할 필요가 없는 폼도 있습니다. 이런 폼에는 `method="GET"`(또는 같은 의미로 `method`를 아예 생략)을 사용할 수 있으며, SvelteKit은 이를 `<a>` 요소처럼 취급해 전체 페이지 내비게이션 대신 클라이언트 사이드 라우터를 사용합니다.

```html
<form action="/search">
	<label>
		Search
		<input name="q">
	</label>
</form>
```

이 폼을 제출하면 `/search?q=...`로 이동하고 load 함수를 호출하지만, action은 호출하지 않습니다. `<a>` 요소와 마찬가지로 `<form>`에 [`data-sveltekit-reload`](link-options#data-sveltekit-reload), [`data-sveltekit-replacestate`](link-options#data-sveltekit-replacestate), [`data-sveltekit-reset`](link-options#data-sveltekit-reset) 어트리뷰트를 설정해 라우터의 동작을 제어할 수 있습니다.

## 더 읽을거리 {#Further-reading}

- [튜토리얼: Forms](/tutorial/kit/the-form-element)
