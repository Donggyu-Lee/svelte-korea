---
title: 프리로딩
sourceHash: 7d304d573fed
status: draft
---

이 연습에서 `/slow-a`와 `/slow-b` 라우트는 `load` 함수에 인위적인 지연이 걸려 있어서, 이동하는 데 시간이 오래 걸립니다.

데이터를 더 빠르게 불러올 수 없는 경우도 있습니다. 개발자가 어떻게 할 수 없는 부분일 때도 있죠. 하지만 SvelteKit은 내비게이션을 *예측*해서 속도를 높일 수 있습니다. `<a>` 요소에 `data-sveltekit-preload-data` 어트리뷰트가 있으면, SvelteKit은 사용자가 링크에 마우스를 올리거나(데스크톱) 링크를 탭하는(모바일) 즉시 내비게이션을 시작합니다. 첫 번째 링크에 추가해 보세요.

```svelte
/// file: src/routes/+layout.svelte
<nav>
	<a href="/">home</a>
	<a href="/slow-a" +++data-sveltekit-preload-data+++>slow-a</a>
	<a href="/slow-b">slow-b</a>
</nav>
```

이제 `/slow-a`로 이동하는 속도가 눈에 띄게 빨라집니다. `click` 이벤트가 등록될 때까지 기다리지 않고 마우스를 올리거나 탭하는 순간 내비게이션을 시작하는 것이 큰 차이가 없어 보일 수 있지만, 실제로는 보통 200ms 이상을 절약합니다. 굼뜬 화면과 날렵한 화면을 가르기에 충분한 시간입니다.

이 어트리뷰트는 개별 링크에 붙일 수도 있고, 링크를 *포함하는* 아무 요소에나 붙일 수도 있습니다. 기본 프로젝트 템플릿은 `<body>` 요소에 이 어트리뷰트를 넣어 둡니다.

```html
<body data-sveltekit-preload-data="hover">
	%sveltekit.body%
</body>
```

어트리뷰트 값으로 다음 중 하나를 지정해 동작을 더 세밀하게 조정할 수 있습니다.

- `"hover"` (기본값, 모바일에서는 `"tap"`으로 대체됩니다)
- `"tap"` — 탭할 때만 프리로딩을 시작합니다
- `"false"` — 프리로딩을 끕니다

`data-sveltekit-preload-data`를 사용하면 오탐(false positive)이 생길 수 있습니다. 즉, 내비게이션을 예상하고 데이터를 불러왔는데 실제로는 내비게이션이 일어나지 않는 경우입니다. 이것이 달갑지 않을 수 있습니다. 대안으로 `data-sveltekit-preload-code`를 쓰면, 데이터는 미리 불러오지 않고 해당 라우트에 필요한 JavaScript만 프리로드할 수 있습니다. 이 어트리뷰트에는 다음 값을 쓸 수 있습니다.

- `"eager"` — 내비게이션 직후 페이지의 모든 항목을 프리로드합니다
- `"viewport"` — 뷰포트에 나타나는 항목을 모두 프리로드합니다
- `"hover"` (기본값) 위에서 설명한 것과 같습니다
- `"tap"` — 위와 같습니다
- `"false"` — 위와 같습니다

`$app/navigation`에서 가져온 `preloadCode`와 `preloadData`로 프로그래밍 방식으로 프리로딩을 시작할 수도 있습니다.

```js
import { preloadCode, preloadData } from '$app/navigation';

// preload the code and data needed to navigate to /foo
preloadData('/foo');

// preload the code needed to navigate to /bar, but not the data
preloadCode('/bar');
```
