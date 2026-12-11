---
title: "<svelte:boundary>"
sourceHash: a437262886cf
status: draft
---

에러로 인해 앱이 망가진 상태로 남지 않도록 `<svelte:boundary>` 요소를 사용해 에러를 *에러 경계(error boundary)* 안에 가둘 수 있습니다.

이 예제의 `<FlakyComponent>`에는 버그가 있습니다. 버튼을 클릭하면 `mouse`가 `null`로 설정되어, 템플릿의 `{mouse.x}`와 `{mouse.y}` 표현식을 렌더링하지 못합니다.

이상적으로는 버그를 고치면 됩니다. 하지만 항상 그럴 수 있는 것은 아닙니다. 컴포넌트가 다른 사람의 것일 수도 있고, 예상치 못한 상황에 대비해야 할 때도 있습니다. 먼저 `<FlakyComponent />`를 `<svelte:boundary>`로 감쌉니다.

```svelte
<!--- file: App.svelte --->
+++<svelte:boundary>+++
	<FlakyComponent />
+++</svelte:boundary>+++
```

경계에 핸들러를 지정하지 않았으므로 아직은 달라진 것이 없습니다. 에러가 발생했을 때 보여줄 UI를 제공하려면 `failed` [snippet](snippets-and-render-tags)을 추가하세요.

```svelte
<!--- file: App.svelte --->
<svelte:boundary>
	<FlakyComponent />

+++	{#snippet failed(error)}
		<p>Oops! {error.message}</p>
	{/snippet}+++
</svelte:boundary>
```

이제 버튼을 클릭하면 경계의 내용이 snippet으로 대체됩니다. `failed`에 전달되는 두 번째 인수를 사용하면 상태를 초기화해 볼 수 있습니다.

```svelte
<!--- file: App.svelte --->
<svelte:boundary>
	<FlakyComponent />

	{#snippet failed(error+++, reset+++)}
		<p>Oops! {error.message}</p>
		+++<button onclick={reset}>Reset</button>+++
	{/snippet}
</svelte:boundary>
```

`onerror` 핸들러도 지정할 수 있습니다. 이 핸들러는 `failed` snippet에 전달되는 것과 같은 인수로 호출됩니다.

```svelte
<!--- file: App.svelte --->
<svelte:boundary +++onerror={(e) => console.error(e)}+++>
	<FlakyComponent />

	{#snippet failed(error, reset)}
		<p>Oops! {error.message}</p>
		<button onclick={reset}>Reset</button>
	{/snippet}
</svelte:boundary>
```

에러 정보를 리포팅 서비스로 보내거나, 에러 경계 바깥에 UI를 추가할 때 유용합니다.
