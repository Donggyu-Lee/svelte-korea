---
title: 개요
sourceHash: 0288b5d48fe5
status: draft
---

Svelte는 웹 사용자 인터페이스를 만드는 프레임워크입니다. 컴파일러를 사용해 HTML, CSS, JavaScript로 작성한 선언적 컴포넌트를…

```svelte
<!--- file: App.svelte --->
<script>
	function greet() {
		alert('Welcome to Svelte!');
	}
</script>

<button onclick={greet}>click me</button>

<style>
	button {
		font-size: 2em;
	}
</style>
```

…군더더기 없이 고도로 최적화된 JavaScript로 변환합니다.

독립형 컴포넌트부터 (Svelte의 짝꿍 애플리케이션 프레임워크인 [SvelteKit](../kit)을 사용한) 야심찬 풀스택 앱, 그리고 그 사이의 모든 것까지 웹에서 만들 수 있는 거의 모든 것을 Svelte로 만들 수 있습니다.

이 페이지들은 레퍼런스 문서입니다. Svelte를 처음 접한다면 [인터랙티브 튜토리얼](/tutorial)부터 시작하고, 궁금한 점이 생겼을 때 이곳으로 돌아오기를 권합니다.

[플레이그라운드](/playground)에서 Svelte를 온라인으로 체험해 볼 수도 있고, 더 완전한 기능을 갖춘 환경이 필요하다면 [StackBlitz](https://sveltekit.new)를 이용할 수도 있습니다.
