---
title: 에러
tags: errors
sourceHash: 44abb1e13a4f
status: draft
---

에러는 소프트웨어 개발에서 피할 수 없는 부분입니다. SvelteKit은 에러가 어디에서 발생했는지, 어떤 종류인지, 들어온 요청이 어떤 성격인지에 따라 에러를 다르게 처리합니다.

## 에러 객체 {#Error-objects}

모든 에러는 렌더링되기 전에 [`handleError`](hooks#handleError) hook을 거칩니다. 이 hook에서 에러를 로깅하거나 내용을 바꿀 수 있습니다. hook의 `kind` 속성은 에러가 어디에서 왔는지 알려줍니다. 앱(`'app'`), SvelteKit(`'framework'`), [remote function](remote-functions) 인수의 유효성 검사(`'validation'`), 알 수 없는 출처(`'unknown'`) 중 하나입니다. 기본적으로 모두 단순한 `{ status: number, message: string }` 객체로 표현됩니다.

아래 예제처럼 `code`나 추적용 `id` 같은 속성을 추가할 수 있습니다. (TypeScript를 사용한다면 아래 [타입 안전성](errors#Type-safety)에서 설명하는 대로 `Error` 타입을 다시 정의해야 합니다.)

## 앱 에러 {#App-errors}

앱 에러는 `@sveltejs/kit`에서 가져온 [`error`](@sveltejs-kit#error) 함수를 사용해 앱 코드에서 던지는 에러입니다.

```js
/// file: src/routes/blog/[slug]/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function getPost(slug: string): Promise<{ title: string, content: string } | undefined>
}

// @filename: index.js
// ---cut---
import { error } from '@sveltejs/kit';
import * as db from '#lib/server/database.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const post = await db.getPost(params.slug);

	if (!post) {
		error(404, 'Not found');
	}

	return { post };
}
```

이 함수는 SvelteKit이 잡아내는 예외를 던집니다. SvelteKit은 응답 상태 코드를 404로 설정하고 [`+error.svelte`](routing#error) 컴포넌트를 렌더링하며, 이때 `error`는 지정한 `status`와 `message`를 가진 `App.Error` 객체입니다.

에러는 이 과정에서 `kind: 'app'`으로 [`handleError`](hooks#handleError) hook을 거칩니다. 에러의 형태를 앱이 결정하므로 외부에 노출해도 안전한 것으로 간주하며, hook은 에러를 그대로 반환해도 됩니다.

```svelte
<!--- file: src/routes/+error.svelte --->
<script>
	let { error } = $props();
</script>

<h1>{error.message}</h1>
```

필요하다면 에러 객체에 속성을 추가할 수 있습니다.

```js
// @filename: ambient.d.ts
declare global {
	namespace App {
		interface Error {
			message: string;
			code: string;
		}
	}
}
export {}

// @filename: index.js
import { error } from '@sveltejs/kit';
// ---cut---
error(404, 'Not found', {
	+++code: 'NOT_FOUND'+++
});
```

> [!NOTE] [SvelteKit 1.x](migrating-to-sveltekit-2#redirect-and-error-are-no-longer-thrown-by-you)에서는 `error`를 직접 `throw`해야 했습니다.

## 프레임워크 에러 {#Framework-errors}

일부 에러는 여러분의 코드가 아니라 SvelteKit이 직접 만들어냅니다. 어떤 라우트와도 일치하지 않는 요청(404), 액션이 없는 페이지에 대한 `POST` 요청(405), 크기 제한을 넘는 요청 본문(413) 등이 그 예입니다.

이런 에러도 `kind: 'framework'`로 `handleError`를 거칩니다. 받게 되는 `error`는 `{ status, message }` 객체이며, `message`는 `'Not Found'`처럼 간결하지만 안전한 설명이므로 사용자에게 그대로 노출해도 됩니다.

`handleError` 안에서 에러를 로깅한다면, 404 같은 프레임워크 에러는 흔히 발생하는 일이라는 점을 기억하세요. 보통은 로깅하지 않는 편이 좋습니다.

## 유효성 검사 에러 {#Validation-errors}

유효성 검사 에러는 [remote function](remote-functions)을 잘못된 데이터로 호출했을 때 발생합니다. 이 에러가 `handleError`에 전달될 때는 `issues` 배열이 함께 제공됩니다. 자세한 내용은 [유효성 검사 에러 처리하기](remote-functions#Handling-validation-errors)를 참고하세요.

## 알 수 없는 에러 {#Unknown-errors}

*알 수 없는* 에러는 요청을 처리하는 중에 발생하는 그 밖의 모든 예외입니다. 이런 에러에는 민감한 정보가 들어 있을 수 있으므로, 알 수 없는 에러의 메시지와 스택 트레이스는 사용자에게 노출하지 않습니다.

기본적으로 알 수 없는 에러는 콘솔(프로덕션에서는 서버 로그)에 출력되고, 사용자에게 노출되는 에러는 다음과 같은 일반적인 형태를 가집니다.

```json
{ "status": 500, "message": "Internal Error" }
```

SvelteKit은 무엇이 잘못되었는지 알 수 없으므로, 알 수 없는 에러는 `kind: 'unknown'`으로 [`handleError`](hooks#handleError) hook을 거칩니다. 여기에서 에러를 리포팅 서비스로 보내는 등 원하는 에러 처리를 추가하거나, `+error.svelte`에 전달되는 `error` prop이 될 커스텀 에러 객체를 반환할 수 있습니다. 전달받는 값은 던져진 값 그대로이며, 직접 노출하기로 하지 않는 한 그 값은 어떤 것도 외부에 노출되지 않습니다.

반환한 값은 기본값을 덮어씁니다. 따라서 예를 들어 던져진 에러의 타입으로 응답에 사용할 HTTP 상태 코드를 결정할 수 있습니다.

```js
/// file: src/hooks.server.js
// Assuming you have this ...
class NotFound extends Error {}

/** @type {import('@sveltejs/kit/hooks').HandleServerError} */
export function handleError({ kind, error, event }) {
	if (kind === 'unknown') {
		// ... you can do this
		if (error instanceof NotFound) {
			return {
				status: 404,
				message: 'Not found'
			};
		}

		return { message: 'Something went wrong' };
	}

	// app and framework errors are already safe to expose
	return error;
}
```



## 에러 경계 {#Error-boundaries}

`load`나 렌더링 중(예: 컴포넌트의 `<script>` 블록이나 템플릿 안)에 발생한 에러는 가장 가까운 `+error.svelte` 컴포넌트까지 전파됩니다. 더 세밀한 단위로 에러를 처리하려면 [`<svelte:boundary>`](../svelte/svelte-boundary)를 사용할 수 있습니다.

```svelte
<svelte:boundary>
	...
	{#snippet failed(error: App.Error)}
		<!-- error went through the `handleError` hook and is of type `App.Error` -->
		{error.message}
	{/snippet}
</svelte:boundary>
```

## 응답 {#Responses}

`handle` 안이나 [`+server.js`](routing#server) 요청 핸들러 안에서 에러가 발생하면, SvelteKit은 요청의 `Accept` 헤더에 따라 대체 에러 페이지나 에러 객체의 JSON 표현 중 하나로 응답합니다.

`src/error.html` 파일을 추가해 대체 에러 페이지를 커스터마이징할 수 있습니다.

```html
<!DOCTYPE html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<title>%sveltekit.error.message%</title>
	</head>
	<body>
		<h1>My custom error page</h1>
		<p>Status: %sveltekit.status%</p>
		<p>Message: %sveltekit.error.message%</p>
	</body>
</html>
```

SvelteKit은 `%sveltekit.status%`와 `%sveltekit.error.message%`를 각각 해당하는 값으로 치환합니다.

반면 페이지를 렌더링하는 도중 `load` 함수 안에서 에러가 발생하면, SvelteKit은 에러가 발생한 위치에서 가장 가까운 [`+error.svelte`](routing#error) 컴포넌트를 렌더링합니다. `+layout(.server).js`의 `load` 함수 안에서 에러가 발생하면, 트리에서 가장 가까운 에러 경계는 해당 레이아웃의 옆이 아니라 그 레이아웃의 *위쪽*에 있는 `+error.svelte` 파일입니다.

예외는 루트 `+layout.js`나 `+layout.server.js` 안에서 에러가 발생하는 경우입니다. 루트 레이아웃은 보통 `+error.svelte` 컴포넌트를 *포함*하기 때문입니다. 이때는 SvelteKit이 대체 에러 페이지를 사용합니다.

## 타입 안전성 {#Type-safety}

TypeScript를 사용하면서 에러의 형태를 바꿔야 한다면, 앱에서 `App.Error` 인터페이스를 선언하면 됩니다. 관례상 `src/app.d.ts`에 선언하지만, TypeScript가 '볼 수 있는' 곳이라면 어디든 둘 수 있습니다.

```ts
/// file: src/app.d.ts
declare global {
	namespace App {
		interface Error {
+++			code: string;
			id: string;+++
		}
	}
}

export {};
```

이 인터페이스에는 항상 `status: number`와 `message: string` 속성이 포함됩니다.

## 더 읽을거리 {#Further-reading}

- [튜토리얼: 에러와 리디렉션](/tutorial/kit/error-basics)
- [튜토리얼: Hooks](/tutorial/kit/handle)
