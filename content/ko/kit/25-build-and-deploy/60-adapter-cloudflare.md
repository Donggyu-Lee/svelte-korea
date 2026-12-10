---
title: Cloudflare
sourceHash: e66f54306504
status: draft
---

[Cloudflare Workers](https://workers.cloudflare.com/)에 배포하려면 [`adapter-cloudflare`](https://github.com/sveltejs/kit/tree/main/packages/adapter-cloudflare)를 사용하세요.

이 adapter는 [`adapter-auto`](adapter-auto)를 사용할 때 기본으로 설치됩니다. Cloudflare를 계속 사용할 계획이라면 [`adapter-auto`](adapter-auto)에서 이 adapter를 직접 사용하도록 바꿀 수 있습니다. 그러면 로컬 개발 중에 `cloudflare:workers`가 에뮬레이션되고, 타입 선언이 자동으로 적용되며, Cloudflare 전용 옵션을 설정할 수 있습니다.

## 비교 {#Comparisons}

- `adapter-cloudflare` – 모든 SvelteKit 기능을 지원하며, Cloudflare Workers Static Assets용으로 빌드합니다
- `adapter-cloudflare-workers` – 더 이상 사용되지 않습니다. 모든 SvelteKit 기능을 지원하며, Cloudflare Workers Sites용으로 빌드합니다
- `adapter-static` – 클라이언트 사이드 정적 에셋만 생성하며, Cloudflare Workers Static Assets 및 Cloudflare Pages와 호환됩니다

## 사용법 {#Usage}

[`npx sv add sveltekit-adapter="adapter:cloudflare"`](/docs/cli/sveltekit-adapter)를 실행하거나, `npm i -D @sveltejs/adapter-cloudflare`로 설치한 뒤 `vite.config.js`에 adapter를 추가하세요.

```js
// @errors: 2307
/// file: vite.config.js
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				// See below for an explanation of these options
				persistState: true,
				remoteBindings: true,
				worker: true
			})
		})
	]
});
```

## 옵션 {#Options}

### persistState {#persistState}

Cloudflare의 [Vite 플러그인 문서](https://developers.cloudflare.com/workers/vite-plugin/reference/api/#interface-pluginconfig)에 있는 `persistState`를 참고하세요.

### remoteBindings {#remoteBindings}

Cloudflare의 [Vite 플러그인 문서](https://developers.cloudflare.com/workers/vite-plugin/reference/api/#interface-pluginconfig)에 있는 `remoteBindings`를 참고하세요.

### worker {#worker}

Worker를 빌드할지 여부입니다. 기본값은 `true`입니다. 정적 에셋만 배포하려면 `false`로 설정하세요. 이 경우 [`assets.notFoundHandling`](https://developers.cloudflare.com/workers/static-assets/#routing-behavior)이 아직 설정되어 있지 않다면 `"404-page"`로 설정됩니다.

## 배포 {#Deployment}

Cloudflare CLI에서 `npx cf deploy`를 실행해 애플리케이션을 배포하거나, [Cloudflare Git 통합](https://developers.cloudflare.com/workers/ci-cd/builds/)을 사용해 푸시할 때마다 자동으로 빌드하고 배포할 수 있습니다.

## 런타임 API {#Runtime-APIs}

[`env`](https://developers.cloudflare.com/workers/runtime-apis/fetch-event#parameters) 객체에는 프로젝트의 [바인딩](https://developers.cloudflare.com/workers/runtime-apis/bindings/)(KV/DO 네임스페이스 등)이 들어 있습니다. [`cloudflare:workers`](https://developers.cloudflare.com/workers/runtime-apis/bindings/#importing-env-as-a-global) 모듈에서 가져올 수 있습니다.

```js
/// file: +server.js
// @filename: ambient.d.ts
declare module 'cloudflare:workers' {
	export const env: {
		YOUR_DURABLE_OBJECT_NAMESPACE: import('@cloudflare/workers-types').DurableObjectNamespace;
	};
}
// @filename: +server.js
// ---cut---
// @errors: 2355 2322
import { env } from 'cloudflare:workers';

/** @type {import('./$types').RequestHandler} */
export async function POST() {
	const x = env.YOUR_DURABLE_OBJECT_NAMESPACE.idFromName('x');
}
```

> [!NOTE] 환경 변수에는 SvelteKit에 내장된 [`$app/env/*` 모듈](environment-variables)을 우선 사용하는 것이 좋습니다.

이 타입을 앱에서 사용하려면 Cloudflare의 [생성된 타입](https://developers.cloudflare.com/workers/vite-plugin/v2-beta/#generated-types) 문서를 참고하세요.

### 로컬에서 테스트하기 {#Testing-locally}

Cloudflare 전용 값은 개발 중에 에뮬레이션됩니다. 로컬 [바인딩](https://developers.cloudflare.com/workers/runtime-apis/bindings/)은 `cloudflare.config.ts` 파일을 바탕으로 생성되며, 개발과 미리보기 중에 `env`를 채우는 데 사용됩니다.

사이트를 빌드한 뒤 `vite preview`를 실행하면 Cloudflare의 로컬 `workerd` 런타임에서 빌드된 Worker를 테스트할 수 있습니다.

> [!NOTE] worker에서 커스텀 클래스를 내보내야 하는 [Durable Objects](https://developers.cloudflare.com/durable-objects/)와 [Workflows](https://developers.cloudflare.com/workflows/)는 현재 지원되지 않습니다.

> [!LEGACY] 이전에 `wrangler dev`를 사용했다면 [마이그레이션 가이드](https://developers.cloudflare.com/workers/vite-plugin/reference/migrating-from-wrangler-dev/)를 살펴보세요.

## 헤더와 리다이렉트 {#Headers-and-redirects}

Cloudflare 전용 파일인 [`_headers`](https://developers.cloudflare.com/workers/static-assets/headers/)와 [`_redirects`](https://developers.cloudflare.com/workers/static-assets/redirects/)를 프로젝트 루트 폴더에 두면 이미지 같은 정적 에셋 응답에 적용할 수 있습니다.

단, SvelteKit이 동적으로 렌더링하는 응답에는 효과가 없습니다. 이 경우 [server endpoint](routing#server)나 [`handle`](hooks#handle) hook에서 커스텀 헤더나 리다이렉트 응답을 반환하세요.

## 문제 해결 {#Troubleshooting}

### Worker 크기 제한 {#Worker-size-limits}

Worker 파일이 최소화(minification) 후에도 [크기 제한](https://developers.cloudflare.com/workers/platform/limits/#worker-size)을 초과하면 애플리케이션 배포가 실패합니다. 보통은 이 제한에 걸릴 일이 거의 없지만, 일부 큰 라이브러리 때문에 발생할 수 있습니다. 이 경우 해당 라이브러리를 클라이언트 사이드에서만 가져오도록 하면 worker 크기를 줄일 수 있습니다. 자세한 내용은 [FAQ](./faq#How-do-I-use-a-client-side-library-accessing-document-or-window)를 참고하세요.

### 파일 시스템 접근 {#Accessing-the-file-system}

Cloudflare Workers에서는 `fs`를 사용할 수 없습니다.

대신 `$app/server`의 [`read`]($app-server#read) 함수로 파일에 접근하세요. 이 함수는 배포된 공개 에셋 위치에서 파일을 가져오는 방식으로 동작합니다.

또는 해당 라우트를 [사전 렌더링](page-options#prerender)할 수도 있습니다.

### JavaScript가 아닌 모듈 {#Non-JavaScript-modules}

`.txt`, `.html`, `.sql`, `.bin` 가져오기는 [파일 내용을 반환하는 기본 동작](https://developers.cloudflare.com/workers/vite-plugin/reference/non-javascript-modules/) 대신 Vite가 처리합니다. 파일 내용을 문자열로 얻으려면 import에 `?raw`를 붙이고, [`read`]($app-server#read)에 전달할 수 있는 URL을 얻으려면 `?url`을 붙이세요.

## Wrangler에서 마이그레이션하기 {#Migrating-from-Wrangler}

[Cloudflare CLI](https://developers.cloudflare.com/cf/)와 `cloudflare.config.ts` 파일이 Wrangler와 `wrangler.jsonc`를 대체합니다. 자세한 안내는 Cloudflare의 [`cf` 마이그레이션 가이드](https://developers.cloudflare.com/cf/wrangler/)를 참고하세요.

## Cloudflare Pages에서 마이그레이션하기 {#Migrating-from-Cloudflare-Pages}

Cloudflare Workers로 마이그레이션하는 방법은 다음과 같습니다.

1. Wrangler 설정에 `pages_build_output_dir`이 있다면 제거합니다.
2. adapter의 `routes` 옵션과 모든 `_routes.json` 파일을 제거합니다.
3. `wrangler pages dev`를 `vite preview`로, `wrangler pages deploy`를 `cf deploy`로 바꿉니다. 자동 배포에는 Pages Git 통합 대신 [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)를 사용하세요.

지원되는 기능을 비교하려면 Cloudflare의 [Workers와 Pages 호환성 표](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#compatibility-matrix)를 참고하세요.

## Workers Sites에서 마이그레이션하기 {#Migrating-from-Workers-Sites}

Cloudflare는 더 이상 [Workers Sites](https://developers.cloudflare.com/workers/configuration/sites/configuration/) 사용을 권장하지 않으며, 대신 [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)를 사용하길 권장합니다. 마이그레이션하려면 `@sveltejs/adapter-cloudflare-workers`를 `@sveltejs/adapter-cloudflare`로 바꾸고, Cloudflare 설정 파일에서 `site` 관련 설정을 모두 제거하세요.

```js
// @errors: 2307
/// file: vite.config.js
+++import adapter from '@sveltejs/adapter-cloudflare';+++
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			+++adapter: adapter()+++
		})
	]
});
```

### wrangler.toml {#wrangler.toml}

```toml
/// file: wrangler.toml
---site.bucket = ".cloudflare/public"---
```

### wrangler.jsonc {#wrangler.jsonc}

```jsonc
/// file: wrangler.jsonc
{
---	"site": {
		"bucket": ".cloudflare/public"
	}---
}
```
