---
title: 프로젝트 구조
sourceHash: 15390c85aa23
status: draft
---

일반적인 SvelteKit 프로젝트는 다음과 같은 모습입니다.

```tree
my-project/
├ src/
│ ├ lib/
│ │ └ [your lib files]
│ ├ routes/
│ │ └ [your routes]
│ ├ service-worker/
│ │ ├ index.js
│ │ └ tsconfig.json
│ ├ app.html
│ ├ error.html
│ ├ hooks.client.js
│ ├ hooks.server.js
│ ├ instrumentation.server.js
│ └ params.js
├ static/
│ └ [your static assets]
├ tests/
│ └ [your tests]
├ package.json
├ tsconfig.json
└ vite.config.js
```

`.gitignore`, `.npmrc` 같은 일반적인 파일도 있습니다. `npx sv create`를 실행할 때 해당 옵션을 선택했다면 `.prettierrc`, `eslint.config.js` 등도 함께 생성됩니다.

## 프로젝트 파일 {#Project-files}

### src {#src}

`src` 디렉터리에는 프로젝트의 핵심이 들어 있습니다. `src/routes`와 `src/app.html`을 제외한 나머지는 모두 선택 사항입니다.

- `lib`에는 라이브러리 코드(유틸리티와 컴포넌트)가 들어 있습니다. [`#lib`]($lib) 별칭으로 가져오거나, [`svelte-package`](packaging)를 사용해 배포용으로 패키징할 수 있습니다.
  - 이름이 `server`인 디렉터리는 깊이에 상관없이 그 안의 모든 코드를 [서버 전용](server-only-modules)으로 표시합니다. SvelteKit은 클라이언트 코드에서 이 코드를 가져오지 못하게 막습니다.
- `routes`에는 애플리케이션의 [라우트](routing)가 들어 있습니다. 하나의 라우트 안에서만 쓰는 다른 컴포넌트도 여기에 함께 둘 수 있습니다.
- `service-worker`에는 [서비스 워커](service-workers)가 들어 있습니다.
- `app.html`은 페이지 템플릿으로, 다음 플레이스홀더를 포함하는 HTML 문서입니다.
  - `%sveltekit.head%` — 앱에 필요한 `<link>`와 `<script>` 요소, 그리고 `<svelte:head>`의 내용
  - `%sveltekit.body%` — 렌더링된 페이지의 마크업. 브라우저 확장 프로그램이 요소를 삽입했다가 하이드레이션 과정에서 그 요소가 제거되어 생기는 버그를 막으려면, `<body>` 바로 안이 아니라 `<div>` 같은 요소 안에 두어야 합니다. 그렇지 않으면 SvelteKit이 개발 중에 경고합니다.
  - `%sveltekit.assets%` — 지정된 경우 [`paths.assets`](@sveltejs-kit-vite#paths), 그렇지 않으면 [`paths.base`](@sveltejs-kit-vite#paths)에 대한 상대 경로
  - `%sveltekit.nonce%` — 수동으로 포함한 링크와 스크립트에 쓰는 [CSP](@sveltejs-kit-vite#csp) nonce (사용하는 경우)
  - `%sveltekit.env.[NAME]%` - 렌더링 시점에 `[NAME]` 환경 변수의 값으로 바뀝니다. 이 변수는 `src/env`에 공개 변수로 정의되어 있어야 합니다. 일치하는 변수가 없으면 `''`로 대체됩니다.
  - `%sveltekit.version%` — 앱 버전. [`version`](@sveltejs-kit-vite#version) 설정으로 지정할 수 있습니다.
- `error.html`은 다른 모든 방법이 실패했을 때 렌더링되는 페이지입니다. 다음 플레이스홀더를 포함할 수 있습니다.
  - `%sveltekit.status%` — HTTP 상태
  - `%sveltekit.error.message%` — 에러 메시지
- `hooks.client.js`에는 클라이언트 [hooks](hooks)가 들어 있습니다.
- `hooks.server.js`에는 서버 [hooks](hooks)가 들어 있습니다.
- `params.js`에는 앱에 필요한 [param matcher](advanced-routing#Matching)가 들어 있습니다.
- `instrumentation.server.js`에는 [옵저버빌리티](observability) 설정과 계측 코드가 들어 있습니다.
  - adapter의 지원이 필요합니다. adapter가 이를 지원한다면, 애플리케이션 코드를 로드하고 실행하기 전에 먼저 실행됩니다.

(프로젝트에 `.js` 파일이 들어 있을지 `.ts` 파일이 들어 있을지는 프로젝트를 만들 때 TypeScript 사용을 선택했는지에 따라 달라집니다.)

프로젝트를 설정할 때 [Vitest](https://vitest.dev)를 추가했다면, 단위 테스트는 `src` 디렉터리에 `.test.js` 확장자로 둡니다.

### static {#static}

`robots.txt`처럼 이름을 바꾸지 않고 그대로 제공해야 하는 정적 에셋은 모두 여기에 둡니다. 일반적으로 `static/`에 두는 에셋은 최소화하고, 대신 `import`로 가져오는 편이 좋습니다. `import`를 사용하면 [Vite의 내장 처리](images#Vite's-built-in-handling)가 내용의 해시를 기반으로 에셋에 고유한 이름을 부여하므로 캐시할 수 있습니다.

### tests {#tests}

프로젝트를 설정할 때 브라우저 테스트용으로 [Playwright](https://playwright.dev/)를 추가했다면, 테스트는 이 디렉터리에 둡니다.

### package.json {#package.json}

`package.json` 파일의 `devDependencies`에는 `@sveltejs/kit`, `svelte`, `vite`가 반드시 포함되어야 합니다.

`npx sv create`로 프로젝트를 만들면 `package.json`에 `"type": "module"`도 들어 있습니다. 이는 `.js` 파일을 `import`와 `export` 키워드를 쓰는 네이티브 JavaScript 모듈로 해석한다는 뜻입니다. 레거시 CommonJS 파일은 `.cjs` 확장자를 써야 합니다.

### vite.config.js {#vite.config.js}

SvelteKit 프로젝트는 사실상 [`@sveltejs/kit/vite`](@sveltejs-kit-vite) 플러그인과 그 밖의 [Vite 설정](https://vitejs.dev/config/)을 사용하는 [Vite](https://vitejs.dev) 프로젝트입니다. 이 플러그인은 Svelte와 SvelteKit의 [설정](@sveltejs-kit-vite)을 받습니다.

### tsconfig.json {#tsconfig.json}

이 파일(`.ts` 파일보다 타입 검사를 하는 `.js` 파일을 선호한다면 `jsconfig.json`)은 `npx sv create` 중에 타입 검사를 추가한 경우 TypeScript를 설정합니다. SvelteKit은 특정 설정이 정해진 방식으로 지정되어 있어야 동작하므로, 직접 작성한 설정이 `extends`하는 [TypeScript 설정 모듈]($app-tsconfig)을 생성합니다.

## 기타 파일 {#Other-files}

### .svelte-kit {#.svelte-kit}

프로젝트를 개발하고 빌드하는 동안 SvelteKit은 `.svelte-kit` 디렉터리에 파일을 생성합니다([`outDir`](@sveltejs-kit-vite#outDir)로 변경할 수 있습니다). 이 디렉터리의 내용은 무시해도 되고 언제든 삭제해도 됩니다. 다음에 `dev`나 `build`를 실행할 때 다시 생성됩니다.
