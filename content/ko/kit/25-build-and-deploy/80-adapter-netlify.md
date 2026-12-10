---
title: Netlify
sourceHash: 5415ea1521c5
status: draft
---

Netlify에 배포하려면 [`adapter-netlify`](https://github.com/sveltejs/kit/tree/main/packages/adapter-netlify)를 사용하세요.

이 adapter는 [`adapter-auto`](adapter-auto)를 사용할 때 기본으로 설치됩니다. 하지만 프로젝트에 직접 추가하면 Netlify 전용 옵션을 지정할 수 있습니다.

## 사용법 {#Usage}

[`npx sv add sveltekit-adapter="adapter:netlify"`](/docs/cli/sveltekit-adapter)를 실행하거나, `npm i -D @sveltejs/adapter-netlify`로 설치한 뒤 `vite.config.js`에 adapter를 추가하세요.

```js
// @errors: 2307
/// file: vite.config.js
import adapter from '@sveltejs/adapter-netlify';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				// See below for an explanation of these options
				edge: false,
				nodeVersion: 'nodejs24.x',
				split: false,
				publish: 'build'
			})
		})
	]
});
```

## 옵션 {#Options}

### `edge` {#edge}

`true`이면 앱이 일반적인 Node 기반 함수 대신 [Netlify Edge Function](https://docs.netlify.com/build/edge-functions/overview/)으로 배포됩니다.

`nodeVersion` 옵션과 함께 사용할 수 없습니다.

### `nodeVersion` {#nodeVersion}

서버리스 함수에 사용할 [Node.js 버전](https://docs.netlify.com/build/functions/configuration/#nodejs-version-for-runtime)입니다. 지원하는 값은 `'nodejs22.x'`와 `'nodejs24.x'`입니다.

`edge: true`와 함께 사용할 수 없습니다.

### `split` {#split}

`true`이면 앱 전체를 하나의 함수로 만들지 않고 여러 함수로 나눕니다.

### `publish` {#publish}

사전 렌더링한 페이지와 정적 에셋(`static`의 내용과 SvelteKit이 생성한 클라이언트 사이드 JS 및 CSS)을 기록할 디렉터리입니다. 기본값은 `build`입니다.

## SvelteKit 기능을 대체하는 Netlify 기능 {#Netlify-alternatives-to-SvelteKit-functionality}

Netlify 기능에 의존하지 않고 SvelteKit이 직접 제공하는 기능만으로 앱을 만들 수 있습니다. SvelteKit 버전의 기능을 사용하면 개발 모드에서도 쓸 수 있고, 통합 테스트로 검증할 수 있으며, 나중에 Netlify를 떠나 다른 adapter로 바꿔도 그대로 동작합니다. 다만 상황에 따라서는 Netlify 버전의 기능을 쓰는 편이 유리할 수 있습니다. 이미 Netlify에서 호스팅 중인 앱을 SvelteKit으로 마이그레이션하는 경우가 한 예입니다.

### `_headers`와 `_redirects` {#_headers-and-_redirects}

Netlify 전용 [`_headers`](https://docs.netlify.com/routing/headers/#syntax-for-the-headers-file) 파일과 [`_redirects`](https://docs.netlify.com/routing/redirects/redirect-options/) 파일을 프로젝트 루트 폴더에 두면 이미지 같은 정적 에셋 응답에 적용할 수 있습니다. `netlify.toml`에서 [`[[redirects]]`](https://docs.netlify.com/routing/redirects/#syntax-for-the-netlify-configuration-file)를 사용할 수도 있습니다.

### Netlify Forms {#Netlify-Forms}

1. [여기](https://docs.netlify.com/forms/setup/#html-forms)에 설명된 대로 Netlify HTML 폼을 만드세요. 예를 들어 `/routes/contact/+page.svelte`에 만듭니다. (숨겨진 `form-name` input 요소를 추가하는 것을 잊지 마세요!)
2. Netlify의 빌드 봇은 배포 시점에 HTML 파일을 파싱합니다. 따라서 폼은 HTML로 [사전 렌더링](page-options#prerender)되어야 합니다. `contact.svelte`에 `export const prerender = true`를 추가해 해당 페이지만 사전 렌더링하거나, `prerender.force: true` 옵션을 설정해 모든 페이지를 사전 렌더링할 수 있습니다.
3. Netlify 폼에 `<form netlify ... action="/success">`처럼 [사용자 지정 성공 메시지](https://docs.netlify.com/forms/setup/#success-messages)가 있다면, 이에 대응하는 `/routes/success/+page.svelte`가 존재하고 사전 렌더링되는지 확인하세요.

### Netlify Functions {#Netlify-Functions}

이 adapter를 사용하면 SvelteKit endpoint가 [Netlify Functions](https://docs.netlify.com/functions/overview/)로 호스팅됩니다. Netlify 함수 핸들러에는 [Netlify Identity](https://docs.netlify.com/visitor-access/identity/) 정보를 비롯한 추가 컨텍스트가 있습니다. hooks와 `+page.server` 또는 `+layout.server` endpoint 안에서 `event.platform.context` 필드로 이 컨텍스트에 접근할 수 있습니다. adapter 설정에서 `edge` 속성이 `false`이면 [서버리스 함수](https://docs.netlify.com/functions/overview/)이고, `true`이면 [엣지 함수](https://docs.netlify.com/edge-functions/overview/#app)입니다.

```js
// @errors: 2339
// @filename: ambient.d.ts
/// <reference types="@sveltejs/adapter-netlify" />
// @filename: +page.server.js
// ---cut---
/// file: +page.server.js
/** @type {import('./$types').PageServerLoad} */
export const load = async (event) => {
	const context = event.platform?.context;
	console.log(context); // shows up in your functions log in the Netlify app
};
```

또한 별도의 디렉터리를 만들고 `netlify.toml` 파일에 설정을 추가하면 직접 만든 Netlify 함수를 추가할 수 있습니다. 예를 들면 다음과 같습니다.

```toml
[build]
	command = "npm run build"
	publish = "build"

[functions]
	directory = "functions"
```

## 문제 해결 {#Troubleshooting}

### 파일 시스템 접근 {#Accessing-the-file-system}

엣지 배포에서는 `fs`를 사용할 수 없습니다.

서버리스 배포에서는 `fs`를 *사용할 수는* 있지만, 프로젝트의 파일이 배포본으로 복사되지 않기 때문에 기대한 대로 동작하지 않습니다. 대신 `$app/server`의 [`read`]($app-server#read) 함수로 파일에 접근하세요. 이 함수는 배포된 공개 에셋 위치에서 파일을 가져오므로 엣지 배포에서도 동작합니다.

아니면 해당 라우트를 [사전 렌더링](page-options#prerender)하는 방법도 있습니다.
