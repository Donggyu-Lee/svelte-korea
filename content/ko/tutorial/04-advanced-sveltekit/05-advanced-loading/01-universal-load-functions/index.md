---
title: Universal load 함수
sourceHash: a0b6621ad5ac
status: draft
---

[이전 로딩 섹션](page-data)에서는 `+page.server.js`와 `+layout.server.js` 파일을 사용해 서버에서 데이터를 불러왔습니다. 데이터베이스에서 직접 데이터를 가져오거나 쿠키를 읽어야 할 때 매우 편리한 방식입니다.

하지만 클라이언트 사이드 내비게이션을 할 때는 서버에서 데이터를 불러오는 것이 맞지 않을 때도 있습니다. 예를 들면 다음과 같습니다.

- 외부 API에서 데이터를 불러올 때
- 메모리에 데이터가 있으면 그것을 사용하고 싶을 때
- 이미지가 갑자기 나타나는 현상(pop-in)을 피하려고, 이미지가 미리 로드될 때까지 내비게이션을 미루고 싶을 때
- 컴포넌트나 클래스 인스턴스처럼 직렬화할 수 없는 값을 `load`에서 반환해야 할 때 (SvelteKit은 [devalue](https://github.com/Rich-Harris/devalue)를 사용해 서버 데이터를 JSON으로 변환합니다)

이번 실습에서는 마지막 경우를 다룹니다. `src/routes/red/+page.server.js`, `src/routes/green/+page.server.js`, `src/routes/blue/+page.server.js`의 서버 `load` 함수는 데이터처럼 직렬화할 수 없는 `component` 함수를 반환합니다. `/red`, `/green`, `/blue`로 이동하면 터미널에 'Data returned from `load` ... is not serializable' 에러가 표시됩니다.

서버 `load` 함수를 universal `load` 함수로 바꾸려면 각 `+page.server.js` 파일의 이름을 `+page.js`로 변경하세요. 이제 이 함수들은 서버 사이드 렌더링 중에 서버에서 실행되고, 앱이 하이드레이트될 때나 사용자가 클라이언트 사이드 내비게이션을 수행할 때는 브라우저에서도 실행됩니다.

이제 이 `load` 함수들이 반환한 `component`를 `src/routes/+layout.svelte`를 포함해 다른 값처럼 사용할 수 있습니다.

```svelte
/// file: src/routes/+layout.svelte
<nav
	class={[page.data.color && 'has-color']}
	style:background={page.data.color ?? 'var(--bg-2)'}
>
	<a href="/">home</a>
	<a href="/red">red</a>
	<a href="/green">green</a>
	<a href="/blue">blue</a>

+++	{#if page.data.component}
		<page.data.component />
	{/if}+++
</nav>
```

서버 `load` 함수와 universal `load` 함수의 차이, 그리고 각각 언제 사용하는지 더 알아보려면 [문서](/docs/kit/load#Universal-vs-server)를 읽어보세요.
