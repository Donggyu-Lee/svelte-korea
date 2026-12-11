---
title: Svelte에 오신 것을 환영합니다
sourceHash: fa18cfd99796
status: draft
---

Svelte 튜토리얼에 오신 것을 환영합니다! 이 튜토리얼에서는 높은 성능과 작은 용량을 갖춘 웹 애플리케이션을 규모에 상관없이 쉽게 만드는 데 필요한 모든 것을 배웁니다.

[API 문서](/docs)를 참고하거나 [플레이그라운드](/playground)를 방문해도 좋습니다. 또는 빨리 로컬 환경에서 직접 만들어 보고 싶다면 `npx sv create`로 프로젝트를 만드세요.

## Svelte란? {#What-is-Svelte}

Svelte는 웹 애플리케이션을 만드는 도구입니다. 다른 사용자 인터페이스 프레임워크와 마찬가지로, 마크업·스타일·동작을 하나로 묶은 컴포넌트로 앱을 *선언적으로* 구성할 수 있습니다.

이 컴포넌트는 작고 효율적인 JavaScript 모듈로 *컴파일*되어, UI 프레임워크에 흔히 따라붙던 오버헤드를 없앱니다.

앱 전체를 Svelte로 만들 수도 있고(예를 들어 이 튜토리얼에서 다룰 [SvelteKit](/docs/kit) 같은 애플리케이션 프레임워크를 사용합니다), 기존 코드베이스에 점진적으로 도입할 수도 있습니다. 또한 어디서나 동작하는 독립 패키지로 컴포넌트를 배포할 수도 있습니다.

## 이 튜토리얼을 사용하는 방법 {#How-to-use-this-tutorial}

> [!NOTE] Svelte를 이해하려면 HTML, CSS, JavaScript에 대한 기본적인 지식이 필요합니다.

이 튜토리얼은 크게 네 부분으로 나뉩니다.

- [Svelte 기초](/tutorial/svelte/welcome-to-svelte) (현재 위치)
- [Svelte 심화](/tutorial/svelte/raw-state)
- [SvelteKit 기초](/tutorial/kit/introducing-sveltekit)
- [SvelteKit 심화](/tutorial/kit/handle)

각 섹션에는 하나의 기능을 보여 주는 연습 문제가 있습니다. 뒤쪽 연습 문제는 앞쪽에서 얻은 지식을 바탕으로 하므로, 처음부터 끝까지 순서대로 진행하는 것을 권장합니다. 필요하다면 위쪽 메뉴에서 원하는 곳으로 이동할 수 있습니다.

막히면 화면 오른쪽 위에 있는 `solve` 버튼을 누르세요. (이 섹션처럼 연습 문제가 없는 섹션에서는 `solve` 버튼이 비활성화됩니다.) 너무 의존하지는 마세요. 제안된 코드 블록을 어디에 넣어야 할지 직접 고민하고 에디터에 손으로 입력해 보면 더 빨리 배울 수 있습니다.
