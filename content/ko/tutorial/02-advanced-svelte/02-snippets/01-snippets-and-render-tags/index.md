---
title: 스니펫과 렌더 태그
sourceHash: c13c06de4109
status: draft
---

snippet을 사용하면 별도의 파일로 분리하지 않고도 컴포넌트 안에서 콘텐츠를 재사용할 수 있습니다.

이번 연습에서는 [삼불원숭이(three wise monkeys)](https://en.wikipedia.org/wiki/Three_wise_monkeys)의 유니코드 이스케이프 시퀀스와 HTML 엔티티를 함께 보여 주는 표를 만듭니다. 지금은 원숭이가 한 마리뿐입니다.

물론 마크업을 복사해서 붙여 넣어도 됩니다. 아니면 `{ emoji, description }` 객체 배열을 만들어 `{#each ...}` 블록에 넘길 수도 있습니다. 하지만 마크업을 재사용 가능한 블록으로 캡슐화하는 쪽이 더 깔끔합니다.

먼저 *snippet을 선언*합니다.

```svelte
/// file: App.svelte
+++{#snippet monkey()}+++
	<tr>
		<td>{emoji}</td>
		<td>{description}</td>
		<td>\u{emoji.charCodeAt(0).toString(16)}\u{emoji.charCodeAt(1).toString(16)}</td>
		<td>&amp#{emoji.codePointAt(0)}</td>
	</tr>
+++{/snippet}+++
```

원숭이는 *렌더링*하기 전까지 화면에 보이지 않습니다. 렌더링해 봅시다.

```svelte
/// file: App.svelte
<tbody>
	{#snippet monkey()}...{/snippet}

	+++{@render monkey()}+++
</tbody>
```

나머지 원숭이에도 snippet을 쓰려면 먼저 snippet에 데이터를 전달해야 합니다. snippet은 매개변수를 0개 이상 가질 수 있습니다.

```svelte
/// file: App.svelte
<tbody>
	+++{#snippet monkey(emoji, description)}...{/snippet}+++

	+++{@render monkey('🙈', 'see no evil')}+++
</tbody>
```

> [!NOTE] 원한다면 구조 분해한 매개변수도 사용할 수 있습니다.

나머지 원숭이도 추가하세요.

- `'🙈', 'see no evil'`
- `'🙉', 'hear no evil'`
- `'🙊', 'speak no evil'`

마지막으로, 더 이상 필요 없는 `<script>` 블록을 삭제합니다.

```svelte
/// file: App.svelte
---<script>
	let emoji = '🙈';
	let description = 'see no evil';
</script>---
```

> [!NOTE] snippet은 컴포넌트 안 어디에서나 선언할 수 있습니다. 다만 함수와 마찬가지로, 같은 '스코프' 또는 하위 스코프에 있는 렌더 태그에서만 보입니다.
