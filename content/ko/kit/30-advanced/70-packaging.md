---
title: 패키징
sourceHash: 4bf90897eef5
status: draft
---

`@sveltejs/package` 패키지를 사용하면 SvelteKit으로 앱뿐 아니라 컴포넌트 라이브러리도 빌드할 수 있습니다(`npx sv create`에는 이를 설정해 주는 옵션이 있습니다).

앱을 만들 때는 `src/routes`의 내용이 외부에 공개되는 부분이고, [`src/lib`]($lib)에는 앱의 내부 라이브러리가 들어갑니다.

컴포넌트 라이브러리는 SvelteKit 앱과 구조가 완전히 같지만, `src/lib`가 외부에 공개되는 부분이고 루트의 `package.json`이 패키지를 배포하는 데 쓰인다는 점이 다릅니다. `src/routes`는 라이브러리와 함께 제공하는 문서나 데모 사이트일 수도 있고, 개발 중에 사용하는 샌드박스일 수도 있습니다.

`@sveltejs/package`의 `svelte-package` 명령을 실행하면 `src/lib`의 내용을 가져와 `dist` 디렉터리(이 경로는 [설정](#Options)할 수 있습니다)를 생성하며, 여기에는 다음이 들어 있습니다.

- `src/lib`의 모든 파일. Svelte 컴포넌트는 전처리되고, TypeScript 파일은 JavaScript로 트랜스파일됩니다.
- Svelte, JavaScript, TypeScript 파일에 대해 생성되는 타입 정의(`d.ts` 파일). 이를 위해 `typescript >= 4.0.0`을 설치해야 합니다. 타입 정의는 구현 파일 옆에 놓이며, 직접 작성한 `d.ts` 파일은 그대로 복사됩니다. [생성을 끌 수도](#Options) 있지만 권장하지 않습니다. 라이브러리를 사용하는 사람이 TypeScript를 쓸 수 있고, 그러려면 이 타입 정의 파일이 필요하기 때문입니다.

> [!NOTE] `@sveltejs/package` 버전 1은 `package.json`을 생성했습니다. 이제는 그렇지 않으며, 프로젝트의 `package.json`을 사용해 올바른지 검증합니다. 아직 버전 1을 사용 중이라면 마이그레이션 방법이 담긴 [이 PR](https://github.com/sveltejs/kit/pull/8922)을 참고하세요.

## package.json의 구성 {#Anatomy-of-a-package.json}

이제 공개용 라이브러리를 만드는 것이므로 `package.json`의 내용이 더 중요해집니다. `package.json`으로 패키지의 진입점, npm에 게시할 파일, 라이브러리의 의존성을 설정합니다. 가장 중요한 필드를 하나씩 살펴보겠습니다.

### name {#name}

패키지의 이름입니다. 다른 사람이 이 이름으로 패키지를 설치할 수 있고, `https://npmjs.com/package/<name>`에서 확인할 수 있습니다.

```json
{
	"name": "your-library"
}
```

자세한 내용은 [여기](https://docs.npmjs.com/cli/v9/configuring-npm/package-json#name)를 참고하세요.

### license {#license}

모든 패키지에는 사람들이 어떻게 사용할 수 있는지 알 수 있도록 license 필드가 있어야 합니다. 보증 없이 배포하고 재사용하는 데 매우 관대한 인기 라이선스로 `MIT`가 있습니다.

```json
{
	"license": "MIT"
}
```

자세한 내용은 [여기](https://docs.npmjs.com/cli/v9/configuring-npm/package-json#license)를 참고하세요. 패키지에 `LICENSE` 파일도 함께 포함해야 합니다.

### files {#files}

npm이 묶어서 업로드할 파일을 지정합니다. 출력 폴더(기본값은 `dist`)가 포함되어야 합니다. `package.json`, `README`, `LICENSE`는 항상 포함되므로 따로 지정하지 않아도 됩니다.

```json
{
	"files": ["dist"]
}
```

단위 테스트나 `src/routes`에서만 가져오는 모듈처럼 불필요한 파일을 제외하려면 `.npmignore` 파일에 추가하세요. 패키지 크기가 작아져 설치 속도가 빨라집니다.

자세한 내용은 [여기](https://docs.npmjs.com/cli/v9/configuring-npm/package-json#files)를 참고하세요.

### exports {#exports}

`"exports"` 필드에는 패키지의 진입점이 들어갑니다. `npx sv create`로 새 라이브러리 프로젝트를 만들면 패키지 루트 하나만 내보내도록 설정됩니다.

```json
{
	"exports": {
		".": {
			"types": "./dist/index.d.ts",
			"svelte": "./dist/index.js"
		}
	}
}
```

이는 번들러와 도구에 패키지의 진입점이 루트 하나뿐이며, 모든 것을 그 루트를 통해 가져와야 한다고 알려 줍니다.

```js
// @errors: 2307
import { Something } from 'your-library';
```

`types`와 `svelte` 키는 [export 조건](https://nodejs.org/api/packages.html#conditional-exports)입니다. 도구가 `your-library`를 가져올 때 어떤 파일을 불러올지 알려 줍니다.

- TypeScript는 `types` 조건을 보고 타입 정의 파일을 찾습니다. 타입 정의를 배포하지 않는다면 이 조건을 생략하세요.
- Svelte를 인식하는 도구는 `svelte` 조건을 보고 Svelte 컴포넌트 라이브러리임을 알아차립니다. Svelte 컴포넌트를 내보내지 않고 Svelte가 아닌 프로젝트에서도 동작할 수 있는 라이브러리(예: Svelte store 라이브러리)를 배포한다면 이 조건을 `default`로 바꿀 수 있습니다.

> [!NOTE] 이전 버전의 `@sveltejs/package`는 `package.json` export도 추가했습니다. 이제 모든 도구가 명시적으로 export되지 않은 `package.json`을 처리할 수 있으므로 템플릿에서 빠졌습니다.

`exports`를 원하는 대로 조정해 진입점을 더 제공할 수 있습니다. 예를 들어 컴포넌트를 다시 내보내는 `src/lib/index.js` 파일 대신 `src/lib/Foo.svelte` 컴포넌트를 직접 노출하려면 다음과 같은 export map을 만들면 됩니다...

```json
{
	"exports": {
		"./Foo.svelte": {
			"types": "./dist/Foo.svelte.d.ts",
			"svelte": "./dist/Foo.svelte"
		}
	}
}
```

...그러면 라이브러리 사용자는 다음과 같이 컴포넌트를 가져올 수 있습니다.

```js
// @filename: ambient.d.ts
declare module 'your-library/Foo.svelte';

// @filename: index.js
// ---cut---
import Foo from 'your-library/Foo.svelte';
```

> [!NOTE] 타입 정의를 제공한다면 이렇게 할 때 추가로 주의해야 합니다. 이 주의사항은 [여기](#TypeScript)에서 자세히 읽어 보세요.

일반적으로 exports map의 각 키는 사용자가 패키지에서 무언가를 가져올 때 써야 하는 경로이고, 값은 가져올 파일의 경로이거나 그 파일 경로를 담은 export 조건의 맵입니다.

`exports`에 대한 자세한 내용은 [여기](https://nodejs.org/docs/latest-v18.x/api/packages.html#package-entry-points)를 참고하세요.

### svelte {#svelte}

도구가 Svelte 컴포넌트 라이브러리를 인식할 수 있게 하던 레거시 필드입니다. `svelte` [export 조건](#Anatomy-of-a-package.json-exports)을 사용하면 더 이상 필요하지 않지만, export 조건을 아직 모르는 오래된 도구와의 하위 호환성을 위해 남겨 두는 것이 좋습니다. 이 필드는 루트 진입점을 가리켜야 합니다.

```json
{
	"svelte": "./dist/index.js"
}
```

## TypeScript {#TypeScript}

직접 TypeScript를 쓰지 않더라도 라이브러리에 타입 정의를 포함해 배포해야 합니다. 그래야 TypeScript를 쓰는 사람이 라이브러리를 사용할 때 제대로 된 인텔리센스를 얻을 수 있습니다. `@sveltejs/package`는 타입을 생성하는 과정을 대부분 알아서 처리합니다. 라이브러리를 패키징할 때 기본적으로 JavaScript, TypeScript, Svelte 파일의 타입 정의가 자동 생성됩니다. 사용자는 [exports](#Anatomy-of-a-package.json-exports) map의 `types` 조건이 올바른 파일을 가리키는지만 확인하면 됩니다. `npx sv create`로 라이브러리 프로젝트를 초기화하면 루트 export에 대해서는 이 설정이 자동으로 되어 있습니다.

하지만 루트 export 외에 다른 것이 있다면(예: `your-library/foo` import 제공) 타입 정의를 제공할 때 추가로 신경 써야 합니다. 안타깝게도 TypeScript는 기본적으로 `{ "./foo": { "types": "./dist/foo.d.ts", ... }}` 같은 export의 `types` 조건을 해석하지 *않습니다*. 대신 라이브러리 루트를 기준으로 `foo.d.ts`를 찾습니다(즉, `your-library/dist/foo.d.ts`가 아니라 `your-library/foo.d.ts`). 이를 해결하는 방법은 두 가지입니다.

첫 번째 방법은 라이브러리를 사용하는 사람이 `tsconfig.json`(또는 `jsconfig.json`)의 `moduleResolution` 옵션을 `bundler`(TypeScript 5부터 사용할 수 있으며, 앞으로 가장 좋고 권장되는 옵션입니다), `node16`, `nodenext` 중 하나로 설정하게 하는 것입니다. 그러면 TypeScript가 exports map을 실제로 확인해 타입을 올바르게 해석합니다.

두 번째 방법은 TypeScript의 `typesVersions` 기능을 (편법으로) 이용해 타입을 연결하는 것입니다. 이 필드는 `package.json` 안에 있으며, TypeScript가 버전에 따라 서로 다른 타입 정의를 확인하는 데 쓰고 경로 매핑 기능도 포함합니다. 여기서는 그 경로 매핑 기능을 활용합니다. 위에서 말한 `foo` export에 해당하는 `typesVersions`는 다음과 같습니다.

```json
{
	"exports": {
		"./foo": {
			"types": "./dist/foo.d.ts",
			"svelte": "./dist/foo.js"
		}
	},
	"typesVersions": {
		">4.0": {
			"foo": ["./dist/foo.d.ts"]
		}
	}
}
```

`>4.0`은 사용 중인 TypeScript 버전이 4보다 크면(실제로는 항상 참일 것입니다) 안쪽 맵을 확인하라고 TypeScript에 알려 줍니다. 안쪽 맵은 `your-library/foo`의 타입이 `./dist/foo.d.ts`에 있다고 알려 주며, 이는 본질적으로 `exports` 조건을 그대로 복제하는 것입니다. 와일드카드 `*`도 쓸 수 있어서 반복 없이 많은 타입 정의를 한 번에 제공할 수 있습니다. `typesVersions`를 사용하기로 했다면 루트 import(`"index.d.ts": [..]`로 정의합니다)를 포함해 모든 타입 import를 이를 통해 선언해야 한다는 점에 유의하세요.

이 기능에 대한 자세한 내용은 [여기](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html#version-selection-with-typesversions)에서 읽을 수 있습니다.

## 모범 사례 {#Best-practices}

다른 SvelteKit 프로젝트에서만 사용하도록 의도한 것이 아니라면, 패키지에서 `$app/env` 같은 SvelteKit 전용 모듈을 사용하지 마세요. 예를 들어 `import { browser } from '$app/env'` 대신 `import { BROWSER } from 'esm-env'`를 사용할 수 있습니다([esm-env 문서 참고](https://github.com/benmccann/esm-env)). 현재 URL이나 내비게이션 액션 같은 값도 `$app/state`, `$app/navigation` 등에 직접 의존하는 대신 prop으로 전달하는 편이 좋습니다. 이렇게 앱을 더 범용적으로 작성하면 테스트, UI 데모 등을 위한 도구를 설정하기도 쉬워집니다.

라이브러리 코드에서 별칭에는 [서브패스 임포트](https://nodejs.org/api/packages.html#subpath-imports)를 사용하세요. `svelte-package`는 패키징할 때 package.json의 `imports` 필드에 있는 `#` 접두사 import를 상대 경로로 바꿔 줍니다.

패키지에 가한 변경이 버그 수정인지, 새 기능인지, 호환성을 깨는 변경인지 신중하게 판단하고 그에 맞게 패키지 버전을 올리세요. 기존 라이브러리의 `exports`에서 경로를 제거하거나 그 안의 `export` 조건을 제거하는 것은 호환성을 깨는 변경으로 간주해야 합니다.

```json
{
	"exports": {
		".": {
			"types": "./dist/index.d.ts",
// changing `svelte` to `default` is a breaking change:
---			"svelte": "./dist/index.js"---
+++			"default": "./dist/index.js"+++
		},
// removing this is a breaking change:
---		"./foo": {
			"types": "./dist/foo.d.ts",
			"svelte": "./dist/foo.js",
			"default": "./dist/foo.js"
		},---
// adding this is ok:
+++		"./bar": {
			"types": "./dist/bar.d.ts",
			"svelte": "./dist/bar.js",
			"default": "./dist/bar.js"
		}+++
	}
}
```

## 소스 맵 {#Source-maps}

`tsconfig.json`에서 `"declarationMap": true`를 설정하면 선언 맵(`d.ts.map` 파일)을 만들 수 있습니다. 그러면 VS Code 같은 에디터에서 *정의로 이동* 같은 기능을 쓸 때 원본 `.ts` 또는 `.svelte` 파일로 이동할 수 있습니다. 이를 위해서는 선언 파일 안의 상대 경로가 디스크의 실제 파일로 이어지도록 소스 파일도 dist 폴더와 함께 배포해야 합니다. Svelte CLI가 제안하는 대로 모든 라이브러리 코드가 `src/lib` 안에 있다면, `package.json`의 `files`에 `src/lib`를 추가하기만 하면 됩니다.

```json
{
	"files": [
		"dist",
		"!dist/**/*.test.*",
		"!dist/**/*.spec.*",
		+++"src/lib",
		"!src/lib/**/*.test.*",
		"!src/lib/**/*.spec.*"+++
	]
}
```

## 옵션 {#Options}

`svelte-package`는 다음 옵션을 받습니다.

- `-w`/`--watch` — `src/lib`의 파일 변경을 감시하고 패키지를 다시 빌드합니다
- `-i`/`--input` — 패키지의 모든 파일이 들어 있는 입력 디렉터리입니다. 기본값은 `src/lib`입니다
- `-o`/`--output` — 처리된 파일이 기록되는 출력 디렉터리입니다. `package.json`의 `exports`는 이 안의 파일을 가리켜야 하고, `files` 배열에는 이 폴더가 포함되어야 합니다. 기본값은 `dist`입니다
- `-p`/`--preserve-output` — 패키징 전에 출력 디렉터리를 삭제하지 않도록 합니다. 기본값은 `false`이며, 출력 디렉터리를 먼저 비운다는 뜻입니다
- `-t`/`--types` — 타입 정의(`d.ts` 파일)를 생성할지 여부입니다. 생태계의 라이브러리 품질을 높이므로 생성하기를 강력히 권장합니다. 기본값은 `true`입니다
- `--tsconfig` - tsconfig 또는 jsconfig의 경로입니다. 지정하지 않으면 워크스페이스 경로에서 가장 가까운 상위 tsconfig/jsconfig를 찾습니다.

## 배포 {#Publishing}

생성된 패키지를 배포하려면 다음을 실행하세요.

```sh
npm publish
```

## 주의사항 {#Caveats}

모든 상대 파일 import는 Node의 ESM 알고리즘에 따라 완전하게 지정해야 합니다. 즉 `src/lib/something/index.js` 같은 파일이라면 확장자를 포함한 파일 이름을 써야 합니다.

```js
// @errors: 2307
import { something } from './something+++/index.js+++';
```

TypeScript를 사용한다면 `.ts` 파일도 같은 방식으로 가져와야 하지만, 확장자는 `.ts`가 *아니라* `.js`로 씁니다. (이는 우리가 통제할 수 없는 TypeScript의 설계 결정입니다.) `tsconfig.json` 또는 `jsconfig.json`에 `"moduleResolution": "NodeNext"`를 설정하면 도움이 됩니다.

Svelte 파일(전처리됨)과 TypeScript 파일(JavaScript로 트랜스파일됨)을 제외한 모든 파일은 그대로 복사됩니다.
