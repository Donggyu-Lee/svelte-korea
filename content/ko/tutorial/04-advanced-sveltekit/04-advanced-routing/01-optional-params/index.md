---
title: 선택적 매개변수
sourceHash: a56ceeb8902e
status: draft
---

[라우팅](/tutorial/kit/pages)을 다룬 첫 번째 챕터에서는 [동적 매개변수](/tutorial/kit/params)가 있는 라우트를 만드는 방법을 배웠습니다.

매개변수를 선택적으로 만들면 편리할 때가 있습니다. 대표적인 예가 pathname으로 로케일(`/fr/...`, `/de/...` 등)을 결정하면서 기본 로케일도 함께 두고 싶은 경우입니다.

이럴 때는 이중 대괄호를 사용합니다. `[lang]` 디렉토리의 이름을 `[[lang]]`으로 바꾸세요.

이제 `src/routes/+page.svelte`와 `src/routes/[[lang]]/+page.svelte`가 둘 다 `/`와 일치하기 때문에 앱 빌드가 실패합니다. `src/routes/+page.svelte`를 삭제하세요. (에러 페이지에서 벗어나려면 앱을 새로고침해야 할 수도 있습니다.)

마지막으로 `src/routes/[[lang]]/+page.server.js`를 수정해 기본 로케일을 지정합니다.

```js
/// file: src/routes/[[lang]]/+page.server.js
const greetings = {
	en: 'hello!',
	de: 'hallo!',
	fr: 'bonjour!'
};

export function load({ params }) {
	return {
		greeting: greetings[params.lang +++?? 'en'+++]
	};
}
```
