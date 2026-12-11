---
title: 기본
sourceHash: be9996744ebe
status: draft
---

SvelteKit에는 *앱* 에러와 *알 수 없는* 에러, 두 가지 주요 에러 유형이 있습니다.

앱 에러는 `src/routes/app/+page.server.js`처럼 `@sveltejs/kit`의 [`error`](/docs/kit/@sveltejs-kit#error) 헬퍼로 던진 에러입니다.

```js
/// file: src/routes/app/+page.server.js
import { error } from '@sveltejs/kit';

export function load() {
	error(420, 'Enhance your calm');
}
```

`src/routes/unknown/+page.server.js`의 에러처럼 그 외의 모든 에러는 알 수 없는 에러로 취급합니다.

```js
/// file: src/routes/unknown/+page.server.js
export function load() {
	throw new Error('Kaboom!');
}
```

앱 에러를 던지면 SvelteKit에 '걱정하지 마세요, 무엇을 하는지 알고 있습니다'라고 알리는 셈입니다. 반면 알 수 없는 에러는 앱의 버그로 간주합니다. 알 수 없는 에러가 발생하면 에러 메시지와 스택 트레이스가 콘솔에 기록됩니다.

> [!NOTE] 이후 챕터에서 `handleError` hook으로 사용자 정의 에러 처리를 추가하는 방법을 배웁니다.

이 앱의 링크를 클릭해 보면 중요한 차이를 알 수 있습니다. 앱 에러의 메시지는 사용자에게 그대로 표시되지만, 알 수 없는 에러의 메시지는 가려지고 'Internal Error'라는 일반적인 메시지와 500 상태 코드로 대체됩니다. 에러 메시지에 민감한 데이터가 들어 있을 수 있기 때문입니다.
