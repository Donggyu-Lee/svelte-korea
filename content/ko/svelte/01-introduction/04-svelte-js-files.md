---
title: .svelte.js and .svelte.ts files
sourceHash: 712163779c42
status: draft
---

`.svelte` 파일 외에도 Svelte는 `.svelte.js`와 `.svelte.ts` 파일을 처리합니다.

이 파일은 룬을 사용할 수 있다는 점을 제외하면 일반 `.js`, `.ts` 모듈과 똑같이 동작합니다. 재사용할 수 있는 반응형 로직을 만들거나 앱 전반에서 반응형 상태를 공유할 때 유용합니다(단, [재할당된 상태는 내보낼 수 없다]($state#Passing-state-across-modules)는 점에 유의하세요).

> [!LEGACY]
> Svelte 5 이전에는 없던 개념입니다.
