---
title: $inspect
tags: rune-inspect
sourceHash: 3ca831a94d24
status: draft
---

> [!NOTE] `$inspect`는 개발 중에만 동작합니다. 프로덕션 빌드에서는 아무 동작도 하지 않습니다(noop).

`$inspect` 룬은 `console.log`와 거의 같지만, 인수가 바뀔 때마다 다시 실행된다는 점이 다릅니다. `$inspect`는 반응형 상태를 깊게 추적하므로, 세밀한 반응성(fine-grained reactivity)으로 객체나 배열 내부의 값을 업데이트해도 다시 실행됩니다.

<!-- codeblock:start {"title":"$inspect(...)"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let count = $state(0);
	let message = $state('hello');

	$inspect(count, message); // will console.log when `count` or `message` change
</script>

<button onclick={() => count++}>Increment</button>
<input bind:value={message} />
```
<!-- codeblock:end -->

업데이트가 일어나면 스택 트레이스가 출력되므로 상태 변경이 어디서 시작됐는지 쉽게 찾을 수 있습니다(기술적인 제약 때문에 플레이그라운드에서는 출력되지 않습니다).

## $inspect(...).with {#$inspect().with}

`$inspect(...)`는 `with` 메서드를 가진 객체를 반환합니다. 이 메서드에 콜백을 넘기면 `console.log` 대신 그 콜백이 호출됩니다. 콜백의 첫 번째 인수는 `"init"` 또는 `"update"`이고, 그 뒤의 인수는 `$inspect`에 전달한 값입니다.

<!-- codeblock:start {"title":"$inspect(...).with(...)"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let count = $state(0);

	$inspect(count).with((type, count) => {
		if (type === 'update') {
			debugger; // or `console.trace`, or whatever you want
		}
	});
</script>

<button onclick={() => count++}>Increment</button>
```
<!-- codeblock:end -->

## $inspect.trace(...) {#$inspect.trace()}

5.14에서 추가된 이 룬을 사용하면, 개발 중에 이 룬을 둘러싼 함수가 *추적*됩니다. 함수가 [이펙트]($effect)나 [파생 상태]($derived)의 일부로 다시 실행될 때마다, 어떤 반응형 상태 때문에 이펙트가 실행됐는지에 대한 정보가 콘솔에 출력됩니다.

```svelte
<script>
	import { doSomeWork } from './elsewhere';

	$effect(() => {
		+++// $inspect.trace must be the first statement of a function body+++
		+++$inspect.trace();+++
		doSomeWork();
	});
</script>
```

`$inspect.trace`는 첫 번째 인수로 레이블을 선택적으로 받을 수 있습니다.

## 템플릿에서 사용하기 {#In-templates}

독립된 템플릿 표현식에서도 `$inspect(...)`를 사용할 수 있습니다. 블록 안에서만 접근할 수 있는 값을 확인할 때 유용합니다.

<!-- codeblock:start {"title":"$inspect in templates"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let users = $state([{ firstname: 'Ada', lastname: 'Lovelace' }]);
</script>

{#each users as user}
	{$inspect(user)}
	<h1>Hello {user.firstname}!</h1>
{/each}
```
<!-- codeblock:end -->
