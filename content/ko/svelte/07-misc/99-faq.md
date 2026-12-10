---
title: 자주 묻는 질문
sourceHash: 1935566671d5
status: draft
---

## Svelte를 처음 접합니다. 어디서부터 시작해야 하나요? {#I'm-new-to-Svelte.-Where-should-I-start}

시작하는 가장 좋은 방법은 인터랙티브 [튜토리얼](/tutorial)을 따라 해 보는 것입니다. 각 단계는 하나의 주제에 집중하고 있어 따라 하기 쉽습니다. 브라우저에서 바로 실제 Svelte 컴포넌트를 편집하고 실행해 볼 수 있습니다.

5분에서 10분이면 시작하기에 충분하고, 전체 튜토리얼을 마치는 데는 한 시간 반 정도 걸립니다.

## 어디서 도움을 받을 수 있나요? {#Where-can-I-get-support}

특정 문법에 대한 질문이라면 [레퍼런스 문서](/docs/svelte)부터 확인해 보세요.

코드 수준의 질문이 있거나 특정 에러에서 막혔다면 Stack Overflow가 많이 쓰입니다. [Svelte](https://stackoverflow.com/questions/tagged/svelte+or+svelte-3) 태그가 붙은 기존 질문을 읽어 보거나 [직접 질문](https://stackoverflow.com/questions/ask?tags=svelte)해 보세요!

모범 사례나 애플리케이션 아키텍처를 논의하거나 다른 Svelte 사용자와 교류하기에는 온라인 포럼과 채팅이 좋습니다. [Discord](/chat)나 [Reddit 채널](https://www.reddit.com/r/sveltejs/)이 대표적입니다. 답이 명확한 코드 수준의 질문이라면 보통 Stack Overflow가 더 적합합니다.

## 서드파티 자료가 있나요? {#Are-there-any-third-party-resources}

Svelte Society에서 [책과 영상 목록](https://sveltesociety.dev/collection/a-list-of-books-and-courses-ac01dd10363184fa)을 관리하고 있습니다.

## VS Code에서 .svelte 파일의 문법 강조를 적용하려면 어떻게 하나요? {#How-can-I-get-VS-Code-to-syntax-highlight-my-.svelte-files}

[Svelte 공식 VS Code 확장](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode)이 있습니다.

## .svelte 파일을 자동으로 포매팅하는 도구가 있나요? {#Is-there-a-tool-to-automatically-format-my-.svelte-files}

prettier에 [prettier-plugin-svelte](https://www.npmjs.com/package/prettier-plugin-svelte) 플러그인을 함께 사용하면 됩니다.

## 컴포넌트를 문서화하려면 어떻게 하나요? {#How-do-I-document-my-components}

Svelte Language Server를 사용하는 에디터에서는 특별한 형식의 주석으로 컴포넌트, 함수, export를 문서화할 수 있습니다.

````svelte
<script>
	/** What should we call the user? */
	export let name = 'world';
</script>

<!--
@component
Here's some documentation for this component.
It will show up on hover.

- You can use markdown here.
- You can also use code blocks here.
- Usage:
  ```svelte
  <main name="Arethra">
  ```
-->
<main>
	<h1>
		Hello, {name}
	</h1>
</main>
````

참고: 컴포넌트를 설명하는 HTML 주석에는 `@component`가 반드시 있어야 합니다.

## Svelte는 규모가 커져도 괜찮나요? {#Does-Svelte-scale}

네. Svelte는 각 컴포넌트를 모든 컴포넌트가 공유하는 런타임을 사용하는 JavaScript로 컴파일합니다. 따라서 앱의 JavaScript는 이 런타임과 각 컴포넌트의 컴파일된 코드로 구성됩니다. Svelte 5의 런타임은 Svelte 4보다 크지만 컴포넌트가 더 적은 코드로 컴파일되므로, 컴포넌트를 추가하는 비용은 예전보다 적습니다.

[SvelteKit](/docs/kit)은 [현재 페이지에 필요한 코드만 로드](/docs/kit/performance)하므로, 방문자가 내려받는 양은 앱 전체 크기가 아니라 방문하는 페이지에 따라 달라집니다. 번들에 무엇이 들어 있는지 확인하려면 [rollup-plugin-visualizer](https://www.npmjs.com/package/rollup-plugin-visualizer) 같은 번들 시각화 도구를 사용하세요.

## UI 컴포넌트 라이브러리가 있나요? {#Is-there-a-UI-component-library}

[패키지 페이지](/packages)에 여러 [UI 컴포넌트 라이브러리](/packages#component-libraries)와 독립형 컴포넌트가 정리되어 있습니다.

## Svelte 앱은 어떻게 테스트하나요? {#How-do-I-test-Svelte-apps}

애플리케이션이 어떻게 구성되어 있고 로직이 어디에 정의되어 있는지에 따라 가장 적합한 테스트 방법이 달라집니다. 모든 로직이 컴포넌트 안에 있어야 하는 것은 아니라는 점이 중요합니다. 데이터 변환, 컴포넌트 간 상태 관리, 로깅 등이 그 예입니다. Svelte 라이브러리에는 자체 테스트 스위트가 있으므로, Svelte가 제공하는 구현 세부 사항을 검증하는 테스트는 작성할 필요가 없습니다.

Svelte 애플리케이션에는 보통 세 가지 테스트가 있습니다. 단위(Unit) 테스트, 컴포넌트(Component) 테스트, 엔드투엔드(E2E) 테스트입니다.

*단위 테스트*: 비즈니스 로직을 격리해서 테스트합니다. 보통 개별 함수와 엣지 케이스를 검증합니다. 테스트 범위를 최소화하면 테스트를 가볍고 빠르게 유지할 수 있고, Svelte 컴포넌트에서 로직을 최대한 분리할수록 더 많은 부분을 단위 테스트로 다룰 수 있습니다. 새 SvelteKit 프로젝트를 만들 때 단위 테스트용으로 [Vitest](https://vitest.dev/)를 설정할지 묻습니다. 사용할 수 있는 다른 테스트 러너도 많습니다.

*컴포넌트 테스트*: Svelte 컴포넌트가 마운트되어 생명주기 내내 기대한 대로 상호작용하는지 검증하려면 Document Object Model(DOM)을 제공하는 도구가 필요합니다. Svelte는 일반 라이브러리가 아니라 컴파일러이므로, 컴포넌트를 컴파일해 마운트한 뒤 요소 구조, 리스너, 상태 등 Svelte 컴포넌트가 제공하는 모든 기능을 단언(assert)할 수 있습니다. 컴포넌트 테스트 도구는 [Vitest](https://vitest.dev/) 같은 테스트 러너와 jsdom 같은 인메모리 구현을 짝지은 방식부터, [Playwright](https://playwright.dev/docs/test-components)나 [Cypress](https://www.cypress.io/)처럼 실제 브라우저를 활용해 시각적 테스트까지 지원하는 방식까지 다양합니다.

*엔드투엔드 테스트*: 사용자가 애플리케이션과 상호작용할 수 있는지 확인하려면 가능한 한 프로덕션에 가까운 방식으로 애플리케이션 전체를 테스트해야 합니다. 이를 위해 배포된 버전의 애플리케이션을 로드하고 조작하면서 사용자의 상호작용을 시뮬레이션하는 엔드투엔드(E2E) 테스트를 작성합니다. 새 SvelteKit 프로젝트를 만들 때 엔드투엔드 테스트용으로 [Playwright](https://playwright.dev/)를 설정할지 묻습니다. 사용할 수 있는 다른 E2E 테스트 라이브러리도 많습니다.

테스트를 시작하는 데 참고할 만한 자료입니다.

- [Svelte 테스트 문서](/docs/svelte/testing)
- [Svelte CLI로 Vitest 설정하기](/docs/cli/vitest)
- [Svelte Testing Library](https://testing-library.com/docs/svelte-testing-library/example/)
- [Cypress의 Svelte 컴포넌트 테스트](https://docs.cypress.io/guides/component-testing/svelte/overview)
- [JSDOM과 uvu 테스트 러너 예제](https://github.com/lukeed/uvu/tree/master/examples/svelte)
- [Vitest와 Playwright로 Svelte 컴포넌트 테스트하기](https://davipon.hashnode.dev/test-svelte-component-using-vitest-playwright)
- [WebdriverIO로 컴포넌트 테스트하기](https://webdriver.io/docs/component-testing/svelte)

## 라우터가 있나요? {#Is-there-a-router}

공식 라우팅 라이브러리는 [SvelteKit](/docs/kit)입니다. SvelteKit은 파일 시스템 기반 라우터, 서버 사이드 렌더링(SSR), 핫 모듈 리로딩(HMR)을 사용하기 쉬운 하나의 패키지로 제공합니다. React의 Next.js, Vue의 Nuxt.js와 비슷한 점이 많습니다. 또한 SvelteKit은 클라이언트 사이드 애플리케이션을 위한 해시 기반 라우팅도 지원합니다.

물론 어떤 라우터 라이브러리든 사용할 수 있습니다. 사용 가능한 라우터 중 일부는 [패키지 페이지](/packages#routing)에 소개되어 있습니다.

## Svelte로 모바일 앱을 만들려면 어떻게 하나요? {#How-do-I-write-a-mobile-app-with-Svelte}

대부분의 모바일 앱은 JavaScript 없이 작성되지만, 기존 Svelte 컴포넌트와 Svelte 지식을 모바일 앱 개발에 활용하고 싶다면 [SvelteKit SPA](https://kit.svelte.dev/docs/single-page-apps)를 [Tauri](https://v2.tauri.app/start/frontend/sveltekit/)나 [Capacitor](https://capacitorjs.com/solution/svelte)로 모바일 앱으로 만들 수 있습니다. 카메라, 위치 정보, 푸시 알림 같은 모바일 기능은 두 플랫폼 모두 플러그인으로 사용할 수 있습니다.

React Native가 제공하는 인프라를 활용하는 [Symbiote Native](https://docs.symbiote-native.dev/)를 사용하면 네이티브 컴포넌트로 컴파일되는 Svelte 앱을 작성할 수도 있습니다.

Svelte 5는 Svelte 컴포넌트를 DOM이 아닌 대상에 렌더링할 수 있게 해 주는 [커스텀 렌더러](custom-renderers)를 실험적으로 지원합니다. 이를 통해 Lynx JS, Svelte Native 같은 다른 모바일 프레임워크도 지원할 수 있게 될 것이며, Symbiote Native도 이 API를 채택할 예정입니다. Svelte Native는 Svelte 4에서 쓸 수 있던 선택지였지만 Svelte 5는 현재 지원하지 않습니다. Svelte Native를 사용하면 DOM 요소 대신 [NativeScript UI 컴포넌트](https://docs.nativescript.org/ui/)를 담은 Svelte 컴포넌트로 NativeScript 앱을 작성할 수 있습니다.

## 사용하지 않는 스타일을 Svelte가 제거하지 않도록 할 수 있나요? {#Can-I-tell-Svelte-not-to-remove-my-unused-styles}

아니요. Svelte는 그대로 두면 생길 수 있는 문제를 막기 위해 컴포넌트에서 해당 스타일을 제거하고 경고를 표시합니다.

Svelte의 컴포넌트 스타일 스코핑은 컴포넌트마다 고유한 클래스를 생성하고, 컴포넌트 안에서 Svelte가 제어하는 관련 요소에 그 클래스를 추가한 다음, 컴포넌트 스타일의 각 셀렉터에도 그 클래스를 붙이는 방식으로 동작합니다. 컴파일러가 스타일 셀렉터가 어떤 요소에 적용되는지 알 수 없을 때, 그 셀렉터를 유지하는 방법은 둘 다 좋지 않습니다.

- 셀렉터를 유지하면서 스코핑 클래스를 붙이면, 셀렉터가 컴포넌트에서 기대한 요소와 일치하지 않을 가능성이 높습니다. 자식 컴포넌트나 `{@html ...}`로 만들어진 요소라면 확실히 일치하지 않습니다.
- 스코핑 클래스를 붙이지 않고 셀렉터를 유지하면, 해당 스타일이 전역 스타일이 되어 페이지 전체에 영향을 줍니다.

Svelte가 컴파일 시점에 식별할 수 없는 대상에 스타일을 적용해야 한다면 `:global(...)`로 전역 스타일을 명시적으로 선택해야 합니다. 다만 `:global(...)`은 셀렉터의 일부에만 감쌀 수도 있다는 점을 기억하세요. `.foo :global(.bar) { ... }`는 컴포넌트의 `.foo` 요소 안에 나타나는 모든 `.bar` 요소에 스타일을 적용합니다. 현재 컴포넌트 안에 출발점이 될 부모 요소가 있다면, 이처럼 일부만 전역인 셀렉터로 거의 항상 원하는 결과를 얻을 수 있습니다.

## Svelte v2는 아직 사용할 수 있나요? {#Is-Svelte-v2-still-available}

새로운 기능은 추가되지 않으며, 버그도 아주 심각하거나 보안 취약점이 있는 경우에만 수정될 가능성이 높습니다.

문서는 [여기](https://github.com/sveltejs/v2.svelte.dev/tree/master/content)에서 볼 수 있습니다.

## 핫 모듈 리로딩은 어떻게 하나요? {#How-do-I-do-hot-module-reloading}

[SvelteKit](/docs/kit)을 사용하길 권장합니다. SvelteKit은 별도 설정 없이 HMR을 지원하며 [Vite](https://vitejs.dev/)와 [svelte-hmr](https://github.com/sveltejs/svelte-hmr)를 기반으로 만들어졌습니다. [rollup](https://github.com/rixo/rollup-plugin-svelte-hot)과 [webpack](https://github.com/sveltejs/svelte-loader)용 커뮤니티 플러그인도 있습니다.
