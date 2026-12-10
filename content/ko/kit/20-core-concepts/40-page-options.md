---
title: 페이지 옵션
tags: page-options
sourceHash: 387f29ba5673
status: draft
---

기본적으로 SvelteKit은 모든 컴포넌트를 먼저 서버에서 렌더링(또는 [사전 렌더링](glossary#Prerendering))하여 HTML로 클라이언트에 보냅니다. 그다음 브라우저에서 컴포넌트를 다시 렌더링해 상호작용이 가능하게 만드는데, 이 과정을 [*하이드레이션*](glossary#Hydration)이라고 합니다. 이 때문에 컴포넌트는 서버와 브라우저 양쪽에서 모두 실행될 수 있어야 합니다. 이후 SvelteKit은 이어지는 내비게이션을 넘겨받는 [*라우터*](routing)를 초기화합니다.

[`+page.js`](routing#page-page.js)나 [`+page.server.js`](routing#page-page.server.js)에서 옵션을 export하면 페이지별로 이 동작을 각각 제어할 수 있습니다. 공유 [`+layout.js`](routing#layout-layout.js)나 [`+layout.server.js`](routing#layout-layout.server.js)에서 export하면 페이지 그룹 단위로 제어할 수 있습니다. 앱 전체에 옵션을 적용하려면 루트 레이아웃에서 export하세요. 하위 레이아웃과 페이지는 상위 레이아웃에서 설정한 값을 덮어씁니다. 예를 들어 앱 전체에 사전 렌더링을 켜 두고, 동적으로 렌더링해야 하는 페이지에서만 끌 수 있습니다.

이 옵션들은 앱의 영역마다 자유롭게 조합할 수 있습니다. 예를 들어 마케팅 페이지는 최고의 속도를 위해 사전 렌더링하고, 동적 페이지는 SEO와 접근성을 위해 서버에서 렌더링하며, 관리자 영역은 클라이언트에서만 렌더링해 SPA로 만들 수 있습니다. 덕분에 SvelteKit은 매우 유연합니다.

## prerender {#prerender}

앱의 라우트 중 적어도 일부는 빌드 시점에 생성한 단순한 HTML 파일로 표현할 수 있을 것입니다. 이런 라우트는 [*사전 렌더링*](glossary#Prerendering)할 수 있습니다.

```js
/// file: +page.js/+page.server.js/+server.js
export const prerender = true;
```

또는 루트 `+layout.js`나 `+layout.server.js`에 `export const prerender = true`를 설정하고, 사전 렌더링할 수 없다고 명시적으로 표시한 페이지만 제외하고 모두 사전 렌더링할 수도 있습니다.

```js
/// file: +page.js/+page.server.js/+server.js
export const prerender = false;
```

`prerender = true`인 라우트는 동적 SSR에 쓰이는 매니페스트에서 제외되므로 서버(또는 serverless/edge 함수)의 크기가 작아집니다. 라우트를 사전 렌더링하면서 매니페스트에도 포함하고 싶을 때가 있습니다. 예를 들어 `/blog/[slug]` 같은 라우트에서 최신 글이나 인기 글은 사전 렌더링하고, 나머지 롱테일 콘텐츠는 서버에서 렌더링하려는 경우입니다. 이럴 때를 위한 세 번째 옵션 `'auto'`가 있습니다.

```js
/// file: +page.js/+page.server.js/+server.js
export const prerender = 'auto';
```

> [!NOTE] 앱 전체를 사전 렌더링할 수 있다면 [`adapter-static`](adapter-static)을 사용할 수 있습니다. 어떤 정적 웹 서버에서도 쓸 수 있는 파일을 출력합니다.

프리렌더러는 앱의 루트에서 시작해 사전 렌더링할 수 있는 페이지와 `+server.js` 라우트를 찾아 파일을 생성합니다. 각 페이지에서 사전 렌더링 후보인 다른 페이지를 가리키는 `<a>` 요소를 찾아내므로, 보통은 어떤 페이지에 접근해야 하는지 직접 지정할 필요가 없습니다. 프리렌더러가 접근할 페이지를 직접 지정해야 한다면 [`config.prerender.entries`](@sveltejs-kit-vite#prerender)를 사용하거나, 동적 라우트에서 [`entries`](#entries) 함수를 export하세요.

사전 렌더링하는 동안 [`$app/env`]($app-env)에서 가져온 `building` 값은 `true`입니다.

### 서버 라우트 사전 렌더링 {#Prerendering-server-routes}

다른 페이지 옵션과 달리 `prerender`는 `+server.js` 파일에도 적용됩니다. 이 파일들은 레이아웃의 영향을 받지 않지만, 데이터를 가져가는 페이지가 있다면 그 페이지의 기본값을 상속합니다. 예를 들어 `+page.js`에 다음과 같은 `load` 함수가 있다면...

```js
/// file: +page.js
export const prerender = true;

/** @type {import('./$types').PageLoad} */
export async function load({ fetch }) {
	const res = await fetch('/my-server-route.json');
	return await res.json();
}
```

...`src/routes/my-server-route.json/+server.js`에 `export const prerender = false`가 따로 없다면 사전 렌더링 대상으로 취급합니다.

### 사전 렌더링하지 말아야 할 때 {#When-not-to-prerender}

기본 규칙은 이렇습니다. 페이지를 사전 렌더링하려면, 어떤 두 사용자가 직접 접근해도 서버에서 같은 콘텐츠를 받아야 합니다.

> [!NOTE] 모든 페이지가 사전 렌더링에 적합한 것은 아닙니다. 사전 렌더링한 콘텐츠는 모든 사용자에게 똑같이 보입니다. 사전 렌더링한 페이지에서도 `onMount`에서 개인화된 데이터를 가져올 수는 있지만, 처음에 빈 화면이나 로딩 표시가 나타나므로 사용자 경험이 나빠질 수 있습니다.

`src/routes/blog/[slug]/+page.svelte` 같은 라우트처럼 페이지의 매개변수에 따라 데이터를 불러오는 페이지는 여전히 사전 렌더링할 수 있습니다.

사전 렌더링 중에는 [`url.searchParams`](load#Using-URL-data-url)에 접근할 수 없습니다. 사용해야 한다면 브라우저에서만 사용하세요(예: `onMount`).

[action](form-actions)이 있는 페이지는 사전 렌더링할 수 없습니다. 서버가 action의 `POST` 요청을 처리할 수 있어야 하기 때문입니다.

### 라우트 충돌 {#Route-conflicts}

사전 렌더링은 파일 시스템에 쓰기 때문에, 디렉터리와 파일이 같은 이름을 갖게 되는 두 endpoint를 함께 둘 수 없습니다. 예를 들어 `src/routes/foo/+server.js`와 `src/routes/foo/bar/+server.js`는 `foo`와 `foo/bar`를 만들려고 하는데, 이는 불가능합니다.

이런 이유 등으로 항상 파일 확장자를 포함하는 것이 좋습니다. `src/routes/foo.json/+server.js`와 `src/routes/foo/bar.json/+server.js`라면 `foo.json`과 `foo/bar.json` 파일이 충돌 없이 나란히 놓입니다.

*페이지*는 `foo` 대신 `foo/index.html`을 작성해 이 문제를 피합니다.

### 문제 해결 {#Troubleshooting}

'The following routes were marked as prerenderable, but were not prerendered' 같은 에러가 발생한다면, 해당 라우트(페이지라면 상위 레이아웃)에 `export const prerender = true`가 있지만 프리렌더링 크롤러가 그 페이지에 도달하지 못해 사전 렌더링되지 않았다는 뜻입니다.

이런 라우트는 동적으로 서버 렌더링할 수 없으므로, 사용자가 해당 라우트에 접근하면 에러가 발생합니다. 해결 방법은 다음과 같습니다.

* [`config.prerender.entries`](@sveltejs-kit-vite#prerender)나 [`entries`](#entries) 페이지 옵션에서 시작해 링크를 따라가면 SvelteKit이 라우트를 찾을 수 있도록 하세요. 다른 진입점을 크롤링해서 찾을 수 없는 동적 라우트(즉 `[parameters]`가 있는 페이지)는 이 옵션에 링크를 추가하세요. 그렇지 않으면 SvelteKit이 매개변수에 어떤 값을 넣어야 할지 알 수 없어 사전 렌더링되지 않습니다. 사전 렌더링 가능으로 표시하지 않은 페이지는 무시되며, 그 페이지에서 다른 페이지로 가는 링크도 크롤링하지 않습니다. 그 링크 중 일부가 사전 렌더링할 수 있는 페이지여도 마찬가지입니다.
* 서버 사이드 렌더링이 활성화된 다른 사전 렌더링 페이지 중 하나에서 해당 라우트로 가는 링크를 발견할 수 있도록 하세요.
* `export const prerender = true`를 `export const prerender = 'auto'`로 바꾸세요. `'auto'` 라우트는 동적으로 서버 렌더링할 수 있습니다.

## entries {#entries}

SvelteKit은 *진입점*에서 시작해 크롤링하면서 사전 렌더링할 페이지를 자동으로 찾습니다. 기본적으로 동적이지 않은 모든 라우트가 진입점입니다. 예를 들어 다음과 같은 라우트가 있다면...

```sh
/             # non-dynamic
/blog         # non-dynamic
/blog/[slug]  # dynamic, because of `[slug]`
```

...SvelteKit은 `/`와 `/blog`를 사전 렌더링하고, 그 과정에서 `<a href="/blog/hello-world">` 같은 링크를 발견해 사전 렌더링할 새 페이지를 얻습니다.

대부분은 이것으로 충분합니다. 하지만 `/blog/hello-world` 같은 페이지로 가는 링크가 없거나 사전 렌더링되는 페이지에 없을 수도 있습니다. 이럴 때는 SvelteKit에 그 페이지의 존재를 알려야 합니다.

[`config.prerender.entries`](@sveltejs-kit-vite#prerender)로 알려 줄 수도 있고, 동적 라우트에 속한 `+page.js`, `+page.server.js`, `+server.js`에서 `entries` 함수를 export해도 됩니다.

```js
/// file: src/routes/blog/[slug]/+page.server.js
/** @type {import('./$types').EntryGenerator} */
export function entries() {
	return [
		{ slug: 'hello-world' },
		{ slug: 'another-blog-post' }
	];
}

export const prerender = true;
```

`entries`는 `async` 함수일 수 있으므로, 위 예제에서 CMS나 데이터베이스로부터 글 목록을 가져오는 식으로 사용할 수 있습니다.

## ssr {#ssr}

보통 SvelteKit은 페이지를 서버에서 렌더링한 뒤 그 HTML을 클라이언트로 보내고, 클라이언트에서 [하이드레이트](glossary#Hydration)합니다. 사전 렌더링에서 페이지의 전체 내용을 저장하려면 이 과정도 필요합니다.

`ssr`을 `false`로 설정하면 대신 빈 '셸' 페이지를 렌더링합니다. `document` 같은 브라우저 전용 전역 객체를 사용하는 등의 이유로 페이지를 서버에서 렌더링할 수 없을 때 유용합니다. 하지만 대부분의 경우 권장하지 않습니다([부록 참고](glossary#SSR)).

```js
/// file: +page.js
export const ssr = false;
// If both `ssr` and `csr` are `false`, nothing will be rendered!
```

루트 `+layout.js`에 `export const ssr = false`를 추가하면 앱 전체가 클라이언트에서만 렌더링됩니다. 사실상 앱을 [SPA](glossary#SPA)로 만드는 셈입니다. [정적으로 생성하는 사이트](glossary#SSG)를 만드는 것이 목표라면 이렇게 하지 마세요.

> [!NOTE] 페이지 옵션이 모두 불리언이나 문자열 리터럴 값이면 SvelteKit은 정적으로 평가합니다. 그렇지 않으면 옵션을 평가하기 위해 서버에서 `+page.js`나 `+layout.js` 파일을 import합니다(빌드 시점은 물론, 앱이 완전히 정적이 아니라면 런타임에도). 두 번째 경우에는 모듈을 로드할 때 브라우저 전용 코드가 실행되어서는 안 됩니다. 실제로는 브라우저 전용 코드를 `+page.svelte`나 `+layout.svelte` 파일에서 import해야 한다는 뜻입니다.

## csr {#csr}

보통 SvelteKit은 서버에서 렌더링한 HTML을 [하이드레이트](glossary#Hydration)해 상호작용이 가능한 클라이언트 사이드 렌더링(CSR) 페이지로 만듭니다. 일부 페이지는 JavaScript가 전혀 필요하지 않습니다. 많은 블로그 글과 '소개' 페이지가 여기에 해당합니다. 이런 경우에는 CSR을 끌 수 있습니다.

```js
/// file: +page.js
export const csr = false;
// If both `csr` and `ssr` are `false`, nothing will be rendered!
```

CSR을 끄면 클라이언트로 JavaScript를 전혀 보내지 않습니다. 이는 다음을 의미합니다.

* 웹페이지가 HTML과 CSS만으로 동작해야 합니다.
* 모든 Svelte 컴포넌트 안의 `<script>` 태그가 제거됩니다.
* `<form>` 요소를 [점진적으로 향상](form-actions#Progressive-enhancement)할 수 없습니다.
* 링크는 브라우저가 전체 페이지 내비게이션으로 처리합니다.
* 핫 모듈 교체(HMR)가 비활성화됩니다.

개발 중에는(예: HMR을 활용하기 위해) 다음과 같이 `csr`을 켤 수 있습니다.

```js
/// file: +page.js
import { dev } from '$app/env';

export const csr = dev;
```

## trailingSlash {#trailingSlash}

기본적으로 SvelteKit은 URL 끝의 슬래시를 제거합니다. `/about/`에 접속하면 `/about`으로 리다이렉트로 응답합니다. `trailingSlash` 옵션으로 이 동작을 바꿀 수 있으며, 값은 `'never'`(기본값), `'always'`, `'ignore'` 중 하나입니다.

다른 페이지 옵션처럼 `+layout.js`나 `+layout.server.js`에서 이 값을 export하면 모든 하위 페이지에 적용됩니다. `+server.js` 파일에서도 설정을 export할 수 있습니다.

```js
/// file: src/routes/+layout.js
export const trailingSlash = 'always';
```

이 옵션은 [사전 렌더링](#prerender)에도 영향을 줍니다. `trailingSlash`가 `always`이면 `/about` 같은 라우트는 `about/index.html` 파일을 만들고, 그렇지 않으면 정적 웹 서버의 관례에 맞춰 `about.html`을 만듭니다.

> [!NOTE] 끝 슬래시를 무시하는 방식은 권장하지 않습니다. 두 경우에서 상대 경로의 의미가 다르고(`/x`에서 `./y`는 `/y`이지만, `/x/`에서는 `/x/y`입니다), `/x`와 `/x/`가 서로 다른 URL로 취급되어 SEO에 해롭기 때문입니다.

## config {#config}

[adapter](adapters)라는 개념 덕분에 SvelteKit은 다양한 플랫폼에서 실행할 수 있습니다. 플랫폼마다 배포를 세부 조정하는 고유한 설정이 있을 수 있습니다. 예를 들어 Vercel에서는 앱의 일부는 edge에, 나머지는 serverless 환경에 배포하도록 선택할 수 있습니다.

`config`는 최상위에 키-값 쌍을 가진 객체입니다. 그 이상의 구체적인 형태는 사용하는 adapter에 따라 달라집니다. 모든 adapter는 타입 안전성을 위해 import할 수 있는 `Config` 인터페이스를 제공해야 합니다. 자세한 내용은 사용하는 adapter의 문서를 참고하세요.

```js
// @filename: ambient.d.ts
declare module 'some-adapter' {
	export interface Config { runtime: string }
}

// @filename: index.js
// ---cut---
/// file: src/routes/+page.js
/** @type {import('some-adapter').Config} */
export const config = {
	runtime: 'edge'
};
```

`config` 객체는 최상위 수준에서 병합됩니다(더 깊은 수준은 병합하지 *않습니다*). 따라서 상위 `+layout.js`의 값 중 일부만 덮어쓰려 할 때 `+page.js`에서 모든 값을 반복할 필요가 없습니다. 예를 들어 다음 레이아웃 설정을...

```js
/// file: src/routes/+layout.js
export const config = {
	runtime: 'edge',
	regions: 'all',
	foo: {
		bar: true
	}
}
```

...다음 페이지 설정이 덮어쓰면...

```js
/// file: src/routes/+page.js
export const config = {
	regions: ['us1', 'us2'],
	foo: {
		baz: true
	}
}
```

...해당 페이지의 config 값은 `{ runtime: 'edge', regions: ['us1', 'us2'], foo: { baz: true } }`가 됩니다.

## 더 읽을거리 {#Further-reading}

- [튜토리얼: 페이지 옵션](/tutorial/kit/page-options)
