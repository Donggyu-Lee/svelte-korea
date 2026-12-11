---
title: class 어트리뷰트
tags: template-class
sourceHash: 4703f0ef46de
status: draft
---

다른 어트리뷰트와 마찬가지로, JavaScript 표현식으로 클래스를 지정할 수 있습니다. 여기서는 카드에 `flipped` 클래스를 추가해 보겠습니다.

```svelte
/// file: App.svelte
<button
	class="card {+++flipped ? 'flipped' : ''+++}"
	onclick={() => flipped = !flipped}
>
```

기대한 대로 동작합니다. 이제 카드를 클릭하면 뒤집힙니다.

더 깔끔하게 만들 수도 있습니다. 조건에 따라 클래스를 추가하거나 제거하는 패턴은 UI 개발에서 아주 흔합니다. 그래서 Svelte는 객체나 배열을 넘기면 [clsx](https://github.com/lukeed/clsx)로 문자열로 변환해 줍니다.

```svelte
/// file: App.svelte
<button
	+++class={["card", { flipped }]}+++
	onclick={() => flipped = !flipped}
>
```

이 코드는 '`card` 클래스는 항상 추가하고, `flipped`가 참 같은 값(truthy)일 때마다 `flipped` 클래스를 추가한다'는 뜻입니다.

조건부 클래스를 조합하는 더 많은 예시는 [`class` 문서](/docs/svelte/class)를 참고하세요.
