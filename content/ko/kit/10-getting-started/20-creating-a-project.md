---
title: 프로젝트 생성하기
sourceHash: 631855410c07
status: draft
---

SvelteKit 앱을 만드는 가장 쉬운 방법은 `npx sv create`를 실행하는 것입니다.

```sh
npx sv create my-app
cd my-app
npm run dev
```

첫 번째 명령은 `my-app` 디렉터리에 새 프로젝트의 뼈대를 만들면서, TypeScript 같은 기본 도구를 설정할지 물어봅니다. 이 옵션에 대한 자세한 내용은 [CLI 문서](/docs/cli/overview)를, 추가 도구 설정 방법은 [통합 페이지](./integrations)를 참고하세요. 그다음 `npm run dev`를 실행하면 [localhost:5173](http://localhost:5173)에서 개발 서버가 시작됩니다. 프로젝트를 만들 때 의존성을 설치하지 않았다면, 이 명령을 실행하기 전에 먼저 설치하세요.

기본 개념은 두 가지입니다.

- 앱의 각 페이지는 [Svelte](../svelte) 컴포넌트입니다.
- 프로젝트의 `src/routes` 디렉터리에 파일을 추가해 페이지를 만듭니다. 이 페이지는 서버에서 렌더링되므로 사용자가 앱을 처음 방문할 때 가능한 한 빠르게 표시되고, 그 이후에는 클라이언트 사이드 앱이 이어받습니다.

파일을 직접 수정해 보면서 전체 동작 방식을 익혀 보세요.

## 에디터 설정 {#Editor-setup}

[Visual Studio Code(VS Code)](https://code.visualstudio.com/download)와 [Svelte 확장](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode)을 사용하기를 권장하지만, [다른 여러 에디터도 지원됩니다](https://sveltesociety.dev/collection/editor-support-c85c080efc292a34).
