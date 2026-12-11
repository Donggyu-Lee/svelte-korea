---
title: SvelteKit이란?
sourceHash: be729ac250ec
status: draft
---

Svelte가 *컴포넌트 프레임워크*라면, SvelteKit은 *앱 프레임워크*(보는 사람에 따라 '메타프레임워크'라고도 합니다)로서 프로덕션 수준의 앱을 만들 때 마주치는 까다로운 문제를 해결합니다.

- 라우팅
- 서버 사이드 렌더링
- 데이터 가져오기
- 서비스 워커
- TypeScript 통합
- 사전 렌더링
- 싱글 페이지 앱
- 라이브러리 패키징
- 최적화된 프로덕션 빌드
- 다양한 호스팅 제공업체로 배포
- …등등

SvelteKit 앱은 기본적으로 (전통적인 '멀티 페이지 앱', 즉 MPA처럼) 서버에서 렌더링되므로 첫 로드 성능과 SEO 특성이 뛰어납니다. 이후에는 (최신 '싱글 페이지 앱', 즉 SPA처럼) 클라이언트 사이드 내비게이션으로 전환해, 사용자가 페이지를 이동할 때 서드파티 분석 코드를 비롯한 모든 것을 버벅거리며 다시 불러오는 일을 피할 수 있습니다. JavaScript가 실행되는 곳이라면 어디서든 실행할 수 있으며, 앞으로 보겠지만 사용자는 JavaScript를 전혀 실행하지 않아도 될 수 있습니다.

복잡하게 들리더라도 걱정하지 마세요. SvelteKit은 여러분과 함께 성장하는 프레임워크입니다! 간단하게 시작해서 필요할 때 새로운 기능을 추가하면 됩니다.

## 프로젝트 구조 {#Project-structure}

오른쪽 파일 트리 뷰어에는 SvelteKit이 프로젝트에서 찾는 몇 가지 파일이 보입니다.

Node.js를 써 본 적이 있다면 `package.json`은 익숙할 것입니다. 이 파일에는 `svelte`와 `@sveltejs/kit`을 포함한 프로젝트의 의존성과, SvelteKit CLI를 다루기 위한 여러 `scripts`가 들어 있습니다. (지금은 아래쪽 창에서 `npm run dev`가 실행되고 있습니다.)

> [!NOTE] 이 파일에는 `"type": "module"`도 지정되어 있습니다. 이는 `.js` 파일을 레거시 CommonJS 형식이 아닌 네이티브 JavaScript 모듈로 기본 취급한다는 뜻입니다.

`vite.config.js`에는 [Vite](https://vitejs.dev/)와 SvelteKit 설정이 들어 있습니다. 지금은 이 파일을 신경 쓰지 않아도 되지만, 궁금하다면 [문서를 참고하세요](/docs/kit/@sveltejs-kit-vite). SvelteKit은 Vite를 사용하므로 핫 모듈 교체, TypeScript 지원, 정적 에셋 처리 같은 [Vite 기능](https://vitejs.dev/guide/features.html)을 그대로 쓸 수 있습니다.

`src`는 앱의 소스 코드를 두는 곳입니다. `src/app.html`은 페이지 템플릿이며(SvelteKit이 `%sveltekit.head%`와 `%sveltekit.body%`를 알맞게 치환합니다), `src/routes`는 앱의 [라우트](/tutorial/kit/pages)를 정의합니다.

마지막으로 `static`에는 앱을 배포할 때 포함해야 하는 에셋(`favicon.png`나 `robots.txt` 등)을 둡니다.
