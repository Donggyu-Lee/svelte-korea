---
title: updated
sourceHash: 01c10d106965
status: draft
---

`updated` 상태는 페이지를 처음 연 이후 앱의 새 버전이 배포되었다면 `true`입니다.

버전 폴링은 기본적으로 한 시간에 한 번 실행됩니다. SvelteKit은 데이터 요청, remote function 호출, form action의 응답을 받은 뒤에도 새 버전을 확인하며, 탭이 포커스를 받거나 화면에 보일 때도 확인합니다. 이 연습에서는 데모를 위해 `vite.config.js`에서 더 짧은 `version.pollInterval`을 설정해 기본값을 덮어씁니다.

```svelte
/// file: src/routes/+layout.svelte
<script>
	import { page, navigating, +++updated+++ } from '$app/state';
</script>
```

버전 확인은 프로덕션에서만 이루어지며 개발 중에는 이루어지지 않습니다. 그래서 이 튜토리얼에서는 `updated.current`가 항상 `false`입니다.

`updated.check()`를 호출하면 `pollInterval`과 상관없이 새 버전을 직접 확인할 수 있습니다.

```svelte
/// file: src/routes/+layout.svelte

+++{#if updated.current}+++
	<div class="toast">
		<p>
			A new version of the app is available

			<button onclick={() => location.reload()}>
				reload the page
			</button>
		</p>
	</div>
+++{/if}+++
```

> [!NOTE] SvelteKit 2.12 이전에는 같은 정보를 제공하는 `$updated` store가 있는 `$app/stores`를 사용해야 했습니다. 이 store는 SvelteKit 3에서 `$app/state`로 대체되면서 제거되었습니다.

> [!NOTE] SvelteKit 2는 기본적으로 폴링하지 않았으며, `updated.check()`를 호출하거나 내비게이션이 실패했을 때만 새 버전을 확인했습니다.
