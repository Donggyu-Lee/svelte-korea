---
title: 링크 옵션
tags: preloading
sourceHash: 8c47a372c6aa
status: draft
---

SvelteKit에서는 프레임워크 전용 `<Link>` 컴포넌트 대신 `<a>` 요소로 앱의 라우트 사이를 이동합니다. 사용자가 앱이 '소유한' `href`의 링크(예: 외부 사이트 링크가 아닌 링크)를 클릭하면, SvelteKit은 새 페이지의 코드를 가져오고 데이터를 불러오는 데 필요한 `load` 함수를 호출하여 해당 페이지로 이동합니다.

`data-sveltekit-*` 어트리뷰트로 링크의 동작을 조정할 수 있습니다. 이 어트리뷰트는 `<a>` 자체나 그 부모 요소에 적용할 수 있습니다.

이 옵션은 [`method="GET"`](form-actions#GET-vs-POST)인 `<form>` 요소에도 적용됩니다.

## data-sveltekit-preload-data {#data-sveltekit-preload-data}

브라우저가 사용자의 클릭을 인식하기 전에도, 마우스가 링크 위에 올라갔거나(데스크톱) `touchstart` 또는 `mousedown` 이벤트가 발생한 것을 감지할 수 있습니다. 두 경우 모두 곧 `click` 이벤트가 발생하리라고 합리적으로 짐작할 수 있습니다.

SvelteKit은 이 정보를 활용해 코드 가져오기와 페이지 데이터 불러오기를 미리 시작할 수 있습니다. 이렇게 하면 수백 밀리초를 더 확보할 수 있으며, 이는 사용자 인터페이스가 굼뜨게 느껴지느냐 민첩하게 느껴지느냐를 가르는 차이입니다.

`data-sveltekit-preload-data` 어트리뷰트로 이 동작을 제어할 수 있으며, 값은 다음 두 가지 중 하나입니다.

- `"hover"`는 마우스가 링크 위에서 멈추면 프리로딩을 시작합니다. 모바일에서는 `touchstart`에서 프리로딩을 시작합니다
- `"tap"`은 `touchstart` 또는 `mousedown` 이벤트가 감지되는 즉시 프리로딩을 시작합니다

기본 프로젝트 템플릿은 `src/app.html`의 `<body>` 요소에 `data-sveltekit-preload-data="hover"` 어트리뷰트를 적용해 두었으므로, 기본적으로 모든 링크가 hover 시 프리로드됩니다.

```html
<body data-sveltekit-preload-data="hover">
	<div style="display: contents">%sveltekit.body%</div>
</body>
```

사용자가 링크 위에 마우스를 올렸을 때 `load`를 호출하는 것이 바람직하지 않을 때도 있습니다. 오탐이 많을 수 있거나(hover 뒤에 반드시 클릭이 이어지는 것은 아닙니다), 데이터가 매우 빠르게 갱신되어 지연이 곧 낡은 데이터를 뜻할 수 있기 때문입니다.

이런 경우 `"tap"` 값을 지정하면, 사용자가 링크를 탭하거나 클릭할 때만 SvelteKit이 `load`를 호출합니다.

```html
<a data-sveltekit-preload-data="tap" href="/stonks">
	Get current stonk values
</a>
```

> [!NOTE] `$app/navigation`의 `preloadData`를 프로그래밍 방식으로 호출할 수도 있습니다.

사용자가 데이터 사용량 절감을 선택한 경우, 즉 [`navigator.connection.saveData`](https://developer.mozilla.org/en-US/docs/Web/API/NetworkInformation/saveData)가 `true`인 경우에는 데이터를 절대 프리로드하지 않습니다.

## data-sveltekit-preload-code {#data-sveltekit-preload-code}

링크의 *데이터*를 프리로드하고 싶지 않은 경우에도 *코드*는 프리로드하는 편이 유익할 수 있습니다. `data-sveltekit-preload-code` 어트리뷰트는 `data-sveltekit-preload-data`와 비슷하게 동작하지만, 적극성이 높은 순서대로 네 가지 값 중 하나를 받을 수 있습니다.

- `"eager"`는 링크를 즉시 프리로드합니다
- `"viewport"`는 링크가 뷰포트에 들어오면 프리로드합니다
- `"hover"` - 위와 같지만 코드만 프리로드합니다
- `"tap"` - 위와 같지만 코드만 프리로드합니다

`viewport`와 `eager`는 내비게이션 직후 DOM에 존재하는 링크에만 적용됩니다. 예를 들어 `{#if ...}` 블록 안처럼 나중에 추가된 링크는 `hover`나 `tap`으로 트리거되기 전까지 프리로드되지 않습니다. DOM 변경을 공격적으로 감시할 때 생기는 성능 문제를 피하기 위해서입니다.

> [!NOTE] 코드 프리로딩은 데이터 프리로딩의 전제 조건이므로, 이 어트리뷰트는 존재하는 모든 `data-sveltekit-preload-data` 어트리뷰트보다 더 적극적인 값을 지정할 때만 효과가 있습니다.

`data-sveltekit-preload-data`와 마찬가지로, 사용자가 데이터 사용량 절감을 선택한 경우 이 어트리뷰트는 무시됩니다.

## data-sveltekit-reload {#data-sveltekit-reload}

SvelteKit이 링크를 처리하지 않고 브라우저가 처리하도록 해야 할 때가 있습니다. 링크에 `data-sveltekit-reload` 어트리뷰트를 추가하면...

```html
<a data-sveltekit-reload href="/path">Path</a>
```

...링크를 클릭할 때 전체 페이지 내비게이션이 일어납니다.

`rel="external"` 어트리뷰트가 있는 링크도 같은 방식으로 처리됩니다. 또한 이런 링크는 [사전 렌더링](page-options#prerender) 중에 무시됩니다.

## data-sveltekit-replacestate {#data-sveltekit-replacestate}

내비게이션이 브라우저의 세션 히스토리에 새 항목을 만들지 않기를 원할 때가 있습니다. 링크에 `data-sveltekit-replacestate` 어트리뷰트를 추가하면...

```html
<a data-sveltekit-replacestate href="/path">Path</a>
```

...링크를 클릭할 때 `pushState`로 새 항목을 만드는 대신 현재 `history` 항목을 교체합니다.

## data-sveltekit-reset {#data-sveltekit-reset}

내부 링크로 이동할 때 SvelteKit은 브라우저의 기본 내비게이션 동작을 그대로 따릅니다. 스크롤 위치를 0,0으로 바꿔 사용자가 페이지의 맨 왼쪽 위에 있게 하고(링크에 `#hash`가 있으면 ID가 일치하는 요소로 스크롤합니다), [포커스를 초기화](accessibility#Focus-management)합니다.

경우에 따라서는 이 동작을 끄고 싶을 수 있습니다. 링크에 `data-sveltekit-reset="false"` 어트리뷰트를 추가하면...

```html
<a href="path" data-sveltekit-reset="false">Path</a>
```

...링크를 클릭한 뒤에도 현재 스크롤 위치와 포커스된 요소가 유지됩니다.

이 어트리뷰트는 `<form method="GET">`에도 사용할 수 있습니다. 예를 들어 사용자가 입력하는 동안 제출되는 검색 폼에서 텍스트 입력란의 포커스를 유지하고 싶을 때 쓸 수 있습니다.

```html
<form data-sveltekit-reset="false">
	<input type="text" name="query">
</form>
```

일반적으로 링크에서는 포커스를 유지하지 않는 것이 좋습니다. 포커스된 요소가 (이전에 포커스되어 있던 요소가 아니라) `<a>` 태그가 되며, 스크린 리더 등 보조 기술 사용자는 보통 내비게이션 후에 포커스가 이동하리라 기대하기 때문입니다. 또한 이 어트리뷰트는 내비게이션 후에도 계속 존재하는 요소에만 사용해야 합니다. 요소가 더 이상 존재하지 않으면 사용자의 포커스가 사라져 보조 기술 사용자에게 혼란스러운 경험이 됩니다.

## 옵션 비활성화 {#Disabling-options}

옵션이 활성화된 요소 안에서 특정 옵션을 비활성화하려면 `"false"` 값을 사용합니다.

```html
<div data-sveltekit-preload-data>
	<!-- these links will be preloaded -->
	<a href="/a">a</a>
	<a href="/b">b</a>
	<a href="/c">c</a>

	<div data-sveltekit-preload-data="false">
		<!-- these links will NOT be preloaded -->
		<a href="/d">d</a>
		<a href="/e">e</a>
		<a href="/f">f</a>
	</div>
</div>
```

요소에 어트리뷰트를 조건부로 적용하려면 다음과 같이 합니다.

```svelte
<div data-sveltekit-preload-data={condition ? 'hover' : false}>
```
