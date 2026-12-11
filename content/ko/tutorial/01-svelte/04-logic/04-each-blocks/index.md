---
title: Each 블록
tags: template-each
sourceHash: 9675fee8f523
status: draft
---

사용자 인터페이스를 만들다 보면 데이터 목록을 다룰 일이 자주 생깁니다. 이번 연습에서는 `<button>` 마크업을 색상만 바꿔 가며 여러 번 반복했는데, 아직 더 추가해야 합니다.

일일이 복사하고 붙여넣고 수정하는 대신, 첫 번째 버튼만 남기고 모두 지운 다음 `each` 블록을 사용할 수 있습니다.

```svelte
/// file: App.svelte
<div>
	+++{#each colors as color}+++
		<button
			style="background: red"
			aria-label="red"
			aria-current={selected === 'red'}
			onclick={() => selected = 'red'}
		></button>
	+++{/each}+++
</div>
```

> [!NOTE] 표현식(여기서는 `colors`)은 모든 이터러블이나 배열 유사 객체가 될 수 있습니다. 즉, [`Array.from`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from)으로 처리할 수 있는 것이면 무엇이든 됩니다.

이제 `"red"` 대신 `color` 변수를 사용해야 합니다.

```svelte
/// file: App.svelte
<div>
	{#each colors as color}
		<button
			style="background: +++{color}+++"
			aria-label=+++{color}+++
			aria-current={selected === +++color+++}
			onclick={() => selected = +++color+++}
		></button>
	{/each}
</div>
```

다음과 같이 두 번째 인수로 현재 *인덱스*를 가져올 수 있습니다.

```svelte
/// file: App.svelte
<div>
	{#each colors as color, +++i}+++
		<button
			style="background: {color}"
			aria-label={color}
			aria-current={selected === color}
			onclick={() => selected = color}
		>+++{i + 1}+++</button>
	{/each}
</div>
```
