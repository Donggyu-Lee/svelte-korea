---
title: "#lib"
tags: lib
sourceHash: 1ec26a191c65
status: draft
---

[`sv` CLI](/docs/cli/overview)로 새 SvelteKit 프로젝트를 생성하면, `package.json`에 다음 내용을 추가해 `src/lib` 디렉터리를 가리키는 `#lib` import 별칭(alias)을 자동으로 만듭니다.

```json
{
	"imports": {
		"#lib": "./src/lib/index.js",
		"#lib/*": "./src/lib/*"
	}
}
```

`#` 접두사는 패키지 내부 별칭용으로 `#`를 예약해 둔 Node의 내장 [subpath imports](https://nodejs.org/api/packages.html#subpath-imports) 기능을 활용합니다. Vite와 TypeScript는 둘 다 이 기능을 기본으로 지원합니다.

> [!LEGACY]
> 이전에는 이 별칭이 `$lib`였고 SvelteKit이 자동으로 설정했습니다. 이제는 `#lib`이며 `package.json`의 `imports` 필드에 직접 선언해야 합니다. `import { foo } from '$lib/foo.js'`는 `import { foo } from '#lib/foo.js'`로 바뀝니다.

```svelte
<!--- file: src/lib/Component.svelte --->
A reusable component
```

```svelte
<!--- file: src/routes/+page.svelte --->
<script>
	import Component from '#lib/Component.svelte';
</script>

<Component />
```
