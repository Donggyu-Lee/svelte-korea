---
title: 시작하기
sourceHash: 9bb8d7a93e9a
status: draft
---

[거의 모든 것을 만들 수 있는](../kit/project-types) [SvelteKit](../kit)을 사용하기를 권합니다. SvelteKit은 Svelte 팀의 공식 애플리케이션 프레임워크이며 [Vite](https://vite.dev/)를 기반으로 동작합니다. 다음 명령으로 새 프로젝트를 만드세요.

```sh
npx sv create myapp
cd myapp
npm install
npm run dev
```

아직 Svelte를 몰라도 걱정하지 마세요! SvelteKit이 더해 주는 여러 편리한 기능은 지금은 무시하고, 나중에 천천히 살펴보면 됩니다.

## SvelteKit 대안 {#Alternatives-to-SvelteKit}

[vite-plugin-svelte](https://github.com/sveltejs/vite-plugin-svelte)를 통해 Vite와 함께 Svelte를 직접 사용할 수도 있습니다. `npm create vite@latest`를 실행해 `svelte` 옵션을 선택하거나, 기존 프로젝트라면 `vite.config.js` 파일에 플러그인을 추가하세요. 이렇게 하면 `npm run build`가 `dist` 디렉터리 안에 HTML, JS, CSS 파일을 생성합니다. 대부분의 경우 [라우팅 라이브러리](/packages#routing)도 따로 골라야 합니다.

>[!NOTE] Vite는 [싱글 페이지 앱(SPA)](../kit/glossary#SPA)을 빌드하는 용도로 단독으로 쓰이는 경우가 많습니다. SPA는 [SvelteKit으로도 빌드](../kit/single-page-apps)할 수 있습니다.

[다른 번들러용 플러그인](/packages#bundler-plugins)도 있지만, Vite를 권장합니다.

Rails나 Laravel처럼 JavaScript가 아닌 언어로 작성된 백엔드가 제공하는 페이지에 Svelte를 추가하려면, Vite의 [백엔드 통합 가이드](https://vite.dev/guide/backend-integration)를 따르고 [`mount`](imperative-component-api#mount)로 컴포넌트를 페이지에 렌더링하세요.

## 에디터 도구 {#Editor-tooling}

Svelte 팀은 [VS Code 확장](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode)을 관리하고 있으며, 그 밖의 다양한 [에디터](https://sveltesociety.dev/collection/editor-support-c85c080efc292a34)와 도구에서도 연동을 지원합니다.

[`npx sv check`](https://svelte.dev/docs/cli/sv-check)를 사용하면 커맨드 라인에서 코드를 검사할 수도 있습니다.

## 도움 받기 {#Getting-help}

[Discord 채팅방](/chat)에서 망설이지 말고 도움을 요청하세요! [Stack Overflow](https://stackoverflow.com/questions/tagged/svelte)에서도 답을 찾을 수 있습니다.
