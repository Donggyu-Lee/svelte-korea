---
title: class
tags: template-class
sourceHash: 6af56526f413
status: draft
---

요소에 클래스를 지정하는 방법은 두 가지입니다. `class` 어트리뷰트를 쓰는 방법과 `class:` 지시어를 쓰는 방법입니다.

## 어트리뷰트 {#Attributes}

원시 값은 다른 어트리뷰트와 똑같이 처리됩니다.

```svelte
<div class={large ? 'large' : 'small'}>...</div>
```

> [!NOTE]
> 역사적인 이유로 `false`, `NaN` 같은 falsy 값은 문자열로 변환됩니다(`class="false"`). 반면 `class={undefined}`(또는 `null`)는 어트리뷰트 자체가 생략됩니다. 이후 Svelte 버전에서는 모든 falsy 값이 `class`를 생략시키도록 바뀔 예정입니다.

### 객체와 배열 {#Objects-and-arrays}

Svelte 5.16부터 `class`에 객체나 배열을 쓸 수 있으며, 이 값은 [clsx](https://github.com/lukeed/clsx)를 사용해 문자열로 변환됩니다.

값이 객체이면 truthy 키가 추가됩니다.

```svelte
<script>
	let { cool } = $props();
</script>

<!-- results in `class="cool"` if `cool` is truthy,
     `class="lame"` otherwise -->
<div class={{ cool, lame: !cool }}>...</div>
```

값이 배열이면 truthy 값이 합쳐집니다.

```svelte
<!-- if `faded` and `large` are both truthy, results in
     `class="saturate-0 opacity-50 scale-200"` -->
<div class={[faded && 'saturate-0 opacity-50', large && 'scale-200']}>...</div>
```

배열 형태든 객체 형태든 하나의 조건으로 여러 클래스를 한꺼번에 지정할 수 있습니다. Tailwind 같은 도구를 쓸 때 특히 유용합니다.

배열 안에는 배열과 객체를 넣을 수 있으며, clsx가 이를 평탄화합니다. 예를 들어 컴포넌트 내부의 클래스와 props로 받은 클래스를 합칠 때 편리합니다.

```svelte
<!--- file: Button.svelte --->
<script>
	let props = $props();
</script>

<button {...props} class={['cool-button', props.class]}>
	{@render props.children?.()}
</button>
```

이 컴포넌트를 사용하는 쪽에서도 객체, 배열, 문자열을 자유롭게 섞어 쓸 수 있습니다.

```svelte
<!--- file: App.svelte --->
<script>
	import Button from './Button.svelte';
	let useTailwind = $state(false);
</script>

<Button
	onclick={() => useTailwind = true}
	class={{ 'bg-blue-700 sm:w-1/2': useTailwind }}
>
	Accept the inevitability of Tailwind
</Button>
```

Svelte 5.19부터는 `ClassValue` 타입도 제공됩니다. 요소의 `class` 어트리뷰트가 받을 수 있는 값의 타입이며, 컴포넌트 props에서 타입 안전하게 클래스 이름을 받고 싶을 때 유용합니다.

```svelte
<script lang="ts">
	import type { ClassValue } from 'svelte/elements';

	const props: { class: ClassValue } = $props();
</script>

<div class={['original', props.class]}>...</div>
```

## `class:` 지시어 {#The-class:-directive}

Svelte 5.16 이전에는 `class:` 지시어가 요소에 조건부로 클래스를 지정하는 가장 편한 방법이었습니다.

```svelte
<!-- These are equivalent -->
<div class={{ cool, lame: !cool }}>...</div>
<div class:cool={cool} class:lame={!cool}>...</div>
```

다른 지시어와 마찬가지로, 클래스 이름과 값의 이름이 같으면 축약형을 쓸 수 있습니다.

```svelte
<div class:cool class:lame={!cool}>...</div>
```

> [!NOTE] 오래된 버전의 Svelte를 쓰는 경우가 아니라면 `class:`는 되도록 쓰지 마세요. 어트리뷰트 방식이 더 강력하고 조합하기 좋습니다.
