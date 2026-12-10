---
title: 스코프 스타일
tags: styles-scoped
sourceHash: abec41653eb9
status: draft
---

Svelte 컴포넌트는 해당 컴포넌트에 속한 CSS를 담은 `<style>` 요소를 포함할 수 있습니다. 이 CSS는 기본적으로 *스코프*가 적용됩니다. 즉, 스타일이 해당 컴포넌트 바깥의 페이지 요소에는 적용되지 않습니다.

이는 컴포넌트 스타일의 해시를 기반으로 한 클래스(예: `svelte-123xyz`)를 영향받는 요소에 추가하는 방식으로 동작합니다.

```svelte
<style>
	p {
		/* this will only affect <p> elements in this component */
		color: burlywood;
	}
</style>
```

## 명시도 {#Specificity}

스코프 클래스(예: `.svelte-123xyz`)가 셀렉터에 추가되므로, 스코프가 적용된 각 셀렉터는 [명시도](https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity)가 0-1-0만큼 올라갑니다. 따라서 (예를 들어) 컴포넌트에 정의한 `p` 셀렉터는 전역 스타일시트에 정의한 `p` 셀렉터보다 우선합니다. 전역 스타일시트가 나중에 로드되더라도 마찬가지입니다.

경우에 따라 스코프 클래스를 셀렉터에 여러 번 추가해야 할 때가 있습니다. 이때 첫 번째 이후에는 명시도가 더 올라가지 않도록 `:where(.svelte-xyz123)` 형태로 추가합니다.

## 스코프 키프레임 {#Scoped-keyframes}

컴포넌트가 `@keyframes`를 정의하면, 같은 해시 방식으로 그 이름에 컴포넌트 스코프가 적용됩니다. 컴포넌트 안의 `animation` 규칙도 마찬가지로 조정됩니다.

```svelte
<style>
	.bouncy {
		animation: bounce 10s;
	}

	/* these keyframes are only accessible inside this component */
	@keyframes bounce {
		/* ... */
	}
</style>
```
