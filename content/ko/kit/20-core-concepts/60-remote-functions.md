---
title: 원격 함수(Remote functions)
sourceHash: af120a347aed
status: draft
---

<blockquote class="since note">
	<p>2.27부터 사용할 수 있습니다</p>
</blockquote>

Remote functions는 클라이언트와 서버 사이에서 타입 안전하게 통신하기 위한 도구입니다. 앱 어디서든 *호출*할 수 있지만 항상 서버에서 *실행*되므로, 환경 변수나 데이터베이스 클라이언트 같은 것을 담은 [서버 전용 모듈](server-only-modules)에 안전하게 접근할 수 있습니다.

Svelte의 실험적 [`await`](/docs/svelte/await-expressions) 지원과 함께 쓰면 컴포넌트 안에서 데이터를 직접 불러오고 조작할 수 있습니다.

이 기능은 현재 실험적이므로 버그가 있을 수 있고 예고 없이 바뀔 수 있습니다. 사용하려면 `vite.config.js`의 SvelteKit 플러그인에 `compilerOptions.experimental.async`와 `experimental.remoteFunctions` 옵션을 추가해 직접 활성화해야 합니다.

```js
/// file: vite.config.js
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			experimental: {
				+++remoteFunctions: true+++
			},
			compilerOptions: {
				experimental: {
					+++async: true+++
				}
			}
		})
	],
});
```

## 개요 {#Overview}

Remote functions는 *remote 모듈*에서 내보냅니다. remote 모듈은 파일 이름에 `remote` 구간이 들어간 파일입니다(예: `remote.ts`, `data.remote.ts`). 종류는 `query`, `form`, `command`, `prerender` 네 가지입니다. 클라이언트에서는 내보낸 함수가 `fetch` 래퍼로 변환되어, 생성된 HTTP endpoint를 통해 서버의 대응 함수를 호출합니다. remote 모듈은 `src` 디렉터리 어디에든 둘 수 있습니다(단, `server` 디렉터리 안은 제외입니다. 이 디렉터리의 파일은 [클라이언트 사이드 코드로 가져올 수 없습니다](server-only-modules)). `peerDependencies`에 `@sveltejs/kit`를 명시한 서드파티 라이브러리도 remote 모듈을 제공할 수 있습니다.

## query {#query}

`query` 함수로 서버의 동적 데이터를 읽을 수 있습니다.

> [!NOTE] *정적* 데이터에는 [`prerender`](#prerender) 함수를 대신 사용하는 것이 좋습니다. 페이지 전체가 사전 렌더링되는 경우(즉 해당 페이지나 상위 레이아웃에 [`export const prerender = true`](page-options#prerender)가 적용된 경우)에는 query를 사용할 수 없습니다. [`adapter-static`](adapter-static)을 쓸 때가 그 예입니다.

```js
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import { query } from '$app/server';
import * as db from '#lib/server/database.js';

export const getPosts = query(async () => {
	const posts = await db.sql`
		SELECT title, slug
		FROM post
		ORDER BY published_at
		DESC
	`;

	return posts;
});
```

> [!NOTE] 이 페이지에서는 `#lib/server/database.js`, `#lib/server/auth.js` 같은 가상의 모듈을 가져오는 코드가 나옵니다. 어디까지나 설명을 위한 것이므로, 원하는 데이터베이스 클라이언트와 인증 구성을 자유롭게 쓰면 됩니다.
>
> 위의 `db.sql` 함수는 보간된 값을 이스케이프하는 [태그드 템플릿 함수](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals#tagged_templates)입니다.

`getPosts`가 반환하는 query는 `posts`로 이행(resolve)되는 [`Promise`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)처럼 동작합니다.

```svelte
<!--- file: src/routes/blog/+page.svelte --->
<script>
	import { getPosts } from './data.remote';
</script>

<h1>Recent posts</h1>

<ul>
	{#each await getPosts() as { title, slug } (slug)}
		<li><a href="/blog/{slug}">{title}</a></li>
	{/each}
</ul>
```

프로미스가 이행될 때까지, 그리고 에러가 나면 가장 가까운 [`<svelte:boundary>`](../svelte/svelte-boundary)가 호출됩니다.

`await` 사용을 권장하지만, 대안으로 query에는 `loading`, `error`, `current` 속성도 있습니다.

```svelte
<!--- file: src/routes/blog/+page.svelte --->
<script>
	import { getPosts } from './data.remote';

	const query = getPosts();
</script>

<h1>Recent posts</h1>

{#if query.error}
	<p>oops!</p>
{:else if query.loading}
	<p>loading...</p>
{:else}
	<ul>
		{#each query.current as { title, slug } (slug)}
			<li><a href="/blog/{slug}">{title}</a></li>
		{/each}
	</ul>
{/if}
```

> [!NOTE] 이 문서의 나머지 부분에서는 `await` 형태를 사용합니다.

### query 인수 {#Query-arguments}

query 함수는 개별 게시글의 `slug` 같은 인수를 받을 수 있습니다.

```svelte
<!--- file: src/routes/blog/[slug]/+page.svelte --->
<script>
	import { getPost } from '../data.remote';

	let { params } = $props();

	const post = $derived(await getPost(params.slug));
</script>

<h1>{post.title}</h1>
<div>{@html post.content}</div>
```

`getPost`는 HTTP endpoint를 노출하므로, 이 인수가 올바른 타입인지 반드시 검증해야 합니다. [Zod](https://zod.dev/)나 [Valibot](https://valibot.dev/) 같은 [Standard Schema](https://standardschema.dev/) 검증 라이브러리를 사용하면 됩니다.

```js
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { error } from '@sveltejs/kit';
import { query } from '$app/server';
import * as db from '#lib/server/database.js';

export const getPosts = query(async () => { /* ... */ });

export const getPost = query(v.string(), async (slug) => {
	const [post] = await db.sql`
		SELECT * FROM post
		WHERE slug = ${slug}
	`;

	if (!post) error(404, 'Not found');
	return post;
});
```

인수와 반환값은 모두 [devalue](https://github.com/sveltejs/devalue)로 직렬화됩니다. devalue는 JSON 외에 `Date`, `Map` 같은 타입(그리고 [transport hook](hooks#transport)에 정의한 커스텀 타입)도 처리합니다.

> [!NOTE] `query`와 `prerender`의 인수(반환값은 해당하지 않음)에서는 객체, 맵, 집합이 정렬되므로, 멤버가 같은 인스턴스는 같은 캐시 키가 됩니다. 예를 들어 `getPosts({ limit: 10, offset: 10 })`과 `getPosts({ offset: 10, limit: 10 })`은 같은 캐시 키가 됩니다. 순서가 중요하다면 배열을 사용해야 합니다.

### 중복 제거 {#Deduplication}

query 함수를 호출하면 SvelteKit은 호출에 쓴 인수를 직렬화해 캐시 키로 사용합니다. 서버에서는 이 키로 요청 범위의 캐시를 만들어, 같은 query를 여러 번 호출해도 작업이 한 번만 일어나게 합니다. 클라이언트에서도 비슷하게, 똑같은 query를 여러 번 호출하면 모두 같은 인스턴스를 가리킵니다.

컴포넌트, 이벤트 핸들러, universal `load` 함수, 비동기 콜백 등 어떤 맥락에서든 query를 `await`할 수 있으며, SvelteKit은 같은 query를 사용하는 다른 소비자와 중복을 제거합니다. 예시는 다음과 같습니다.

```svelte
<script>
	import { getData } from './data.remote.js';

  // awaited inside the component template — populates the cache
  const data = getData();
</script>

<p>{await data}</p>

<!-- this dedupes with the component-level use above; no extra request -->
<button onclick={async () => console.log(await getData())}>
	click me!
</button>
```

캐시는 query가 활발히 사용되는 동안(컴포넌트에서 렌더링 중이거나, 현재 await 중이거나, 그 밖에 참조되는 동안) 공유됩니다. 아무도 사용하지 않게 되면 캐시된 값은 해제됩니다.

### query 새로고침 {#Refreshing-queries}

모든 query는 `refresh` 메서드로 다시 가져올 수 있으며, 이 메서드는 서버에서 최신 값을 받아옵니다.

```svelte
<button onclick={() => getPosts().refresh()}>
	Check for new posts
</button>
```

> [!NOTE] query는 페이지에 있는 동안 캐시되므로 `getPosts() === getPosts()`입니다. 따라서 query를 갱신하려고 `const posts = getPosts()` 같은 참조를 따로 들고 있을 필요가 없습니다.

## query.batch {#query.batch}

`query.batch`는 `query`와 같지만, 같은 매크로태스크 안에서 일어난 요청을 일괄 처리한다는 점이 다릅니다. 이로써 이른바 n+1 문제를 해결합니다. 예를 들어 query마다 별도의 데이터베이스 호출이 일어나는 대신, 동시에 발생한 query가 하나로 묶입니다.

서버에서 콜백은 함수가 호출된 인수들의 배열을 받습니다. 콜백은 `(input: Input, index: number) => Output` 형태의 함수를 반환해야 합니다. 그러면 SvelteKit이 각 입력 인수로 이 함수를 호출해 개별 호출의 결과를 이행합니다.

```js
/// file: weather.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { query } from '$app/server';
import * as db from '#lib/server/database.js';

export const getWeather = query.batch(v.string(), async (cityIds) => {
	const weather = await db.sql`
		SELECT * FROM weather
		WHERE city_id = ANY(${cityIds})
	`;
	const lookup = new Map(weather.map(w => [w.city_id, w]));

	return (cityId) => lookup.get(cityId);
});
```

```svelte
<!--- file: Weather.svelte --->
<script>
	import CityWeather from './CityWeather.svelte';
	import { getWeather } from './weather.remote';

	let { cities } = $props();
	let limit = $state(5);
</script>

<h2>Weather</h2>

{#each cities.slice(0, limit) as city (city.id)}
	<h3>{city.name}</h3>
	<CityWeather weather={await getWeather(city.id)} />
{/each}

{#if cities.length > limit}
	<button onclick={() => limit += 5}>
		Load more
	</button>
{/if}
```

## query.live {#query.live}

`query.live`는 서버의 실시간 데이터에 접근하기 위한 것입니다. `query`와 비슷하게 동작하지만, 콜백(보통 비동기 [제너레이터 함수](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/function*))이 `AsyncIterable`을 반환합니다.

```js
import { query } from '$app/server';

export const getTime = query.live(async function* () {
	while (true) {
		yield new Date();
		await new Promise((f) => setTimeout(f, 1000));
	}
});
```

서버 사이드 렌더링 중에 `await getTime()`은 처음 yield된 값을 반환한 뒤 이터레이터를 닫습니다. 이 초기값은 직렬화되어 하이드레이션 중에 재사용됩니다.

클라이언트에서는 컴포넌트에서 활발히 사용되는 동안 query가 연결 상태를 유지합니다. 여러 인스턴스가 하나의 연결을 공유합니다. 활성 사용처가 더는 없으면 스트림 연결이 끊기고 서버 사이드 반복도 중단됩니다.

live query는 `connected` 속성과 `reconnect()` 메서드를 제공합니다.

```svelte
<script>
	import { getTime } from './time.remote.js';

	const time = getTime();
</script>

<p>{await time}</p>
<p>connected: {time.connected}</p>
<button onclick={() => time.reconnect()}>Reconnect</button>
```

연결이 끊어지면 `connected`가 `false`가 됩니다. SvelteKit은 지수 백오프로 수동 재연결을 시도하며, `navigator.onLine`이 `false`에서 `true`로 바뀌면 능동적으로도 재연결합니다.

`query`와 달리 live query는 스스로 갱신되므로 `refresh()` 메서드가 없습니다.

값의 기반 스트림에 (반응형 `current` 속성 대신) 명령형으로 직접 접근해야 한다면, live query 인스턴스는 그 자체로 [async-iterable](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of)입니다. 인스턴스를 직접 `for await`로 순회할 수 있습니다.

```js
// @filename: time.remote.ts
import type { RemoteLiveQueryFunction } from '$app/server';
export declare const getTime: RemoteLiveQueryFunction<undefined, Date>;
// @errors: 2304
// @filename: index.js
import { getTime } from './time.remote.js';
// ---cut---
async function logTimes() {
	for await (const value of getTime()) {
		console.log(value);
		if (someCondition) break;
	}
}
```

같은 live query의 여러 소비자(`await`나 `current`를 쓰는 반응형이든, 명령형 `for await` 루프든)는 하나의 기반 연결을 공유합니다. `for await` 이터레이터에 처음 yield되는 값은 이미 받은 값이 있다면 가장 최근에 받은 값이며, 이는 리소스를 직접 await할 때의 동작과 같습니다. 이후에는 서버에서 새 값이 도착할 때마다 yield됩니다. 값이 소비자가 이터레이터를 비우는 속도보다 빠르게 도착하면 대기 중인 최신 값만 유지됩니다. live 스트림은 이벤트 로그가 아닙니다.

서버에서도 `for await`는 마찬가지로 기반 제너레이터의 요청별 공유 반복에 합류하므로, 같은 요청 안의 동시 소비자들이 사용자 정의 제너레이터를 여러 번 실행하지 않습니다.

> [!NOTE] live query 응답을 service worker에 캐시해서는 안 됩니다. 복제된 응답은 페이지가 닫힌 뒤에도 오랫동안 스트리밍을 계속하기 때문입니다. 캐싱 로직이 `no-store`를 포함한 `Cache-Control` 헤더가 있는 응답을 모두 제외하는지 확인하세요.

## form {#form}

`form` 함수를 사용하면 서버에 데이터를 쉽게 기록할 수 있습니다. 제출된 [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData)로 만들어진 `data`를 받는 콜백을 인수로 받고...

```ts
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}

declare module '#lib/server/auth.js' {
	interface User {
		name: string;
	}

	/**
	 * Gets a user's info from their cookies, using `getRequestEvent`
	 */
	export function getUser(): Promise<User | null>;
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { error, redirect } from '@sveltejs/kit';
import { query, form } from '$app/server';
import * as db from '#lib/server/database.js';
import * as auth from '#lib/server/auth.js';

export const getPosts = query(async () => { /* ... */ });

export const getPost = query(v.string(), async (slug) => { /* ... */ });

export const createPost = form(
	v.object({
		title: v.pipe(v.string(), v.nonEmpty()),
		content:v.pipe(v.string(), v.nonEmpty())
	}),
	async ({ title, content }) => {
		// Check the user is logged in
		const user = await auth.getUser();
		if (!user) error(401, 'Unauthorized');

		const slug = title.toLowerCase().replace(/ /g, '-');

		// Insert into the database
		await db.sql`
			INSERT INTO post (slug, title, content)
			VALUES (${slug}, ${title}, ${content})
		`;

		// Redirect to the newly created page
		redirect(303, `/blog/${slug}`);
	}
);
```

...`<form>` 요소에 스프레드할 수 있는 객체를 반환합니다. 콜백은 폼이 제출될 때마다 호출됩니다.

```svelte
<!--- file: src/routes/blog/new/+page.svelte --->
<script>
	import { createPost } from '../data.remote';
</script>

<h1>Create a new post</h1>

<form {...createPost}>
	<!-- form content goes here -->

	<button>Publish!</button>
</form>
```

form 객체에는 `method`와 `action` 속성이 있어 JavaScript 없이도 동작합니다(즉 데이터를 제출하고 페이지를 다시 불러옵니다). 또한 JavaScript를 사용할 수 있을 때 폼을 점진적으로 향상시키는 [attachment](/docs/svelte/@attach)도 있어, 페이지 전체를 다시 불러오지 *않고* 데이터를 제출합니다.

`query`와 마찬가지로, 콜백이 제출된 `data`를 사용한다면 `form`의 첫 번째 인수로 [Standard Schema](https://standardschema.dev)를 전달해 [검증](#query-Query-arguments)해야 합니다.

### 필드 {#Fields}

폼은 스키마로 정의되는 *필드*의 집합으로 이루어집니다. `createPost`의 경우 둘 다 문자열인 `title`과 `content` 두 필드가 있습니다. 필드의 어트리뷰트를 얻으려면 사용할 [input 타입](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#input_types)을 지정해 `.as(...)` 메서드를 호출합니다. 대부분의 input 타입에서는 두 번째 인수 `.as(type, value)`를 전달해 렌더링되는 값을 제어할 수도 있습니다.

```svelte
<form {...createPost}>
	<label>
		<h2>Title</h2>
		+++<input {...createPost.fields.title.as('text')} />+++
	</label>

	<label>
		<h2>Write your post</h2>
		+++<textarea {...createPost.fields.content.as('text')}></textarea>+++
	</label>

	<button>Publish!</button>
</form>
```

이 어트리뷰트들 덕분에 SvelteKit은 올바른 input 타입을 설정하고, 핸들러에 전달되는 `data`를 구성하는 데 쓰는 `name`을 지정하고, 폼의 `value`를 채우고(예를 들어 제출 실패 뒤에 사용자가 모두 다시 입력하지 않아도 되도록), [`aria-invalid`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid) 상태를 설정할 수 있습니다.

`.as(...)`에 두 번째 인수를 전달하는 방식은 수정 폼처럼 기존 데이터로 폼을 렌더링하거나 [`for(...)`](#form-Multiple-instances-of-a-form)로 만든 여러 인스턴스를 렌더링할 때 유용합니다. 이 인수는 요소가 렌더링될 때의 값을 설정할 뿐 아니라 폼이 리셋될 때의 값도 제어합니다. `radio`, `submit`, `hidden` input에는 항상 이 값이 필요하고, `checkbox` input은 배열 필드의 옵션 하나를 나타낼 때 필요합니다. 이런 `radio`와 `checkbox` input에서는 두 번째 인수가 옵션을 식별하므로, 현재 체크되어 있는지 여부는 세 번째 인수로 전달합니다. 예: `.as('radio', option, settings.visibility === option)`, `.as('checkbox', tag, settings.tags.includes(tag))`. `file` input은 이런 방식으로 값을 채울 수 없습니다.

> [!NOTE] 생성되는 `name` 어트리뷰트는 JS 객체 표기법(예: `nested.array[0].value`)을 사용합니다. `object['nested-array'][0].value`처럼 따옴표가 필요한 문자열 키는 지원하지 않습니다. 내부적으로 불리언 체크박스와 숫자 필드의 이름에는 각각 `b:`와 `n:` 접두사가 붙어, 검증에 앞서 SvelteKit이 문자열 값을 변환하도록 알립니다.

필드는 객체와 배열 안에 중첩할 수 있고, 값은 문자열, 숫자, 불리언, `File` 객체가 될 수 있습니다. 예를 들어 스키마가 다음과 같다면...

```js
/// file: data.remote.js
import * as v from 'valibot';
import { form } from '$app/server';
// ---cut---
const datingProfile = v.object({
	name: v.string(),
	photo: v.file(),
	info: v.object({
		height: v.number(),
		likesDogs: v.optional(v.boolean(), false)
	}),
	attributes: v.array(v.string())
});

export const createProfile = form(datingProfile, (data) => { /* ... */ });
```

...폼은 이렇게 작성할 수 있습니다.

```svelte
<script>
	import { createProfile } from './data.remote';

	const { name, photo, info, attributes } = createProfile.fields;
</script>

<form {...createProfile} enctype="multipart/form-data">
	<label>
		<input {...name.as('text')} /> Name
	</label>

	<label>
		<input {...photo.as('file')} /> Photo
	</label>

	<label>
		<input {...info.height.as('number')} /> Height (cm)
	</label>

	<label>
		<input {...info.likesDogs.as('checkbox')} /> I like dogs
	</label>

	<h2>My best attributes</h2>
	<input {...attributes[0].as('text')} />
	<input {...attributes[1].as('text')} />
	<input {...attributes[2].as('text')} />

	<button>submit</button>
</form>
```

이 폼에는 `file` input이 있으므로 `enctype="multipart/form-data"` 어트리뷰트를 추가했습니다. `info.height`와 `info.likesDogs`의 값은 각각 숫자와 불리언으로 변환됩니다.

> [!NOTE] `checkbox` input이 체크되지 않으면 그 값은 SvelteKit이 데이터를 구성하는 [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) 객체에 포함되지 않습니다. 따라서 스키마에서 단순히 optional로 표시하는 데 그치지 않고 기본값을 `false`로 지정해야 합니다. Valibot에서는 `v.boolean()` 대신 `v.optional(v.boolean(), false)`를, Zod에서는 `z.boolean()` 대신 `z.boolean().default(false)`를 쓴다는 뜻입니다.

서비스 약관 동의처럼 반드시 체크되어야 하는 체크박스에는 Zod에서 `z.literal(true)`, Valibot에서 `v.pipe(v.optional(v.boolean(), false), v.literal(true))`를 사용하세요. 그러면 체크되지 않은 체크박스는 검증에 실패합니다.

같은 필드에 속하는 `radio`와 `checkbox` input에서는 `.as(...)`의 두 번째 인수로 `value`를 지정해야 합니다.

```js
/// file: constants.js
export const operatingSystems = /** @type {const} */ (['windows', 'mac', 'linux']);
export const languages = /** @type {const} */ (['html', 'css', 'js']);
```

```js
/// file: data.remote.js
// @filename: constants.js
export const operatingSystems = /** @type {const} */ (['windows', 'mac', 'linux']);
export const languages = /** @type {const} */ (['html', 'css', 'js']);
// @filename: index.js
import * as v from 'valibot';
import { form } from '$app/server';
// ---cut---
import { operatingSystems, languages } from './constants';

export const survey = form(
	v.object({
		operatingSystem: v.picklist(operatingSystems),
		languages: v.optional(v.array(v.picklist(languages)), []),
	}),
	(data) => { /* ... */ },
);
```

```svelte
<form {...survey}>
	<h2>Which operating system do you use?</h2>

	{#each operatingSystems as os}
		<label>
			<input {...survey.fields.operatingSystem.as('radio', os)}>
			{os}
		</label>
	{/each}

	<h2>Which languages do you write code in?</h2>

	{#each languages as language}
		<label>
			<input {...survey.fields.languages.as('checkbox', language)}>
			{language}
		</label>
	{/each}

	<button>submit</button>
</form>
```

대신 `select`와 `select multiple`을 사용할 수도 있습니다.

```svelte
<form {...survey}>
	<h2>Which operating system do you use?</h2>

	<select {...survey.fields.operatingSystem.as('select')}>
		{#each operatingSystems as os}
			<option>{os}</option>
		{/each}
	</select>

	<h2>Which languages do you write code in?</h2>

	<select {...survey.fields.languages.as('select multiple')}>
		{#each languages as language}
			<option>{language}</option>
		{/each}
	</select>

	<button>submit</button>
</form>
```

> [!NOTE] 체크되지 않은 `checkbox` input과 마찬가지로, 아무것도 선택하지 않으면 데이터는 `undefined`가 됩니다. 그래서 `languages` 필드는 `v.array(...)`만 쓰지 않고 `v.optional(v.array(...), [])`를 사용합니다.

### 프로그래밍 방식 검증 {#Programmatic-validation}

선언적인 스키마 검증 외에, `@sveltejs/kit`의 `invalid` 헬퍼를 사용해 폼 핸들러 안에서 프로그래밍 방식으로 필드를 유효하지 않음으로 표시할 수도 있습니다. 어떤 동작을 실제로 시도해 보기 전에는 유효한지 알 수 없는 경우에 유용합니다.

- `redirect`나 `error`처럼 throw합니다.
- 여러 인수를 받을 수 있으며, 문자열(폼 전체에 관한 이슈로, `fields.allIssues()`에만 나타납니다)이나 standard-schema 규격의 이슈(특정 필드에 관한 이슈)를 전달할 수 있습니다. 이런 이슈를 타입 안전하게 만들려면 `issue` 매개변수를 사용하세요.

```js
// @errors: 18046
/// file: src/routes/shop/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function buy(qty: number): Promise<void>
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { invalid } from '@sveltejs/kit';
import { form } from '$app/server';
import * as db from '#lib/server/database.js';

export const buyHotcakes = form(
	v.object({
		qty: v.pipe(
			v.number(),
			v.minValue(1, 'you must buy at least one hotcake')
		)
	}),
	async (data, issue) => {
		try {
			await db.buy(data.qty);
		} catch (e) {
			if (e.code === 'OUT_OF_STOCK') {
				invalid(
					issue.qty(`we don't have enough hotcakes`)
				);
			}
		}
	}
);
```

### 검증 {#Validation}

제출된 데이터가 스키마를 통과하지 못하면 콜백은 실행되지 않습니다. 대신 유효하지 않은 각 필드의 `issues()` 메서드가 `{ message: string }` 객체의 배열을 반환하고, (`as(...)`가 반환하는) `aria-invalid` 어트리뷰트가 `true`로 설정됩니다.

```svelte
<form {...createPost}>
	<label>
		<h2>Title</h2>

+++		{#each createPost.fields.title.issues() as issue}
			<p class="issue">{issue.message}</p>
		{/each}+++

		<input {...createPost.fields.title.as('text')} />
	</label>

	<label>
		<h2>Write your post</h2>

+++		{#each createPost.fields.content.issues() as issue}
			<p class="issue">{issue.message}</p>
		{/each}+++

		<textarea {...createPost.fields.content.as('text')}></textarea>
	</label>

	<button>Publish!</button>
</form>
```

`title`이 유효하거나 아직 검증되지 않았다면 `createPost.fields.title.issues()`는 `undefined`를 반환합니다.

데이터를 검증하려고 폼이 제출될 때까지 기다릴 필요는 없습니다. 예를 들어 `oninput` 콜백(키를 누를 때마다 검증)이나 `onchange` 콜백에서 `validate()`를 프로그래밍 방식으로 호출할 수 있습니다.

```svelte
<form {...createPost} oninput={() => createPost.validate()}>
	<!-- -->
</form>
```

기본적으로, 아직 상호작용하지 않은 폼 컨트롤에 속한 이슈는 무시됩니다. *모든* input을 검증하려면 `validate({ all: true })`를 호출하세요.

클라이언트 사이드 검증에는 *preflight* 스키마를 지정할 수 있습니다. 이 스키마는 `issues()`를 채우고, 데이터가 검증을 통과하지 못하면 서버로 전송되지 않게 합니다.

```svelte
<script>
	import * as v from 'valibot';
	import { createPost } from '../data.remote';

	const schema = v.object({
		title: v.pipe(v.string(), v.nonEmpty()),
		content: v.pipe(v.string(), v.nonEmpty())
	});
</script>

<h1>Create a new post</h1>

<form {...+++createPost.preflight(schema)+++}>
	<!-- -->
</form>
```

> [!NOTE] preflight 스키마는 적절하다면 서버 사이드 스키마와 같은 객체를 써도 됩니다. 다만 '이 값이 이미 데이터베이스에 존재한다' 같은 서버 사이드 검사는 할 수 없습니다. `.remote.ts`나 `.remote.js` 파일에서는 스키마를 내보낼 수 없으므로, 스키마는 공유 모듈에서 내보내거나 `<form>`을 포함한 컴포넌트의 `<script module>` 블록에서 내보내야 합니다.

단일 필드에 속한 이슈만이 아니라 *모든* 이슈의 목록을 얻으려면 `fields.allIssues()` 메서드를 사용하세요.

```svelte
{#each createPost.fields.allIssues() as issue}
	<p>{issue.message}</p>
{/each}
```

개별 필드와 마찬가지로, 폼 전체가 유효하거나 아직 검증되지 않았다면 `createPost.fields.allIssues()`는 `undefined`를 반환합니다.

### 입력값 가져오기/설정하기 {#Getting-setting-inputs}

각 필드에는 현재 값을 반영하는 `value()` 메서드가 있습니다. 사용자가 폼과 상호작용하면 자동으로 갱신됩니다.

```svelte
<form {...createPost}>
	<!-- -->
</form>

<div class="preview">
	<h2>{createPost.fields.title.value()}</h2>
	<div>{@html render(createPost.fields.content.value())}</div>
</div>
```

또는 `createPost.fields.value()`를 호출하면 `{ title, content }` 객체를 반환합니다.

필드의 `value()`는 `as`의 두 번째 인수로 지정한 기본값(`fields.title.as('text', '...')`처럼)을 필드가 편집되거나 제출되기 전까지는 반영하지 *않습니다*. `set(...)` 메서드로 필드(또는 필드 모음)를 프로그래밍 방식으로 갱신할 수 있습니다.

```svelte
<script>
	import { createPost } from '../data.remote';

	// this...
	createPost.fields.set({
		title: 'My new blog post',
		content: 'Lorem ipsum dolor sit amet...'
	});

	// ...is equivalent to this:
	createPost.fields.title.set('My new blog post');
	createPost.fields.content.set('Lorem ipsum dolor sit amet');
</script>
```

### 민감한 데이터 다루기 {#Handling-sensitive-data}

점진적 향상이 적용되지 않은 폼 제출(즉 어떤 이유로든 JavaScript를 사용할 수 없는 경우)에서는 제출된 데이터가 유효하지 않을 때도 `value()`가 채워지므로, 사용자가 폼 전체를 처음부터 다시 채울 필요가 없습니다.

이름 앞에 밑줄을 붙이면 비밀번호나 신용카드 번호 같은 민감한 데이터가 사용자에게 다시 전송되는 것을 막을 수 있습니다.

```svelte
<form {...register}>
	<label>
		Username
		<input {...register.fields.username.as('text')} />
	</label>

	<label>
		Password
		<input +++{...register.fields._password.as('password')}+++ />
	</label>

	<button>Sign up!</button>
</form>
```

이 예시에서는 데이터가 검증을 통과하지 못하면 페이지를 다시 불러올 때 첫 번째 `<input>`만 채워집니다.

### 반환값과 리다이렉트 {#Returns-and-redirects}

위 예시는 새로 만든 페이지로 사용자를 보내는 [`redirect(...)`](@sveltejs-kit#redirect)를 사용합니다. 대신 콜백이 데이터를 반환할 수도 있으며, 이 경우 `createPost.result`로 접근할 수 있습니다.

```ts
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}

declare module '#lib/server/auth.js' {
	interface User {
		name: string;
	}

	/**
	 * Gets a user's info from their cookies, using `getRequestEvent`
	 */
	export function getUser(): Promise<User | null>;
}
// @filename: index.js
import * as v from 'valibot';
import { error, redirect } from '@sveltejs/kit';
import { query, form } from '$app/server';
import * as db from '#lib/server/database.js';
import * as auth from '#lib/server/auth.js';

export const getPosts = query(async () => { /* ... */ });

export const getPost = query(v.string(), async (slug) => { /* ... */ });

// ---cut---
export const createPost = form(
	v.object({/* ... */}),
	async (data) => {
		// ...

		return { success: true };
	}
);
```

```svelte
<!--- file: src/routes/blog/new/+page.svelte --->
<script>
	import { createPost } from '../data.remote';
</script>

<h1>Create a new post</h1>

<form {...createPost}>
	<!-- -->
</form>

{#if createPost.result?.success}
	<p>Successfully published!</p>
{/if}
```

이 값은 *일시적*입니다. 다시 제출하거나, 다른 곳으로 이동하거나, 페이지를 새로고침하면 사라집니다.

> [!NOTE] `result` 값이 반드시 성공을 나타낼 필요는 없습니다. 검증 에러와, 페이지를 다시 불러올 때 폼을 다시 채워야 하는 데이터를 담을 수도 있습니다.

제출 중에 에러가 발생하면 가장 가까운 `+error.svelte` 페이지가 렌더링됩니다.

### enhance {#enhance}

`enhance` 메서드로 폼이 제출될 때 일어나는 동작을 커스터마이즈할 수 있습니다.

```svelte
<!--- file: src/routes/blog/new/+page.svelte --->
<script>
	import { createPost } from '../data.remote';
	import { showToast } from '#lib/toast.js';
</script>

<h1>Create a new post</h1>

<form {...createPost.enhance(async (form) => {
	try {
		if (await form.submit()) {
			form.element.reset();

			showToast('Successfully published!');
		} else {
			showToast('Invalid data!');
		}
	} catch (error) {
		showToast('Oh no! Something went wrong');
	}
})}>
	<!-- -->
</form>
```

> [!NOTE] `enhance`를 사용하면 `<form>`이 자동으로 리셋되지 않습니다. input을 비우려면 `form.element.reset()`을 직접 호출해야 합니다.

콜백은 폼 인스턴스의 복사본을 받습니다. 여기에는 `enhance`를 제외한 모든 속성과 메서드가 같게 들어 있으며, `form.submit()`은 enhance 콜백을 다시 실행하지 않고 제출을 직접 수행합니다. 콜백 안에서 `form.element`는 항상 정의되어 있습니다.

### 폼 여러 인스턴스 {#Multiple-instances-of-a-form}

일부 폼은 목록의 일부로 반복될 수 있습니다. 이때는 `for(id)`로 form 함수의 별도 인스턴스를 만들어 서로 격리할 수 있습니다.

각 인스턴스가 서로 다른 값을 렌더링해야 한다면 `.as(...)`의 두 번째 인수로 값을 전달하세요.

```svelte
<!--- file: src/routes/todos/+page.svelte --->
<script>
	import { getTodos, modifyTodo } from '../data.remote';
</script>

<h1>Todos</h1>

{#each await getTodos() as todo (todo.id)}
	{const modify = modifyTodo.for(todo.id)}
	<form {...modify}>
		<input {...modify.fields.description.as('text', todo.description)} />
		<button disabled={!!modify.pending}>save changes</button>
	</form>
{/each}
```

### 여러 개의 제출 버튼 {#Multiple-submit-buttons}

`<form>` 하나에 제출 버튼을 여러 개 둘 수 있습니다. 예를 들어 어떤 버튼을 눌렀는지에 따라 로그인 또는 회원가입을 처리하는 단일 폼을 만들 수 있습니다.

이렇게 하려면 스키마에 버튼 값을 위한 필드를 추가하고, `as('submit', value)`로 바인딩하세요.

```svelte
<!--- file: src/routes/login/+page.svelte --->
<script>
	import { loginOrRegister } from '#lib/auth';
</script>

<form {...loginOrRegister}>
	<label>
		Your username
		<input {...loginOrRegister.fields.username.as('text')} />
	</label>

	<label>
		Your password
		<input {...loginOrRegister.fields._password.as('password')} />
	</label>

	<button {...loginOrRegister.fields.action.as('submit', 'login')}>login</button>
	<button {...loginOrRegister.fields.action.as('submit', 'register')}>register</button>
</form>
```

폼 핸들러에서 어떤 버튼을 눌렀는지 확인할 수 있습니다.

```js
/// file: #lib/auth.js
import * as v from 'valibot';
import { form } from '$app/server';

export const loginOrRegister = form(
	v.object({
		username: v.string(),
		_password: v.string(),
		action: v.picklist(['login', 'register'])
	}),
	async ({ username, _password, action }) => {
		if (action === 'login') {
			// handle login
		} else {
			// handle registration
		}
	}
);
```

## command {#command}

`command` 함수는 `form`처럼 서버에 데이터를 기록할 수 있게 해 줍니다. 다만 `form`과 달리 특정 요소에 묶이지 않으며 어디서든 호출할 수 있습니다.

> [!NOTE] JavaScript가 비활성화되거나 로드에 실패해도 자연스럽게 동작이 저하되므로, 가능하면 `form`을 사용하세요.

`query`, `form`과 마찬가지로, 함수가 인수를 받는다면 `command`의 첫 번째 인수로 [Standard Schema](https://standardschema.dev)를 전달해 [검증](#query-Query-arguments)해야 합니다.

```ts
/// file: likes.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { query, command } from '$app/server';
import * as db from '#lib/server/database.js';

export const getLikes = query(v.string(), async (id) => {
	const [row] = await db.sql`
		SELECT likes
		FROM item
		WHERE id = ${id}
	`;

	return row.likes;
});

export const addLike = command(v.string(), async (id) => {
	await db.sql`
		UPDATE item
		SET likes = likes + 1
		WHERE id = ${id}
	`;
});
```

이제 예를 들어 이벤트 핸들러에서 `addLike`를 호출하기만 하면 됩니다.

```svelte
<!--- file: +page.svelte --->
<script>
	import { getLikes, addLike } from './likes.remote';
	import { showToast } from '#lib/toast.js';

	let { item } = $props();
</script>

<button
	onclick={async () => {
		try {
			await addLike(item.id);
		} catch (error) {
			showToast('Something went wrong!');
		}
	}}
>
	add like
</button>

<p>likes: {await getLikes(item.id)}</p>
```

> [!NOTE] command는 렌더링 중에 호출할 수 없습니다.

## 싱글 플라이트 뮤테이션 {#Single-flight-mutations}

[`form`](#form)과 [`command`](#command)의 목적은 모두 *데이터 변경*입니다. 데이터를 변경하면 다른 데이터가 무효화되는 경우가 많습니다. 기본적으로 `form`은 제출에 성공한 뒤 모든 query와 load 함수를 자동으로 무효화하여, 전통적인 전체 페이지 새로고침에서 일어날 일을 흉내 냅니다. 반면 `command`는 아무것도 하지 않습니다. 보통 이 두 가지 모두 이상적인 해법은 아닙니다. 모든 것을 무효화하는 것은 낭비일 가능성이 큽니다. 폼 제출이 웹페이지에 표시된 *모든 것*을 바꿨을 리는 없기 때문입니다. `command`의 경우 아무것도 하지 않으면 앱을 *덜* 무효화해 오래된 데이터가 계속 표시될 수 있습니다. 두 경우 모두 서버와 왕복을 두 번 해야 하는 일이 흔합니다. 한 번은 변경을 실행하고, 다른 한 번은 변경이 끝난 뒤 새로고침해야 하는 query의 데이터를 다시 요청하는 것입니다.

SvelteKit은 *싱글 플라이트 뮤테이션*으로 이 두 문제를 모두 해결합니다. `form` 제출이나 `command` 호출이 query를 새로고침하고 그 결과를 한 번의 요청으로 클라이언트에 돌려줄 수 있습니다.

### 서버 주도 새로고침 {#Server-driven-refreshes}

대부분의 경우 서버 핸들러는 인수를 바탕으로 어떤 클라이언트 데이터를 갱신해야 하는지 알고 있습니다.

```js
import * as v from 'valibot';
import { error, redirect } from '@sveltejs/kit';
import { query, form } from '$app/server';
const slug = '';
const post = { id: '' };
/** @type {any} */
const externalApi = '';
// ---cut---
export const getPosts = query(async () => { /* ... */ });

export const getPost = query(v.string(), async (slug) => { /* ... */ });

export const createPost = form(
	v.object({/* ... */}),
	async (data) => {
		// form logic goes here...

		// Refresh `getPosts()` on the server, and send
		// the data back with the result of `createPost`
		// it's safe to throw away the promise from `refresh`,
		// as the framework awaits it for us before serving the response
		+++void getPosts().refresh();+++

		// Redirect to the newly created page
		redirect(303, `/blog/${slug}`);
	}
);

export const updatePost = form(
	v.object({ id: v.string() }),
	async (post) => {
		// form logic goes here...
		const result = externalApi.update(post);

		// The API already gives us the updated post,
		// no need to refresh it, we can set it directly
		+++getPost(post.id).set(result);+++
	}
);
```

query는 인수를 기준으로 키가 정해지므로, 서버에서 `getPost(post.id).set(result)`를 호출하면 클라이언트에서 일치하는 `getPost(id)`를 찾아 갱신해야 한다는 것을 알 수 있습니다. `getPosts().refresh()`도 마찬가지로, 클라이언트에서 인수 없는 `getPosts()`를 찾아야 한다는 것을 압니다.

`form` 핸들러 어디에서든 `refresh()`, `set()`, `reconnect()`를 호출하면 해당 제출에 대한 모든 query와 load 함수의 기본 무효화가 대체되므로, 새로고침한 query만 갱신됩니다.

### 뮤테이션에서 live query 재연결 {#Reconnecting-live-queries-in-mutations}

싱글 플라이트 뮤테이션은 `query.live` 인스턴스도 재연결할 수 있습니다. `form`/`command` 핸들러에서 재연결하려는 live query 리소스에 `.reconnect()`를 호출하세요.

```js
import * as v from 'valibot';
import { form, query } from '$app/server';

export const getNotifications = query.live(v.string(), async function* (userId) {
	while (true) {
		yield await db.notifications(userId);
		await wait(1000);
	}
});

export const markAllRead = form(v.object({ userId: v.string() }), async ({ userId }) => {
	// mutation logic...
	+++getNotifications(userId).reconnect();+++
});
```

이렇게 하면 일치하는 활성 클라이언트 인스턴스의 재연결이 예약되고, 뮤테이션 응답의 일부로(즉 form/command 결과와 같은 flight 안에서) 적용됩니다. 예를 들어 command가 쿠키를 바꾸는데 live query가 그 쿠키를 반영하려면 재시작해야 할 때 필요할 수 있습니다.

### 클라이언트 요청 새로고침 {#Client-requested-refreshes}

안타깝게도 현실은 앞의 예시처럼 항상 단순하지는 않습니다. 서버는 어떤 query *함수*를 갱신해야 하는지는 항상 알지만, 구체적으로 어떤 query *인스턴스*를 갱신해야 하는지는 모를 수 있습니다. 예를 들어 클라이언트에 `getPosts({ filter: 'author:santa' })`가 렌더링되어 있다면, 서버 핸들러에서 `getPosts().refresh()`를 호출해도 그것은 갱신되지 않습니다. 대신 `getPosts({ filter: 'author:santa' }).refresh()`를 호출해야 합니다. 그렇다면 query 인수가 키 하나짜리 객체보다 복잡한 경우에는 특히, 클라이언트에 현재 어떤 필터 조합이 렌더링되어 있는지 어떻게 알 수 있을까요?

SvelteKit에서는 클라이언트가 `submit().updates`(`form`의 경우) 또는 `myCommand().updates`(`command`의 경우)로 서버에 특정 데이터를 갱신하도록 *요청*할 수 있어 이 문제가 쉽게 풀립니다.

```ts
import type { RemoteQueryUpdate, RemoteQuery } from '$app/server';
interface Post {}
declare function submit(): Promise<any> & {
	updates(...updates: RemoteQueryUpdate[]): Promise<any>;
}

declare function getPosts(args: { filter: string }): RemoteQuery<Post[]>;
declare const newPost: Post;
// ---cut---
await submit().updates(
	// to request all active instances of getPosts
	getPosts,
	// to request a specific instance
	getPosts({ filter: 'author:santa' }),
	// to request a specific instance with an optimistic override
	getPosts({ filter: 'author:santa' }).withOverride((posts) => [newPost, ...posts])
);
```

클라이언트에서 갱신을 요청하는 것만으로는 충분하지 않고, 서버에서도 이를 받아들여야 합니다.

```js
import * as v from 'valibot';
import { error, redirect } from '@sveltejs/kit';
const slug = '';
const post = { id: '' };
/** @type {any} */
const externalApi = '';
// ---cut---
import { query, form, requested } from '$app/server';

export const getPosts = query(v.object({ filter: v.string() }), async ({ filter }) => { /* ... */ });

export const createPost = form(
	v.object({/* ... */}),
	async (data) => {
		// form logic goes here...

		+++for (const { query } of requested(getPosts, 1)) {+++
		+++	void query.refresh();+++
		+++}+++

		// Redirect to the newly created page
		redirect(303, `/blog/${slug}`);
	}
);
```

`requested`는 클라이언트가 새로고침을 요청한 query에 접근하게 해 줍니다. 각 항목은 `{ arg, query, ignore }` 객체입니다. `arg`는 query의 구현 함수가 받은 값, 즉 스키마가 검증하고 (해당하는 경우) 변환한 *뒤의* 인수이고, `query`는 클라이언트의 원래 캐시 키에 이미 바인딩된 `RemoteQuery`이므로 `query.refresh()`나 `query.set(...)`을 호출하면 올바른 클라이언트 인스턴스가 갱신됩니다. 특정 인스턴스를 의도적으로 갱신하지 않으려면 `ignore()`를 호출하세요.

```js
import { requested, query } from '$app/server';

export const getPosts = query('unchecked', ({ filter }) => {
	return ['foo', 'bar'];
});
// ---cut---
for (const { arg, query, ignore } of requested(getPosts, 10)) {
	if (arg.filter === 'author:santa') {
		void query.refresh();
	} else {
		ignore();
	}
}
```

요청된 모든 갱신은 새로고침하거나, 설정하거나, (live query라면) 재연결하거나, 명시적으로 무시해야 합니다. 그렇지 않으면 해당 query는 클라이언트에서 에러 상태가 됩니다. 인수를 파싱하거나 검증하는 데 실패해도 해당 query는 에러가 되지만, command 전체가 실패하지는 않습니다.

`requested`의 두 번째 매개변수 `limit`은 반환할 항목의 최대 개수입니다. 이 한도를 넘는 새로고침 요청은 클라이언트에서 실패합니다.

> [!NOTE] `limit`이 필수인 이유는 새로고침 요청 목록을 클라이언트가 제어하기 때문입니다. 각 항목마다 서버가 인수를 검증하고 보통 데이터를 다시 가져오므로, 제한 없는 목록은 서비스 거부 공격의 위험이 있습니다. 요청 하나당 감당할 수 있는 최악의 경우를 반영하는 한도를 고르세요. 새로고침 개수를 제한 없이 받아들이기로 명시적으로 결정했다면 `Infinity`를 전달할 *수는* 있지만 권장하지 않습니다.

또한 요청된 query 인스턴스를 새로고침하기만 하면 될 때는 `requested`의 간단한 축약형을 쓸 수 있습니다.

```ts
import { requested } from '$app/server';
import type { RemoteQueryFunction } from '$app/server';
declare const getPosts: RemoteQueryFunction<any, any>;
// ---cut---
// this is the same as looping over the result and calling `void query.refresh()`.
await requested(getPosts, 1).refreshAll();
```

선택된 모든 갱신을 의도적으로 무시하려면 `ignoreAll`을 사용하세요.

```js
import { requested, query } from '$app/server';

export const getPosts = query('unchecked', ({ filter }) => {
	return ['foo', 'bar'];
});

// ---cut---
await requested(getPosts, 10).ignoreAll();
```

`ignoreAll`은 지정한 `limit` 안의 항목만 무시합니다. 초과한 항목은 여전히 클라이언트에서 실패합니다.

> [!NOTE] command가 새로고침할 query를 하나하나 명시해야 하는 이유는 무엇일까요? 두 가지 이유가 있습니다.
>
> - **번들 크기.** command가 앱의 *어떤* query든 암묵적으로 새로고침할 수 있다면, 어떤 query가 호출될지 미리 알 수 없으므로 SvelteKit은 모든 query의 코드를 command의 서버 번들에 넣어야 합니다.
> - **서비스 거부.** 악의적인 사용자는 네트워크 탭을 보고 앱이 쓰는 query를 알아낸 다음, 클라이언트가 만든 수천 개의 새로고침 목록과 함께 command를 POST할 수 있습니다. 유일한 방어책은 서버 핸들러가 새로고침할 query와 그 수량을 선언하는 것이며, 그래서 `limit`이 필수입니다.

## prerender {#prerender}

`prerender` 함수는 `query`와 비슷하지만, 빌드 시점에 호출되어 결과를 사전 렌더링합니다. 재배포 한 번당 많아야 한 번 바뀌는 데이터에 사용하세요.

```js
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import { prerender } from '$app/server';
import * as db from '#lib/server/database.js';

export const getPosts = prerender(async () => {
	const posts = await db.sql`
		SELECT title, slug
		FROM post
		ORDER BY published_at
		DESC
	`;

	return posts;
});
```

그 밖에는 동적인 페이지에서도 `prerender` 함수를 사용할 수 있어, 데이터를 부분적으로 사전 렌더링할 수 있습니다. 사전 렌더링된 데이터는 다른 정적 에셋과 함께 CDN에 둘 수 있으므로 내비게이션이 매우 빨라집니다.

브라우저에서는 사전 렌더링된 데이터가 [`Cache`](https://developer.mozilla.org/en-US/docs/Web/API/Cache) API로 저장됩니다. 이 캐시는 페이지를 새로고침해도 유지되며, 사용자가 앱의 새 배포 버전을 처음 방문하면 지워집니다.

> [!NOTE] `prerender` 함수는 빌드 시점에 실행되고 그 결과가 정적 파일로 공개 제공되므로, 비공개 데이터에 사용해서는 안 됩니다.

### prerender 인수 {#Prerender-arguments}

query와 마찬가지로 prerender 함수도 인수를 받을 수 있으며, 이 인수는 [Standard Schema](https://standardschema.dev/)로 [검증](#query-Query-arguments)해야 합니다.

```js
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { error } from '@sveltejs/kit';
import { prerender } from '$app/server';
import * as db from '#lib/server/database.js';

export const getPosts = prerender(async () => { /* ... */ });

export const getPost = prerender(v.string(), async (slug) => {
	const [post] = await db.sql`
		SELECT * FROM post
		WHERE slug = ${slug}
	`;

	if (!post) error(404, 'Not found');
	return post;
});
```

[페이지를 사전 렌더링](page-options#prerender)하는 동안 SvelteKit의 크롤러가 찾은 `getPost(...)` 호출은 자동으로 저장되지만, `inputs` 옵션으로 어떤 값으로 호출할지 직접 지정할 수도 있습니다.

```js
/// file: src/routes/blog/data.remote.js
import * as v from 'valibot';
import { prerender } from '$app/server';
// ---cut---

export const getPost = prerender(
	v.string(),
	async (slug) => { /* ... */ },
	{
		inputs: () => [
			'first-post',
			'second-post',
			'third-post'
		]
	}
);
```

기본적으로 prerender 함수는 서버 번들에서 제외되므로, 사전 렌더링되지 *않은* 인수로는 호출할 수 없습니다. `dynamic: true`를 설정하면 이 동작을 바꿀 수 있습니다.

```js
/// file: src/routes/blog/data.remote.js
import * as v from 'valibot';
import { prerender } from '$app/server';
// ---cut---

export const getPost = prerender(
	v.string(),
	async (slug) => { /* ... */ },
	{
		+++dynamic: true+++,
		inputs: () => [
			'first-post',
			'second-post',
			'third-post'
		]
	}
);
```

## 검증 에러 처리 {#Handling-validation-errors}

*여러분*이 remote function에 유효하지 않은 데이터를 전달하지 않는 한, `command`, `query`, `prerender` 함수에 전달된 인수가 검증에 실패하는 이유는 두 가지뿐입니다.

- 배포 사이에 함수 시그니처가 바뀌었고, 일부 사용자가 아직 앱의 이전 버전을 사용 중인 경우
- 누군가 노출된 endpoint에 잘못된 데이터를 보내 사이트를 공격하려는 경우

두 번째 경우에는 공격자에게 어떤 도움도 주고 싶지 않으므로, SvelteKit은 일반적인 [400 Bad Request](https://http.dog/400) 응답을 생성합니다. 검증 실패는 `kind: 'validation'`, `{ status, message }`를 담은 `error` 객체, 그리고 검증 `issues`와 함께 서버 [`handleError`](hooks#handleError) hook을 거칩니다. 이슈를 사용해 실패를 로깅하거나 응답을 커스터마이즈할 수 있습니다.

```js
/// file: src/hooks.server.js
/** @type {import('@sveltejs/kit/hooks').HandleServerError} */
export function handleError({ kind, issues }) {
	if (kind === 'validation') {
		console.error(issues);
		return {
			message: 'Nice try, hacker!'
		};
	}
}
```

검증 이슈는 공격자에게 유용한 정보를 줄 수 있으므로 노출에 신중해야 합니다. `error`를 변경하지 않고 그대로 반환하는 것은 안전합니다. `issues`와 달리 `error`에는 일반적인 상태와 메시지만 들어 있기 때문입니다.

무엇을 하는지 알고 있고 검증을 건너뛰고 싶다면, 스키마 대신 문자열 `'unchecked'`를 전달하면 됩니다.

```ts
/// file: data.remote.ts
import { query } from '$app/server';

export const getStuff = query('unchecked', async ({ id }: { id: string }) => {
	// the shape might not actually be what TypeScript thinks
	// since bad actors might call this function with other arguments
});
```

## `getRequestEvent` 사용하기 {#Using-getRequestEvent}

`query`, `form`, `command` 안에서는 [`getRequestEvent`]($app-server#getRequestEvent)를 사용해 현재 [`RequestEvent`](@sveltejs-kit#RequestEvent) 객체를 얻을 수 있습니다. 덕분에 쿠키를 다루는 추상화 같은 것을 쉽게 만들 수 있습니다.

```ts
/// file: user.remote.js
// @filename: ambient.d.ts
interface User {
	name: string;
	avatar: string;
}

declare module '#lib/server/database.js' {
	export function findUser(sessionId: string | undefined): Promise<User | null>;
}

// @filename: index.js
// ---cut---
import { getRequestEvent, query } from '$app/server';
import { findUser } from '#lib/server/database.js';

export const getProfile = query(async () => {
	const user = await getUser();

	return user && {
		name: user.name,
		avatar: user.avatar
	};
});

// this query could be called from multiple places, but
// the function will only run once per request
const getUser = query(async () => {
	const { cookies } = getRequestEvent();

	return await findUser(cookies.get('session_id'));
});
```

`RequestEvent`의 일부 속성은 remote function 안에서 다르게 동작합니다.

- 헤더를 설정할 수 없습니다(쿠키 쓰기는 예외이며, 그마저도 `form`과 `command` 함수 안에서만 가능합니다).
- `query` 함수(`query.batch`와 `query.live` 포함) 안에서 `route`, `params`, `url`에 접근하면 에러가 throw됩니다. query는 인수로 캐시되고 사용자가 이동해도 다시 실행되지 않으므로, 이 값에 의존하는 결과는 캐시가 알아채지 못한 채 오래된 값이 됩니다. 대신 페이지의 값을 query의 인수로 전달하세요. [`handle`](hooks#handle) hook에서 쿠키나 헤더로부터 신뢰할 수 있는 컨텍스트를 도출해 `locals`에 넣는 것은 여전히 가능하지만, query 요청에서 `handle`이 보는 URL은 페이지가 아니라 remote endpoint의 URL이라는 점에 유의하세요.
- `form`과 `command` 함수에서 `route`, `params`, `url`은 remote function이 호출된 페이지와 관련된 값이며, SvelteKit이 remote function용으로 만든 endpoint의 URL이 *아닙니다*. 이 값들은 조작될 수 있는 요청의 일부이므로, 사용자가 특정 데이터에 접근할 권한이 있는지 판단하는 데 절대 사용하지 마세요.

## 인증에 미치는 영향 {#Implications-for-authentication}

remote function 호출은 어느 페이지에서든 올 수 있으므로, 요청 이벤트의 URL은 클라이언트가 조작할 수 있습니다. 따라서 인증 검사가 필요한 remote function 안에서 *반드시* 직접 인증 검사를 실행해야 합니다. 이 검사는 공유 헬퍼로 만들 수 있습니다.

```js
/// file: src/lib/server/auth.js
// @filename: ambient.d.ts
interface User {
	id: string;
	name: string;
}

declare namespace App {
	interface Locals {
		user: User | null;
	}
}

// @filename: index.js
// ---cut---
import { redirect } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';

export function requireLogin() {
	const { locals } = getRequestEvent();

	if (!locals.user) redirect(303, '/login');

	return locals.user;
}
```

이제 인증이 필요한 remote function마다 이를 사용하면 됩니다.

```js
/// file: src/lib/projects.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/auth.js' {
	export function requireLogin(): { id: string; name: string };
}

declare module '#lib/server/database.js' {
	export function getProjects(
		userId: string
	): Promise<Array<{ id: string; name: string }>>;
}

// @filename: index.js
// ---cut---
import { query } from '$app/server';
import { requireLogin } from '#lib/server/auth.js';
import { getProjects } from '#lib/server/database.js';

export const getMyProjects = query(async () => {
	const user = requireLogin();

	return await getProjects(user.id);
});
```

> [!NOTE] `redirect`는 `command` 함수 안에서 사용할 수 없으므로, command에서는 대신 [`error(401)`](@sveltejs-kit#error)을 사용해야 합니다.

이제 `getMyProjects`를 호출하는 컴포넌트는 어느 페이지에서 사용하든 사용자가 로그인한 경우에만 렌더링됩니다.

```svelte
<!--- file: src/lib/ProjectList.svelte --->
<script>
	import { getMyProjects } from '#lib/projects.remote.js';
</script>

<ul>
	{#each await getMyProjects() as project (project.id)}
		<li><a href="/projects/{project.id}">{project.name}</a></li>
	{/each}
</ul>
```

## 리다이렉트 {#Redirects}

`query`, `form`, `prerender` 함수 안에서는 [`redirect(...)`](@sveltejs-kit#redirect) 함수를 사용할 수 있습니다. `command` 함수 안에서는 리다이렉트를 피해야 하므로 사용할 수 *없습니다*. (정말 필요하다면 `{ redirect: location }` 객체를 반환하고 클라이언트에서 처리하면 됩니다.)
