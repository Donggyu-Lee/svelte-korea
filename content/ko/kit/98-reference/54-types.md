---
title: 타입
sourceHash: c75333a7b429
status: draft
---

## 생성된 타입 {#Generated-types}

`RequestHandler`와 `Load` 타입은 모두 `Params` 인수를 받아 `params` 객체의 타입을 지정할 수 있습니다. 예를 들어 다음 endpoint는 `foo`, `bar`, `baz` 매개변수를 기대합니다.

```js
/// file: src/routes/[foo]/[bar]/[baz]/+server.js
// @errors: 2355 2322 1360
/**
 * @type {import('@sveltejs/kit').RequestHandler<{
 *   foo: string;
 *   bar: string;
 *   baz: string
 * }>}
 */
export async function GET({ params }) {
	// ...
}
```

말할 것도 없이 이렇게 일일이 적는 것은 번거롭고 이식성도 떨어집니다(`[foo]` 디렉터리 이름을 `[qux]`로 바꾸면 이 타입은 더 이상 실제와 맞지 않습니다).

이 문제를 해결하기 위해 SvelteKit은 각 endpoint와 페이지마다 `.d.ts` 파일을 생성합니다.

```ts
/// file: .svelte-kit/types/src/routes/[foo]/[bar]/[baz]/$types.d.ts
import type * as Kit from '@sveltejs/kit';

type RouteParams = {
	foo: string;
	bar: string;
	baz: string;
};

export type RequestHandler = Kit.RequestHandler<RouteParams>;
export type PageLoad = Kit.Load<RouteParams>;
```

TypeScript 설정의 [`rootDirs`](https://www.typescriptlang.org/tsconfig#rootDirs) 옵션 덕분에, 이 파일들은 endpoint와 페이지에서 같은 위치에 있는 파일처럼 import할 수 있습니다.

```js
/// file: src/routes/[foo]/[bar]/[baz]/+server.js
// @filename: $types.d.ts
import type * as Kit from '@sveltejs/kit';

type RouteParams = {
	foo: string;
	bar: string;
	baz: string;
}

export type RequestHandler = Kit.RequestHandler<RouteParams>;

// @filename: index.js
// @errors: 2355 2322
// ---cut---
/** @type {import('./$types').RequestHandler} */
export async function GET({ params }) {
	// ...
}
```

```js
/// file: src/routes/[foo]/[bar]/[baz]/+page.js
// @filename: $types.d.ts
import type * as Kit from '@sveltejs/kit';

type RouteParams = {
	foo: string;
	bar: string;
	baz: string;
}

export type PageLoad = Kit.Load<RouteParams>;

// @filename: index.js
// @errors: 2355
// ---cut---
/** @type {import('./$types').PageLoad} */
export async function load({ params, fetch }) {
	// ...
}
```

load 함수의 반환 타입은 `$types` 모듈에서 각각 `PageData`와 `LayoutData`로 가져올 수 있습니다. 모든 `Actions`의 반환값을 합친 유니온 타입은 `ActionData`로 가져올 수 있습니다.

2.16.0 버전부터는 헬퍼 타입이 두 가지 더 제공됩니다. `PageProps`는 `data: PageData`를 정의하며, action이 정의되어 있으면 `form: ActionData`도 함께 정의합니다. `LayoutProps`는 `data: LayoutData`와 `children: Snippet`을 정의합니다.

```svelte
<!--- file: src/routes/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data, form } = $props();
</script>
```

> [!LEGACY]
> 2.16.0 이전:
> ```svelte
> <!--- file: src/routes/+page.svelte --->
> <script>
> 	/** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
> 	let { data, form } = $props();
> </script>
> ```
>
> Svelte 4 사용 시:
> ```svelte
> <!--- file: src/routes/+page.svelte --->
> <script>
>   /** @type {import('./$types').PageData} */
>   export let data;
>   /** @type {import('./$types').ActionData} */
>   export let form;
> </script>
> ```

> [!NOTE] 이 기능이 동작하려면 여러분의 `tsconfig.json` 또는 `jsconfig.json`이 생성된 `$app/types`를 확장해야 합니다.
>
> `{ "extends": "$app/tsconfig" }`

## app.d.ts {#app.d.ts}

`app.d.ts` 파일은 앱의 앰비언트 타입, 즉 명시적으로 import하지 않아도 사용할 수 있는 타입을 두는 곳입니다.

이 파일에는 항상 `App` 네임스페이스가 들어 있습니다. 이 네임스페이스에는 여러분이 사용하는 SvelteKit 기능 중 일부의 형태에 영향을 주는 여러 타입이 담겨 있습니다.

> TYPES: App
