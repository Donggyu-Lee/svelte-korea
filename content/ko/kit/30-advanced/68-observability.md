---
title: Observability
sourceHash: 27f4a2a26793
status: draft
---

<blockquote class="since note">
	<p>Available since 2.31</p>
</blockquote>

애플리케이션이 어떻게 동작하는지 관찰해야 할 때가 있습니다. 성능을 개선하거나 골치 아픈 버그의 근본 원인을 찾으려는 경우가 그렇습니다. 이를 돕기 위해 SvelteKit은 다음 항목에 대해 서버 사이드 [OpenTelemetry](https://opentelemetry.io) span을 내보낼 수 있습니다.

- [`handle`](hooks#handle) hook과 [`sequence`](@sveltejs-kit-hooks#sequence)로 실행되는 `handle` 함수(이들은 서로의 자식, 그리고 루트 `handle` hook의 자식으로 표시됩니다)
- 서버 `load` 함수와 서버에서 실행되는 유니버설 [`load`](load) 함수
- [Form action](form-actions)
- [`+server`](routing#server) 핸들러
- [Remote function](remote-functions)

하지만 SvelteKit에 span을 내보내라고 지시하는 것만으로는 충분하지 않습니다. span을 확인하려면 어딘가에서 실제로 수집해야 합니다. SvelteKit은 트레이싱 설정과 계측(instrumentation) 코드를 작성하는 위치로 `src/instrumentation.server.ts`를 제공합니다. 이 파일이 있으면 (배포 플랫폼이 이를 지원하고 adapter가 이 파일을 인식하는 경우) 애플리케이션 코드보다 먼저 로드됩니다.

SvelteKit에 내장된 span 방출을 활성화하려면 `vite.config.js`에서 SvelteKit 플러그인의 `tracing.server` 옵션을 `true`로 설정하세요.

```js
/// file: vite.config.js
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			+++tracing: {
				server: true
			}+++
		})
	]
});
```

> [!NOTE] 트레이싱, 그리고 더 나아가 observability 계측에는 무시할 수 없는 오버헤드가 있을 수 있습니다. 트레이싱을 전면 도입하기 전에 정말 필요한지 따져 보세요. 개발 환경과 프리뷰 환경에서만 켜는 편이 더 적절할 수도 있습니다.

## 내장 트레이싱 확장하기 {#Augmenting-the-built-in-tracing}

SvelteKit은 요청 이벤트에서 `root` span과 `current` span에 접근할 수 있게 해 줍니다. root span은 루트 `handle` 함수와 연결된 span이고, current span은 상황에 따라 `handle`, `load`, form action, `+server` 핸들러, remote function 중 하나와 연결될 수 있습니다. 이 span에는 기록하고 싶은 어트리뷰트를 자유롭게 추가할 수 있습니다.

```js
/// file: #lib/authenticate.ts

// @filename: ambient.d.ts
declare module '#lib/auth-core.js' {
	export function getAuthenticatedUser(): Promise<{ id: string }>
}

// @filename: index.js
// ---cut---
import { getRequestEvent } from '$app/server';
import { getAuthenticatedUser } from '#lib/auth-core.js';

async function authenticate() {
	const user = await getAuthenticatedUser();
	const event = getRequestEvent();
	event.tracing.root.setAttribute('userId', user.id);
}
```

## 개발 환경 빠른 시작 {#Development-quickstart}

첫 번째 트레이스를 보려면 로컬 수집기(collector)를 설정해야 합니다. 이 예시에서는 사용하기 쉬운 빠른 시작 명령을 제공하는 [Jaeger](https://www.jaegertracing.io/docs/getting-started/)를 사용합니다. 수집기가 로컬에서 실행 중이라면 다음 단계를 따르세요.

- 앞서 설명한 대로 `vite.config.js` 파일에서 트레이싱을 활성화하고, `src/instrumentation.server.js`를 만듭니다(SvelteKit이 자동으로 로드합니다).
- 패키지 매니저로 필요한 의존성을 설치합니다.
  ```sh
  npm i @opentelemetry/sdk-node @opentelemetry/auto-instrumentations-node @opentelemetry/exporter-trace-otlp-proto import-in-the-middle
  ```
- 다음 내용으로 `src/instrumentation.server.js`를 만듭니다.

```js
// @errors: 2307
/// file: src/instrumentation.server.js
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto';
import { register } from 'import-in-the-middle/register-hooks.mjs';

register();

const sdk = new NodeSDK({
	serviceName: 'test-sveltekit-tracing',
	traceExporter: new OTLPTraceExporter(),
	instrumentations: [getNodeAutoInstrumentations()]
});

sdk.start();
```

이제 서버 사이드 요청이 트레이스를 생성하기 시작하며, Jaeger 웹 콘솔 [localhost:16686](http://localhost:16686)에서 확인할 수 있습니다.

> [!NOTE] `import-in-the-middle/register-hooks.mjs`는 [`module.registerHooks()`](https://nodejs.org/api/module.html#moduleregisterhooksoptions)를 통해 로더를 등록하며, 이 hook은 애플리케이션 스레드에서 동기적으로 실행됩니다. 따라서 이전의 `module.register()` 기반 설정에서 필요했던 스레드 간 메시지 채널을 사용하지 않습니다.
>
> 동기 로더에는 Node.js 22.22.3+, 24.11.1+, 25.1.0+ 또는 26.0.0+가 필요합니다. 더 오래된 Node.js 버전에서는 `register()`가 에러를 던집니다. 이런 버전도 지원해야 한다면 비동기 로더로 대체하세요.
>
> ```js
> // @errors: 2307
> /// file: src/instrumentation.server.js
> import { NodeSDK } from '@opentelemetry/sdk-node';
> import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
> import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto';
> import { register, supportsSyncHooks } from 'import-in-the-middle/register-hooks.mjs';
> import { createAddHookMessageChannel } from 'import-in-the-middle';
> import { register as registerAsync } from 'node:module';
>
> if (supportsSyncHooks()) {
> 	register();
> } else {
> 	const { registerOptions } = createAddHookMessageChannel();
> 	registerAsync('import-in-the-middle/hook.mjs', import.meta.url, registerOptions);
> }
>
> const sdk = new NodeSDK({
> 	serviceName: 'test-sveltekit-tracing',
> 	traceExporter: new OTLPTraceExporter(),
> 	instrumentations: [getNodeAutoInstrumentations()]
> });
>
> sdk.start();
> ```
>
> 비동기 `module.register()` API는 Node.js 25.9.0에서 사용 중단(deprecated)되었고 26.0.0부터는 런타임 사용 중단 경고를 출력합니다. 따라서 사용 중인 Node.js 버전이 지원한다면 가급적 동기 방식을 쓰세요.

## `@opentelemetry/api` {#opentelemetry-api}

SvelteKit은 span을 생성하기 위해 `@opentelemetry/api`를 사용합니다. 트레이스가 필요 없는 사용자의 설치 크기나 런타임 성능에 영향이 없도록, 이 패키지는 선택적 피어 의존성으로 선언되어 있습니다. 대부분의 경우 SvelteKit의 span을 수집하도록 애플리케이션을 설정하다 보면 `@opentelemetry/sdk-node`나 `@vercel/otel` 같은 라이브러리를 설치하게 됩니다. 이 라이브러리들은 다시 `@opentelemetry/api`에 의존하므로 SvelteKit의 의존성도 함께 충족됩니다. SvelteKit이 `@opentelemetry/api`를 찾을 수 없다는 에러를 표시한다면 아직 트레이스 수집을 설정하지 않았기 때문일 수 있습니다. 이미 설정했는데도 에러가 계속 보인다면 `@opentelemetry/api`를 직접 설치하세요.

## 번들링 관련 주의사항 {#Bundling-caveats}

OpenTelemetry 자동 계측은 일반적으로 import를 가로채서 모듈의 export를 계측된 버전으로 교체하거나 감싸는 방식으로 동작합니다. 위 예시에서 `import-in-the-middle`이 하는 일이 바로 이것입니다. ESM 모듈의 export는 불변이므로, 계측 대상 모듈이 평가되기 전에 인터셉터가 설치되어 있어야 합니다. `instrumentation.server.js`가 특별한 진입점인 이유가 여기에 있습니다. SvelteKit은 애플리케이션 코드를 동적으로 import하기 전에 이 파일이 먼저 실행되도록 조정합니다. 의도된 순서는 다음과 같습니다.

1. `instrumentation.server.js`가 `my-database-library`용 인터셉터를 등록합니다.
2. 애플리케이션이 `my-database-library`를 import합니다.
3. 인터셉터가 import를 감지하고 계측된 export를 반환합니다.

번들링은 두 가지 방식으로 이 순서를 방해할 수 있습니다.

첫째, 번들러가 `instrumentation.server.js`가 import하는 코드와 애플리케이션 코드를 같은 공유 청크에 넣을 수 있습니다. 그러면 계측을 초기화하려고 그 청크를 import하는 순간, 인터셉터가 설치되기 전에 애플리케이션 코드가 평가될 수 있습니다. 애플리케이션이 동적으로 import될 때쯤이면 모듈은 이미 ESM 모듈 캐시에 들어 있어서 계측하기에는 너무 늦습니다.

피할 수 없는 선후 관계 문제(닭이 먼저냐 달걀이 먼저냐)도 있습니다. [`$app/env/*` 모듈](environment-variables)을 import하면 `src/env.js` 모듈과 그 의존성이 평가됩니다. 이 때문에 `src/env`가 import하는 모듈은 계측이 가로챌 수 없습니다. 그 모듈은 `instrumentation.server.js`가 시작되기 전에 먼저 실행되어야 하기 때문입니다. 따라서 계측이 필요한 것은 `src/env.js`에서 import하지 마세요.

둘째, 번들러가 계측하려는 모듈을 인라인하거나 변환할 수 있습니다. 예를 들어 다음 코드를

```js
// @errors: 2307 example library
import { query } from 'my-database-library';
```

애플리케이션 청크에 직접 삽입된 코드로 바꾸거나 `import { query } from './chunks/abc.js'` 같은 import로 바꿀 수 있습니다. 그러면 런타임에는 인터셉터가 감지할 `my-database-library` import가 더 이상 존재하지 않습니다. 트리 셰이킹과 export 재작성도 OpenTelemetry 계측이 인식하지 못하는 형태로 모듈의 구조를 바꿀 수 있습니다.

SvelteKit은 런타임과 사용자의 계측이 같은 모듈 인스턴스를 공유하도록 `@opentelemetry/api`를 자동으로 외부화(externalize)합니다. 다른 라이브러리가 기대한 대로 계측되지 않는다면 Vite가 해당 라이브러리를 서버 번들에 포함하지 않도록 지정하세요.

```js
/// file: vite.config.js
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	ssr: {
		external: ['my-database-library']
	}
});
```

외부화하면 서버 출력에 `my-database-library`라는 bare import가 그대로 남습니다. 그러면 Node.js가 `instrumentation.server.js`가 인터셉터를 등록한 뒤 런타임에 해당 패키지를 로드하므로, 계측이 패키지를 감쌀 기회를 얻습니다. 계측 대상 패키지와, 계측이 인식해야 하는 import를 가진 패키지를 외부화하세요. 애플리케이션 소스 파일은 외부화하지 말고, 의존성을 무분별하게 외부화하는 것도 피하세요. 의존성이 해석되고 배포되는 방식이 달라질 수 있습니다.

런타임에 필요한 의존성은 배포된 애플리케이션에서 사용할 수 있도록 `devDependencies`가 아닌 `dependencies`에 나열해야 합니다. `adapter-node`도 Vite 출력을 번들링할 때 이 구분을 활용합니다. `dependencies`에 나열된 패키지는 딥 import를 포함해 최종 번들에서 자동으로 외부에 유지합니다. 그래도 앞선 SSR 빌드 단계에서 Vite가 패키지를 번들링하지 않게 하려면 `ssr.external`이 필요할 수 있습니다.

다른 공식 adapter는 `dependencies` 기반 외부화 규칙을 자체적으로 적용하지 않습니다. 일부 adapter나 배포 플랫폼은 자체적인 트레이싱 또는 번들링 단계를 수행하고, 어떤 곳은 런타임 패키지 import를 아예 지원하지 않습니다. 이런 환경에서는 Vite의 `ssr.external` 설정만으로는 충분하지 않거나 지원되지 않을 수 있습니다. 해당 의존성을 외부로 유지할 수 있는지는 adapter 또는 플랫폼 문서에서 확인하세요.
