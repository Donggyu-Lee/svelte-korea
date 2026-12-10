---
title: "<svelte:element>"
sourceHash: 38c6c6a69d54
status: draft
---

```svelte
<svelte:element this={expression} />
```

`<svelte:element>` 요소를 사용하면 CMS에서 가져오는 경우처럼 작성 시점에는 어떤 요소인지 알 수 없는 요소를 렌더링할 수 있습니다. 존재하는 속성과 이벤트 리스너는 모두 해당 요소에 적용됩니다.

Svelte의 내장 바인딩은 일반 요소에서 동작하지 않으므로, 지원하는 바인딩은 `bind:this` 뿐입니다.

`this`가 nullish 값이면 요소와 그 자식은 렌더링되지 않습니다.

`this`가 [void 요소](https://developer.mozilla.org/en-US/docs/Glossary/Void_element)(예: `br`)의 이름인데 `<svelte:element>`에 자식 요소가 있으면, 개발 모드에서 런타임 에러가 발생합니다.

```svelte
<script>
	let tag = $state('hr');
</script>

<svelte:element this={tag}>
	This text cannot appear inside an hr element
</svelte:element>
```

Svelte는 `this`의 값이 아니라 요소를 둘러싼 주변 환경에서 네임스페이스를 추론합니다(`'svg'` 자체는 예외입니다). SVG 요소가 일반 `<svg>` 요소나 SVG 네임스페이스가 알려진 다른 요소 안에 있지 않다면, `xmlns` 어트리뷰트로 네임스페이스를 직접 지정해야 합니다.

```svelte
<svelte:element this={tag} xmlns="http://www.w3.org/2000/svg" />
```

`this` 값이 `'svg'`인 `<svelte:element>`의 SVG 자식에도 같은 규칙이 적용됩니다. 부모에 `xmlns`를 설정하면 자식이 SVG 네임스페이스를 물려받습니다.

```svelte
<svelte:element this={tag} xmlns="http://www.w3.org/2000/svg">
	<svelte:element this={childTag} />
</svelte:element>
```

올바른 네임스페이스가 없으면 서버 렌더링 직후에는 SVG 요소가 보이다가, 클라이언트에서 다시 생성될 때 사라질 수 있습니다.

`this`는 유효한 DOM 요소 태그여야 합니다. `#text`나 `svelte:head` 같은 값은 동작하지 않습니다.
