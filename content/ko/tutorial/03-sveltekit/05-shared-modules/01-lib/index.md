---
title: "#lib 서브패스 임포트"
sourceHash: 023c472f52f5
status: draft
---

SvelteKit은 디렉터리 기반 라우팅을 사용하므로, 모듈과 컴포넌트를 그것을 사용하는 라우트 옆에 두기 쉽습니다. '코드는 사용하는 곳 가까이에 둔다'는 것이 좋은 경험 법칙입니다.

하지만 코드가 여러 곳에서 쓰일 때도 있습니다. 이럴 때는 임포트 앞에 `../../../../` 같은 접두사를 붙이지 않고도 모든 라우트에서 접근할 수 있는 위치가 있으면 편리합니다. 이 앱의 `package.json`에는 `#lib/*`를 `src/lib` 디렉터리에 매핑하는 [패키지 서브패스 임포트](https://nodejs.org/api/packages.html#subpath-imports)가 선언되어 있습니다.

```json
/// file: package.json
{
	// ...
	"imports": {
		"#lib": "./src/lib/index.js",
		"#lib/*": "./src/lib/*"
	}
}
```

이는 Node의 표준 기능이며, 새 SvelteKit 앱을 생성하면 `package.json`에 자동으로 설정됩니다. 이 설정 덕분에 `src/lib` 안의 모든 것을 어떤 모듈에서든 `#lib`로 접근할 수 있습니다.

이 연습의 두 `+page.svelte` 파일은 모두 `src/lib/message.js`를 임포트합니다. 그런데 `/a/deeply/nested/route`로 이동하면 접두사가 잘못되어 앱이 깨집니다. 대신 `#lib/message.js`를 사용하도록 수정하세요.

```svelte
/// file: src/routes/a/deeply/nested/route/+page.svelte
<script>
	import { message } from +++'#lib/message.js'+++;
</script>

<h1>a deeply nested route</h1>
<p>{message}</p>
```

`src/routes/+page.svelte`도 똑같이 수정하세요.

```svelte
/// file: src/routes/+page.svelte
<script>
	import { message } from +++'#lib/message.js'+++;
</script>

<h1>home</h1>
<p>{message}</p>
```
