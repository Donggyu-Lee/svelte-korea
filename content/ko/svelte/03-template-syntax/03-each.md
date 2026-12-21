---
title: "{#each ...}"
tags: template-each
sourceHash: 99d366950364
status: draft
---

```svelte
<!--- copy: false  --->
{#each expression as name}...{/each}
```

```svelte
<!--- copy: false  --->
{#each expression as name, index}...{/each}
```

each 블록으로 값을 순회할 수 있습니다. 순회할 값은 배열, 배열과 비슷한 객체(즉, `length` 속성이 있는 모든 것), 또는 `Map`, `Set` 같은 이터러블일 수 있습니다. (내부적으로는 [`Array.from`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from)으로 배열로 변환됩니다.)

값이 `null` 또는 `undefined`이면 빈 배열과 똑같이 취급합니다(해당하는 경우 [else 블록](#Else-blocks)이 렌더링됩니다).

```svelte
<h1>Shopping list</h1>
<ul>
	{#each items as item}
		<li>{item.name} x {item.qty}</li>
	{/each}
</ul>
```

each 블록에는 `array.map(...)` 콜백의 두 번째 인수와 같은 *인덱스*도 지정할 수 있습니다.

```svelte
{#each items as item, i}
	<li>{i + 1}: {item.name} x {item.qty}</li>
{/each}
```

## 키가 있는 each 블록 {#Keyed-each-blocks}

```svelte
<!--- copy: false  --->
{#each expression as name (key)}...{/each}
```

```svelte
<!--- copy: false  --->
{#each expression as name, index (key)}...{/each}
```

각 리스트 항목을 고유하게 식별하는 *키* 표현식을 제공하면, Svelte는 데이터가 바뀔 때 이 키를 사용해 항목을 삽입, 이동, 삭제하는 방식으로 리스트를 똑똑하게 업데이트합니다. 키가 없으면 끝에서 항목을 추가하거나 제거하고 중간의 상태를 갱신하는 방식으로 동작합니다.

키는 어떤 객체든 될 수 있지만, 객체 자체가 바뀌어도 식별성이 유지되므로 문자열과 숫자를 권장합니다.

```svelte
{#each items as item (item.id)}
	<li>{item.name} x {item.qty}</li>
{/each}

<!-- or with additional index value -->
{#each items as item, i (item.id)}
	<li>{i + 1}: {item.name} x {item.qty}</li>
{/each}
```

each 블록에서는 구조 분해와 나머지(rest) 패턴을 자유롭게 사용할 수 있습니다.

```svelte
{#each items as { id, name, qty }, i (id)}
	<li>{i + 1}: {name} x {qty}</li>
{/each}

{#each objects as { id, ...rest }}
	<li><span>{id}</span><MyComponent {...rest} /></li>
{/each}

{#each items as [id, ...rest]}
	<li><span>{id}</span><MyComponent values={rest} /></li>
{/each}
```

## 항목이 없는 each 블록 {#Each-blocks-without-an-item}

```svelte
<!--- copy: false  --->
{#each expression}...{/each}
```

```svelte
<!--- copy: false  --->
{#each expression, index}...{/each}
```

무언가를 `n`번 렌더링하고 싶을 뿐이라면 `as` 부분을 생략할 수 있습니다.

<!-- codeblock:start {"title":"Chess board"} -->
```svelte
<!--- file: App.svelte --->
<div class="chess-board">
	{#each { length: 8 }, rank}
		{#each { length: 8 }, file}
			<div class={{ black: (rank + file) % 2 === 1 }}></div>
		{/each}
	{/each}
</div>

<style>
	.chess-board {
		display: grid;
		grid-template-columns: repeat(8, 1fr);
		grid-template-rows: repeat(8, 1fr);
		border: 1px solid black;
		aspect-ratio: 1;

		.black {
			background: black;
		}
	}
</style>
```
<!-- codeblock:end -->

## Else 블록 {#Else-blocks}

```svelte
<!--- copy: false  --->
{#each expression as name}...{:else}...{/each}
```

each 블록에는 `{:else}` 절도 둘 수 있으며, 리스트가 비어 있을 때 렌더링됩니다.

```svelte
{#each todos as todo}
	<p>{todo.text}</p>
{:else}
	<p>No tasks today!</p>
{/each}
```
