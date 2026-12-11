---
title: Props 전개하기
sourceHash: c20cda7238e0
status: draft
---

이번 연습에서는 `App.svelte`에서 `PackageInfo.svelte`가 기대하는 `name` prop을 넘겨주지 않았습니다. 그래서 `<code>` 요소가 비어 있고 npm 링크도 깨져 있습니다.

prop을 추가해서 고칠 *수도* 있습니다...

```svelte
/// file: App.svelte
<PackageInfo
	+++name={pkg.name}+++
	version={pkg.version}
	description={pkg.description}
	website={pkg.website}
/>
```

...하지만 `pkg`의 속성이 컴포넌트가 기대하는 props와 일치하므로, 대신 컴포넌트에 '전개(spread)'할 수 있습니다.

```svelte
/// file: App.svelte
<PackageInfo +++{...pkg}+++ />
```

> [!NOTE] 반대로 `PackageInfo.svelte`에서는 나머지 속성(rest property)을 사용해 컴포넌트에 전달된 모든 props가 담긴 객체를 얻을 수 있습니다...
>
> ```js
> let { name, ...stuff } = $props();
> ```
>
> ...또는 [구조 분해](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment)를 아예 하지 않아도 됩니다.
>
> ```js
> let stuff = $props();
> ```
>
> ...이 경우에는 객체 경로로 속성에 접근합니다.
>
> ```js
> console.log(stuff.name, stuff.version, stuff.description, stuff.website);
> ```
