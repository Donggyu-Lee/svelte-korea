---
title: style 지시어
tags: template-style
sourceHash: b7e2209f599d
status: draft
---

`class`와 마찬가지로 인라인 `style` 어트리뷰트도 그대로 작성할 수 있습니다. Svelte는 결국 멋진 기능이 더해진 HTML일 뿐이니까요.

```svelte
/// file: App.svelte
<button
	class="card"
	+++style="transform: {flipped ? 'rotateY(0)' : ''}; --bg-1: palegoldenrod; --bg-2: black; --bg-3: goldenrod"+++
	onclick={() => flipped = !flipped}
>
```

스타일이 많아지면 코드가 다소 지저분해 보일 수 있습니다. 이럴 때 `style:` 지시어를 사용하면 깔끔하게 정리할 수 있습니다.

```svelte
/// file: App.svelte
<button
	class="card"
+++	style:transform={flipped ? 'rotateY(0)' : ''}
	style:--bg-1="palegoldenrod"
	style:--bg-2="black"
	style:--bg-3="goldenrod"+++
	onclick={() => flipped = !flipped}
>
```
