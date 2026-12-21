---
title: 개요
sourceHash: 7f4b77b08288
status: draft
---

Svelte 5는 [룬](what-are-runes), [snippet](snippet), 이벤트 어트리뷰트 등 Svelte API에 중요한 변화를 도입했습니다. 그 결과 Svelte 3/4의 일부 기능은 더 이상 권장되지 않으며(별도로 명시하지 않는 한 당분간은 계속 지원됩니다) 결국 제거될 예정입니다. [기존 코드를 마이그레이션](v5-migration-guide)할 때는 점진적으로 진행하기를 권장합니다.

다음 페이지들은 아래 독자를 위해 이 기능들을 설명합니다.

- 아직 Svelte 3/4를 사용하는 개발자
- Svelte 5를 사용하지만 아직 마이그레이션하지 않은 컴포넌트가 있는 개발자

레거시 모드는 더 이상 권장되지 않습니다. 컴포넌트가 레거시 반응성에 의존하거나 룬을 명시적으로 비활성화하면, 컴파일러는 컴포넌트마다 한 번씩 [`legacy_mode_deprecated`](compiler-warnings#legacy_mode_deprecated) 경고를 발생시킵니다. 정적 마크업만 담은 컴포넌트처럼 룬이 전혀 필요 없는 컴포넌트는 바꿀 필요가 없습니다.

컴포넌트가 *룬 모드*가 되면(룬을 사용하거나 `runes: true` 컴파일러 옵션을 명시적으로 설정하면 룬 모드를 선택할 수 있습니다) 레거시 모드 기능은 더 이상 사용할 수 없습니다.

`<svelte:options runes={false} />`, `runes: false` 컴파일러 옵션, `export let`, `$:`, `$$props`, `$$restProps` 때문에 명시적으로 레거시 모드가 된 컴포넌트는 Svelte 3/4와 마찬가지로, 템플릿 표현식이 참조하는 변수가 바뀔 때 해당 표현식을 다시 실행합니다. 표현식이 클래스 필드나 함수 호출 안에서 읽는 `$state`는 추적되지 않습니다. 따라서 `value`가 [`.svelte.js` 모듈](svelte-js-files)에 있는 클래스 인스턴스의 `$state` 필드라면, `counter.increment()`를 호출해도 `{counter.value}`는 다시 실행되지 않습니다. 레거시 모드 컴포넌트에서 이런 상태를 사용하려면 [`toStore`](svelte-store#toStore)로 store로 변환하세요.

```svelte
<svelte:options runes={false} />

<script>
	import { toStore } from 'svelte/store';
	import { counter } from './counter.svelte.js';

	const count = toStore(() => counter.value);
</script>

<button on:click={() => counter.increment()}>{$count}</button>
```

Svelte 3/4 문법만 알고 싶다면 [v4.svelte.dev](https://v4.svelte.dev)에서 해당 문서를 볼 수 있습니다.
