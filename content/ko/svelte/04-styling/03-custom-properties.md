---
title: 커스텀 속성
tags: styles-custom-properties
sourceHash: 4c71513242ac
status: draft
---

정적·동적 CSS 커스텀 속성(custom properties)을 모두 컴포넌트에 전달할 수 있습니다.

```svelte
<Slider
	bind:value
	min={0}
	max={100}
	--track-color="black"
	--thumb-color="rgb({r} {g} {b})"
/>
```

> [!NOTE] 커스텀 속성은 하나씩 따로 지정해야 합니다. [스프레드 어트리뷰트](basic-markup#Spread-attributes)로는 전달할 수 없습니다.

컴포넌트 내부에서는 [`var(...)`](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)를 사용해 이 커스텀 속성을 읽을 수 있으며, 대체값(fallback)도 지정할 수 있습니다.

```svelte
<style>
	.track {
		background: var(--track-color, #aaa);
	}

	.thumb {
		background: var(--thumb-color, blue);
	}
</style>
```

값을 컴포넌트에 직접 지정하지 않아도 됩니다. 부모 요소에 커스텀 속성이 정의되어 있기만 하면 컴포넌트가 그 값을 사용할 수 있습니다. 전역 스타일시트의 `:root` 요소에 커스텀 속성을 정의해 애플리케이션 전체에 적용하는 방식이 흔히 쓰입니다.

## 동작 방식 {#How-it-works}

위 코드는 내부적으로 다음 코드와 같습니다.

```svelte
<svelte-css-wrapper style="display: contents; --track-color: black; --thumb-color: rgb({r} {g} {b})">
	<Slider
		bind:value
		min={0}
		max={100}
	/>
</svelte-css-wrapper>
```

SVG 요소에서는 `<g>`를 대신 사용합니다.

```svelte
<g style="--track-color: black; --thumb-color: rgb({r} {g} {b})">
	<Slider
		bind:value
		min={0}
		max={100}
	/>
</g>
```

> [!NOTE] 이렇게 추가된 요소는 레이아웃에 영향을 주지 않지만, 예를 들어 `>` 결합자(combinator)로 컴포넌트 컨테이너 바로 안쪽의 요소를 선택하는 CSS 선택자에는 *영향을 줍니다*.
