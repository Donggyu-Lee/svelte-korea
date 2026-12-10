---
title: 앱 빌드하기
sourceHash: f45765574b20
status: draft
---

SvelteKit 앱의 빌드는 두 단계로 이루어지며, 두 단계 모두 `vite build`를 실행할 때(보통 `npm run build`로 실행) 진행됩니다.

먼저 Vite가 서버 코드, 브라우저 코드, 그리고 서비스 워커(있는 경우)의 최적화된 프로덕션 빌드를 만듭니다. 필요한 경우 이 단계에서 [사전 렌더링](page-options#prerender)이 실행됩니다.

그다음 *adapter*가 이 프로덕션 빌드를 받아 대상 환경에 맞게 조정합니다. 자세한 내용은 다음 페이지에서 다룹니다.

## 빌드 중 {#During-the-build}

SvelteKit은 빌드 중에 분석을 위해 `+page/layout(.server).js` 파일(그리고 이 파일들이 import하는 모든 파일)을 로드합니다. 이 단계에서 실행되면 *안 되는* 코드는 [`$app/env`]($app-env)의 `building`이 `false`인지 확인해야 합니다.

```js
+++import { building } from '$app/env';+++
import { initialiseDatabase } from '#lib/server/database.js';

+++if (!building) {+++
	initialiseDatabase();
+++}+++

export function load() {
	// ...
}
```

## 앱 미리보기 {#Preview-your-app}

빌드한 뒤에는 `vite preview`(`npm run preview`)로 프로덕션 빌드를 로컬에서 확인할 수 있습니다. adapter가 자체 `vite preview` 구현을 제공하지 않으면 앱이 Node에서 실행되므로, 배포된 앱을 완벽하게 재현하지는 못합니다. 따라서 [`platform` 객체](adapters#Platform-specific-context)처럼 adapter에 따라 달라지는 기능은 적용되지 않을 수 있습니다.
