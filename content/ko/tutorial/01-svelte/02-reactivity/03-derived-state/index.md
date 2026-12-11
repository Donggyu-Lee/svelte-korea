---
title: 파생 상태
tags: rune-derived
sourceHash: f83929c55ee5
status: draft
---

다른 상태에서 상태를 *파생*해야 할 때가 자주 있습니다. 이럴 때 `$derived` 룬을 사용합니다.

```js
/// file: App.svelte
let numbers = $state([1, 2, 3, 4]);
+++let total = $derived(numbers.reduce((t, n) => t + n, 0));+++
```

이제 마크업에서 `total`을 사용할 수 있습니다.

```svelte
/// file: App.svelte
<p>{numbers.join(' + ')} = +++{total}+++</p>
```

`$derived` 선언 안의 표현식은 의존성(여기서는 `numbers`뿐입니다)이 업데이트될 때마다 다시 평가됩니다.
