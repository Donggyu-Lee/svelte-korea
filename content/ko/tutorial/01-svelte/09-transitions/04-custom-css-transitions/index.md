---
title: 커스텀 CSS 트랜지션
sourceHash: ee866dce7bcb
status: draft
---

`svelte/transition` 모듈에는 기본 제공 트랜지션이 몇 가지 있지만, 직접 만드는 일도 아주 쉽습니다. 예를 들어 `fade` 트랜지션의 소스는 다음과 같습니다.

```js
function fade(node, { delay = 0, duration = 400 }) {
	const o = +getComputedStyle(node).opacity;

	return {
		delay,
		duration,
		css: (t) => `opacity: ${t * o}`
	};
}
```

이 함수는 트랜지션이 적용되는 노드와 전달된 매개변수라는 두 인수를 받아, 다음 속성을 가질 수 있는 트랜지션 객체를 반환합니다.

- `delay` — 트랜지션이 시작되기 전까지의 시간(밀리초)
- `duration` — 트랜지션의 길이(밀리초)
- `easing` — `p => t` 형태의 이징 함수 ([트위닝](/tutorial/svelte/tweens) 장 참고)
- `css` — `u === 1 - t` 일 때 `(t, u) => css` 형태의 함수
- `tick` — 노드에 어떤 효과를 주는 `(t, u) => {...}` 형태의 함수

`t` 값은 인트로가 시작될 때와 아웃트로가 끝날 때 `0`이고, 인트로가 끝날 때와 아웃트로가 시작될 때 `1`입니다.

대부분은 `tick` 속성이 아니라 `css` 속성을 반환하는 것이 좋습니다. CSS 애니메이션은 메인 스레드 밖에서 실행되므로 가능한 한 버벅임(jank)을 막아 주기 때문입니다. Svelte는 트랜지션을 '시뮬레이션'해 CSS 애니메이션을 만든 다음 그대로 실행합니다.

예를 들어 `fade` 트랜지션은 다음과 비슷한 CSS 애니메이션을 생성합니다.

<!-- prettier-ignore-start -->
```css
0% { opacity: 0 }
10% { opacity: 0.1 }
20% { opacity: 0.2 }
/* ... */
100% { opacity: 1 }
```
<!-- prettier-ignore-end -->

하지만 훨씬 더 창의적으로 만들 수도 있습니다. 이번에는 정말 터무니없는 것을 만들어 봅시다.

```svelte
/// file: App.svelte
<script>
	import { fade } from 'svelte/transition';
	+++import { elasticOut } from 'svelte/easing';+++

	let visible = $state(true);

	function spin(node, { duration }) {
		return {
			duration,
			css: (t, u) => +++{
				const eased = elasticOut(t);

				return `
					transform: scale(${eased}) rotate(${eased * 1080}deg);
					color: hsl(
						${Math.trunc(t * 360)},
						${Math.min(100, 1000 * u)}%,
						${Math.min(50, 500 * u)}%
					);`
			}+++
		};
	}
</script>
```

기억하세요. 큰 힘에는 큰 책임이 따릅니다.
