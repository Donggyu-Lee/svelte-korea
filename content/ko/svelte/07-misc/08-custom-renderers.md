---
title: 커스텀 렌더러
sourceHash: 07c7dbf00c77
status: draft
---

기본적으로 Svelte 컴포넌트는 DOM에 렌더링됩니다. *커스텀 렌더러*를 사용하면 WebGL 씬, 네이티브 모바일 UI, 터미널, PDF 문서처럼 DOM이 아닌 다른 대상에 렌더링할 수 있습니다. 상태, props, 제어 흐름 등 익숙한 기능은 평소처럼 일반 Svelte 컴포넌트로 작성하면 됩니다.

렌더러는 대상 환경의 노드를 어떻게 만들고, 배치하고, 갱신할지 Svelte에 알려 주는 작은 객체입니다. 나머지는 모두 Svelte가 처리합니다.

이 기능은 현재 실험적이며, Svelte를 [설정](/docs/kit/configuration)하는 곳(보통 `svelte.config.js` 또는 `vite.config.js`)에 `experimental.customRenderer` 옵션을 추가해야 사용할 수 있습니다.

```js
/// file: vite.config.js
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
	plugins: [
		svelte({
			compilerOptions: {
				experimental: {
					+++customRenderer: true+++
				}
			}
		})
	]
});
```

실험적 플래그가 제거되기 전에 API가 바뀔 수 있습니다.

## 렌더러 선택하기 {#Choosing-a-renderer}

옵션을 `true`로 설정해도 컴포넌트는 따로 지정하지 않으면 계속 DOM에 렌더링됩니다. 컴포넌트는 [`<svelte:options>`](svelte-options)에서 렌더러를 내보내는 모듈을 가리켜 렌더러를 선택합니다.

```svelte
<!--- file: Scene.svelte --->
<svelte:options customRenderer="three-renderer" />

<script>
	let { speed } = $props();
	let rotation = $state(0);
</script>

<mesh rotation={[0, rotation, 0]} onclick={() => (rotation += speed)}>
	<boxGeometry args={[1, 1, 1]} />
</mesh>
```

> [!NOTE] `three-renderer`는 이 페이지 전체에서 예제로 쓰는 가상의 패키지입니다.

커스텀 렌더러 컴포넌트 안의 요소(여기서는 `<mesh>`와 `<boxGeometry>`)는 Svelte에게 특별한 의미가 없습니다. Svelte는 요소의 이름과 어트리뷰트를 렌더러에 넘기고, 이를 어떻게 처리할지는 렌더러가 결정합니다.

모듈 경로는 컴포넌트 안의 다른 import와 같은 방식으로 해석되므로 패키지 이름, 별칭, 컴포넌트 기준 상대 경로(`customRenderer="./renderer.js"`) 모두 사용할 수 있습니다.

### 기본 렌더러 설정하기 {#Setting-a-default-renderer}

대부분의 컴포넌트가 같은 렌더러를 쓴다면, `true` 대신 모듈 경로를 넘겨 기본 렌더러로 지정할 수 있습니다.

```js
/// file: vite.config.js
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
	plugins: [
		svelte({
			compilerOptions: {
				experimental: {
					+++customRenderer: 'three-renderer'+++
				}
			}
		})
	]
});
```

개별 컴포넌트는 여전히 다른 렌더러를 고르거나, `<svelte:options customRenderer={null} />`로 커스텀 렌더러를 쓰지 않도록 지정할 수 있습니다.

모든 컴포넌트가 기본 렌더러 모듈을 import하므로, 전역으로 설정하는 경로는 상대 경로일 수 없습니다. 상대 경로는 설정 파일이 아니라 각 컴포넌트를 기준으로 해석되기 때문입니다. 패키지 이름, `#lib/renderer.js` 같은 서브패스 import, 또는 절대 경로를 사용하세요.

### 파일별로 렌더러 선택하기 {#Choosing-a-renderer-by-file}

더 세밀하게 제어하려면 함수를 넘깁니다. 이 함수는 각 컴포넌트의 파일 이름을 받아, 해당 컴포넌트의 렌더러 모듈을 반환하거나 DOM을 쓰려면 `null`을 반환합니다.

```js
/// file: vite.config.js
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
	plugins: [
		svelte({
			compilerOptions: {
				experimental: {
+++					customRenderer: ({ filename }) => {
						return filename.includes('/src/scene/') ? 'three-renderer' : null;
					}+++
				}
			}
		})
	]
});
```

함수는 어떤 파일을 위해 렌더러를 고르는지 알고 있으므로, 해당 파일 기준의 상대 경로도 반환할 수 있습니다. 컴포넌트 안의 `<svelte:options customRenderer={...}>`는 이 함수보다 우선합니다.

## 브라우저 밖에서 실행하기 {#Running-outside-the-browser}

많은 렌더러는 터미널, PDF 생성기, 네이티브 런타임, 테스트 러너처럼 브라우저가 아닌 환경을 대상으로 합니다. 이런 환경에서 `svelte`는 보통 서버 사이드 구현으로 해석되는데, 이 구현은 컴포넌트를 실행하지 않고 HTML 문자열로 렌더링합니다.

이런 환경에서 커스텀 렌더러를 사용하려면 `svelte-custom-renderer` [resolve 조건](https://nodejs.org/api/packages.html#conditional-exports)을 추가합니다. 그러면 `svelte`가 컴포넌트를 실제로 실행하는 구현으로 해석됩니다. Node에서는 `--conditions=svelte-custom-renderer`를 붙여 코드를 실행하세요. 번들러를 사용한다면 resolve 조건 목록에 `svelte-custom-renderer`를 추가하세요. 이 조건이 없으면 Svelte가 해야 할 일을 설명하는 에러를 던집니다.

다른 Svelte 앱과 마찬가지로 컴포넌트는 컴파일되어야 합니다. 예를 들어 Vite와 `vite-plugin-svelte`로 번들링하면 됩니다.

예제로 터미널에서 실행되는 시계를 만들어 보겠습니다.

```svelte
<!--- file: Clock.svelte --->
<svelte:options customRenderer="terminal-renderer" />

<script>
	let time = $state(new Date());

	$effect(() => {
		const interval = setInterval(() => (time = new Date()), 1000);
		return () => clearInterval(interval);
	});
</script>

<box border="round" padding={1}>
	<text bold>The time is {time.toLocaleTimeString()}</text>
</box>
```

시작하려면 [`mount`](svelte#mount)에 렌더러와, 그 렌더러가 만든 대상을 함께 넘깁니다.

```js
/// file: main.js
// @filename: ambient.d.ts
declare module 'terminal-renderer' {
	interface TerminalRendererFragment {}
	interface TerminalRendererElement {}
	interface TerminalRendererText {}
	interface TerminalRendererComment {}

	type TerminalNodes = {
		fragment: TerminalRendererFragment;
		element: TerminalRendererElement;
		text: TerminalRendererText;
		comment: TerminalRendererComment;
	}

	const renderer: import('svelte/renderer').Renderer<TerminalNodes>;
	export default renderer;

	export function draw(fragment: TerminalRendererFragment): void;
}
// @filename: index.js
// ---cut---
import { mount } from 'svelte';
import renderer, { draw } from 'terminal-renderer';
import Clock from './Clock.svelte';

const screen = renderer.createFragment();

mount(Clock, {
	target: screen,
	renderer
});

// draw `screen` to the terminal, and again whenever it changes
draw(screen);
```

> [!NOTE] `three-renderer`처럼 `terminal-renderer`도 가상의 패키지입니다. 실제 터미널 렌더러라면 Svelte가 `insert`나 `setText` 같은 메서드를 호출해 화면을 바꿀 때마다 화면을 다시 그릴 것입니다.

1초마다 이펙트가 `time`을 갱신하면 Svelte가 렌더러를 통해 텍스트 노드를 갱신하고, 렌더러가 화면을 다시 그립니다. PDF 렌더러도 같은 방식으로 동작하지만, 계속 그리는 대신 `mount`가 반환된 뒤 렌더링된 내용을 한 번 PDF로 변환하면 됩니다.

`props`, 컴포넌트 export, [`unmount`](svelte#unmount)는 DOM에서와 똑같이 동작합니다.

## 브라우저에서 사용하기 {#Using-in-the-browser}

브라우저에서는 렌더러가 DOM 안에서 사용되는 것을 지원하기만 하면, 커스텀 렌더러 컴포넌트를 다른 컴포넌트처럼 일반 Svelte 앱 안에서 쓸 수 있습니다. 브라우저용으로 설계된 대부분의 렌더러는 이를 지원하지만, 렌더러의 문서를 확인하세요. 동작 방식은 [렌더러 섞어 쓰기](#Mixing-renderers)를 참고하세요.

```svelte
<!--- file: App.svelte --->
<script>
	import Scene from './Scene.svelte';
</script>

<h1>My scene</h1>

<canvas width="800" height="600">
	<Scene speed={0.1} />
</canvas>
```

위의 [터미널 예제](#Running-outside-the-browser)처럼 [`mount`](svelte#mount)에 렌더러와 그 렌더러가 만든 대상을 넘겨, 앱 전체를 커스텀 렌더러로 렌더링할 수도 있습니다.

```js
/// file: main.js
// @filename: ambient.d.ts
declare module 'three-renderer' {
	interface ThreeRendererFragment {}
	interface ThreeRendererElement {}
	interface ThreeRendererText {}
	interface ThreeRendererComment {}

	type ThreeNodes = {
		fragment: ThreeRendererFragment;
		element: ThreeRendererElement;
		text: ThreeRendererText;
		comment: ThreeRendererComment;
	}

	const renderer: import('svelte/renderer').Renderer<ThreeNodes>;
	export default renderer;

	export function draw(fragment: ThreeRendererFragment): void;
}
// @filename: index.js
// ---cut---
import { mount } from 'svelte';
import renderer from 'three-renderer';
import Scene from './Scene.svelte';

const root = renderer.createFragment();

mount(Scene, {
	target: root,
	renderer,
	props: { speed: 0.1 }
});

// `root` now contains the scene's nodes
```

## 지원하는 기능 {#What's-supported}

커스텀 렌더러 컴포넌트는 룬, props, [snippet](snippet), 컴포넌트, [컨텍스트](context), [`{#if}`](if), [`{#each}`](each), [`{#key}`](key), [`{#await}`](await) 블록, [`<svelte:boundary>`](svelte-boundary), [`<svelte:element>`](svelte-element), [attachment](@attach), [`await` 표현식](await-expressions), 컴포넌트의 `bind:`, 요소의 `bind:this`(렌더러의 요소 노드를 얻습니다) 등 Svelte 기능 대부분을 지원합니다.

`class`, `style`, `class:`, `style:`을 포함한 어트리뷰트는 렌더러에 어트리뷰트로 전달됩니다([렌더러 작성하기](#Writing-a-renderer) 참고). `onclick` 같은 이벤트 어트리뷰트는 렌더러의 `addEventListener`에 전달됩니다.

일부 기능은 DOM에서만 의미가 있으므로, 커스텀 렌더러 컴포넌트에서 사용하면 컴파일 에러가 발생합니다.

- `bind:this`를 제외한 요소의 `bind:`
- [트랜지션](transition)(`transition:`, `in:`, `out:`)과 [애니메이션](animate)(`animate:`)
- 레거시 [`on:`](legacy-on) 지시어
- [`{@html ...}`](@html)
- [`<svelte:head>`](svelte-head), [`<svelte:window>`](svelte-window), [`<svelte:document>`](svelte-document), [`<svelte:body>`](svelte-body)
- `<svelte:options css="injected" />`

### 스타일 {#Styles}

Svelte는 커스텀 렌더러 컴포넌트의 `<style>`도 스코프를 지정하여, 스타일이 적용되는 요소에 `svelte-xyz123` 같은 클래스를 추가합니다. 하지만 스타일을 페이지에 주입하지는 않습니다. CSS를 활용할 수 있는지는 렌더러에 달려 있습니다.

컴파일러 옵션에 `css: 'injected'`가 설정되어 있더라도(일부 구성에서는 개발 중에 그렇게 설정됩니다) 커스텀 렌더러 컴포넌트에서는 무시됩니다. 커스텀 렌더러 컴포넌트에 `<svelte:options css="injected" />`를 설정하면 에러가 발생합니다.

### 서버 사이드 렌더링 {#Server-side-rendering}

커스텀 렌더러 컴포넌트는 서버 사이드 렌더링 중에는 아무것도 렌더링하지 않습니다. 브라우저에서 커스텀 렌더러를 사용하면 페이지가 로드된 뒤 브라우저에서 컴포넌트가 생성됩니다. 그 주변의 DOM은 평소처럼 서버에서 렌더링되고 하이드레이트됩니다.

## 렌더러 작성하기 {#Writing-a-renderer}

렌더러 모듈의 기본 export는 `svelte/renderer`의 `createRenderer`로 만든 객체입니다. 다음은 평범한 JavaScript 객체로 렌더링하는 완전한 렌더러로, 실험을 시작하기에 좋은 출발점입니다. 실제 렌더러라면 대상 플랫폼을 호출해 네이티브 뷰나 씬 객체 등을 만들 것입니다.

```js
// @noErrors
/// file: renderer.js
import { createRenderer } from 'svelte/renderer';

export default createRenderer({
	createFragment() {
		return { type: 'fragment', children: [], parent: null };
	},
	createElement(name) {
		return {
			type: 'element',
			name,
			attributes: {},
			listeners: {},
			children: [],
			parent: null
		};
	},
	createText(data) {
		return { type: 'text', data, parent: null };
	},
	createComment(data) {
		return { type: 'comment', data, parent: null };
	},

	getNodeType(node) {
		return node.type;
	},
	getText(node) {
		return node.data;
	},
	setText(node, text) {
		node.data = text;
	},

	getAttribute(element, name) {
		return element.attributes[name] ?? null;
	},
	setAttribute(element, name, value) {
		element.attributes[name] = value;
	},
	removeAttribute(element, name) {
		delete element.attributes[name];
	},
	hasAttribute(element, name) {
		return name in element.attributes;
	},

	getFirstChild(node) {
		return node.children[0] ?? null;
	},
	getLastChild(node) {
		return node.children.at(-1) ?? null;
	},
	getNextSibling(node) {
		const siblings = node.parent?.children ?? [];
		return siblings[siblings.indexOf(node) + 1] ?? null;
	},
	getParent(node) {
		return node.parent;
	},

	insert(parent, node, anchor) {
		// inserting a fragment inserts its children, and leaves it empty
		const nodes = node.type === 'fragment' ? node.children.splice(0) : [node];

		// if necessary, remove the child from its existing parent
		for (const child of nodes) this.remove(child);

		const index = anchor ? parent.children.indexOf(anchor) : parent.children.length;
		parent.children.splice(index, 0, ...nodes);

		for (const child of nodes) child.parent = parent;
	},
	remove(node) {
		if (node.parent) {
			node.parent.children.splice(node.parent.children.indexOf(node), 1);
			node.parent = null;
		}
	},

	addEventListener(element, type, handler) {
		(element.listeners[type] ??= new Set()).add(handler);
	},
	removeEventListener(element, type, handler) {
		element.listeners[type]?.delete(handler);
	}
});
```

> [!NOTE] `createRenderer`는 인수를 그대로 반환합니다. 이 함수의 목적은 타입 안전성을 제공하는 것입니다.

이어지는 섹션에서는 각 메서드에 Svelte가 기대하는 동작을 설명합니다.

### 노드 {#Nodes}

Svelte는 프래그먼트, 요소, 텍스트 노드, 주석의 네 가지 노드를 다룹니다. 렌더러에 적합하다면 어떤 종류의 객체든 노드가 될 수 있습니다.

- `createFragment()`는 여러 노드를 담는 임시 컨테이너인 프래그먼트를 만듭니다. 프래그먼트를 어딘가에 삽입하면 그 자식들이 해당 위치로 옮겨지고 프래그먼트는 비게 됩니다. 프래그먼트는 마운트 대상으로도 쓰입니다
- `createElement(name)`은 `'mesh'`처럼 주어진 이름의 요소를 만듭니다(렌더링 대상에서 어떤 요소를 사용할 수 있게 할지는 직접 정합니다)
- `createText(data)`는 텍스트 노드를 만듭니다
- `createComment(data)`는 주석을 만듭니다. Svelte는 주석을 보이지 않는 표식으로 사용합니다. 예를 들어 `{#if}` 블록의 내용이 들어갈 위치를 기억하는 데 쓰므로, 화면에 표시할 필요는 없습니다
- `getNodeType(node)`는 `'fragment'`, `'element'`, `'text'`, `'comment'` 중 하나를 반환합니다
- `getText(node)`는 텍스트 노드의 텍스트 또는 주석의 데이터를 반환합니다
- `setText(node, text)`는 텍스트 노드의 텍스트를 바꿉니다

### 트리 {#The-tree}

- `insert(parent, node, anchor)`는 `node`를 `parent` 안의 `anchor` 앞에 삽입하고, `anchor`가 `null`이면 맨 끝에 삽입합니다. 노드가 이미 트리에 있을 수 있으며, 이 경우 노드를 옮겨야 합니다
- `remove(node)`는 노드를 부모에서 제거합니다
- `getParent(node)`, `getFirstChild(node)`, `getLastChild(node)`, `getNextSibling(node)`는 해당하는 노드를 반환하며, 없으면 `null`을 반환합니다

### 어트리뷰트 {#Attributes}

- `setAttribute(element, name, value)`는 모든 어트리뷰트에 대해 호출되며, 값은 문자열로 변환되지 않고 컴포넌트에 있는 그대로(숫자, 배열, 객체, 함수 등) 전달됩니다. DOM에서 어트리뷰트가 아니라 속성인 `value`, `checked` 같은 것도 여기에 포함됩니다. 렌더러가 이를 속성으로 다룰지, 어트리뷰트로 다룰지, 다른 방식으로 다룰지는 직접 정합니다
- `removeAttribute(element, name)`는 값이 `null` 또는 `undefined`일 때 `setAttribute` 대신 호출됩니다
- `getAttribute(element, name)`는 현재 값을 반환하며, 어트리뷰트가 설정되어 있지 않으면 `null`을 반환합니다
- `hasAttribute(element, name)`는 어트리뷰트가 설정되어 있는지 반환합니다. Svelte는 `getAttribute`가 `null`을 반환하는지 확인하는 대신 이 메서드를 사용하므로, 렌더러에서는 어트리뷰트가 설정되어 있으면서 값이 `null`일 수도 있습니다

`class`와 `style`은 항상 문자열로 전달됩니다. Svelte는 `class` 어트리뷰트를 `class:` 지시어 및 스코프 클래스와 합치고, `style` 어트리뷰트를 `style:` 지시어와 합친 뒤 결과를 한 번에 설정합니다.

### 이벤트 {#Events}

- `addEventListener(element, type, handler, options)`는 `onclick` 같은 이벤트 어트리뷰트에 대해 호출되며, `options`는 리스너가 캡처링(`onclickcapture`)인지 패시브인지를 나타냅니다. 이벤트가 발생할 때마다 `handler`를 호출하세요. 렌더러에 적합한 인수를 넘길 수 있으며, 이 인수는 컴포넌트의 이벤트 핸들러에 그대로 전달됩니다
- `removeEventListener(element, type, handler, options)`는 리스너를 제거합니다. DOM과 마찬가지로, 요소가 제거될 때 Svelte는 이 메서드를 호출하지 않습니다. 요소와 그 리스너가 함께 폐기될 것으로 간주합니다

### 크로싱 {#Crossings}

`embed`와 `host`는 선택 사항이며, 렌더러를 DOM이나 다른 렌더러와 함께 사용할 때만 필요합니다. 이에 대해서는 [아래](#Mixing-renderers)에서 설명합니다.

## TypeScript {#TypeScript}

TypeScript로 렌더러를 작성한다면, 각 메서드의 매개변수에 타입이 지정되도록 노드 타입을 `createRenderer`에 넘기세요.

```ts
// @noErrors
import { createRenderer } from 'svelte/renderer';

export default createRenderer<{
	fragment: SceneFragment;
	element: SceneObject;
	text: SceneText;
	comment: SceneMarker;
}>({
	// ...
});
```

타입을 넘기지 않으면 `createFragment`, `createElement`, `createText`, `createComment`의 반환 타입에서 노드 타입을 추론합니다. 단, 이 메서드들이 객체의 맨 앞에 있어야 합니다. 명시적으로 넘기면 에러 메시지가 더 명확해지고, 순서에 관계없이 동작합니다.

렌더러를 감싸는 함수처럼 렌더러를 다루는 코드를 위해 `Renderer` 타입도 `svelte/renderer`에서 export됩니다. 이 타입은 같은 노드 타입 레코드를 받습니다: `Renderer<{ fragment: ...; element: ...; text: ...; comment: ... }>`.

## 렌더러 섞어 쓰기 {#Mixing-renderers}

서로 다른 렌더러를 사용하는 컴포넌트를 중첩할 수 있습니다. 단, 관련된 렌더러들이 이를 염두에 두고 만들어져 있어야 합니다. 페이지에 3D 씬을 넣고, 그 씬 안에 3D 객체 위에 배치되는 HTML 레이블 같은 DOM 콘텐츠를 넣을 수 있습니다. 컨텍스트, props, snippet, [에러 경계](svelte-boundary), 반응성은 모두 경계를 넘어 동작합니다.

렌더러 라이브러리를 사용한다면 그 문서에서 컴포넌트를 어디에 쓸 수 있는지 알려 줄 것입니다. 이 섹션의 나머지는 렌더러 작성자를 위한 내용입니다.

한 렌더러의 콘텐츠가 다른 렌더러의 콘텐츠 안에 나타나는 지점을 *크로싱(crossing)*이라고 합니다. 바깥쪽 렌더러는 *호스트*, 안쪽 렌더러는 *게스트*입니다. 각 크로싱에서 Svelte에는 두 가지가 필요합니다.

- 게스트가 소유하며 게스트의 콘텐츠가 렌더링되는 `container`
- 선택적으로, 호스트가 소유하며 호스트의 트리에서 게스트의 콘텐츠를 나타내는 `node`. 없으면 Svelte가 빈 텍스트 노드를 삽입합니다

렌더러는 선택적 메서드인 `embed`와 `host`로 이 둘을 제공합니다.

- `embed`는 게스트에서 호출됩니다. "나는 내 콘텐츠를 다른 렌더러의 트리 안에 넣는 방법을 알고 있다"는 뜻입니다
- `host`는 호스트에서 호출됩니다. "나는 내 트리 안에 다른 렌더러의 콘텐츠가 들어갈 자리를 만드는 방법을 알고 있다"는 뜻입니다

Svelte는 먼저 게스트의 `embed`를 시도하고, 그다음 호스트의 `host`를 시도합니다. 둘 다 없으면 에러를 던집니다. DOM에는 이 메서드가 둘 다 없으므로, 섞어 쓰는 앱에서는 항상 커스텀 렌더러가 이를 제공합니다.

| 상황                                   | 호출되는 메서드                         | 예시                                     |
| -------------------------------------- | --------------------------------------- | ---------------------------------------- |
| DOM 안의 커스텀 렌더러 콘텐츠          | 커스텀 렌더러의 `embed`                 | 일반 페이지 안의 WebGL 씬                |
| 커스텀 렌더러 안의 DOM 콘텐츠          | 커스텀 렌더러의 `host`                  | 3D 씬 위에 떠 있는 HTML 레이블           |
| 렌더러 B 안의 렌더러 A의 콘텐츠        | A의 `embed`, A에 없으면 B의 `host`      | 네이티브 앱 안의 차트 렌더러             |

정리하면, 렌더러가 DOM 앱 안에서 사용될 것이라면(대부분의 렌더러가 그렇습니다) `embed`를 구현하세요. DOM 콘텐츠(또는 다른 렌더러의 콘텐츠)가 렌더러의 트리 안에 나타날 수 있어야 한다면 `host`를 구현하세요.

### `embed` {#embed}

`embed`는 `host` 렌더러(DOM이면 `null`)와, 콘텐츠가 렌더링될 위치의 `parent`와 `anchor`를 받습니다. 다음은 캔버스 렌더러가 이를 사용해 사용자가 작성한 `<canvas>` 요소에 렌더링하거나, 그렇지 않으면 자체 캔버스를 만드는 예시입니다.

```js
// @noErrors
export default createRenderer({
	// ...

	embed({ host, parent }) {
		if (host !== null) {
			throw new Error('The canvas renderer can only be used inside the DOM');
		}

		const canvas = parent instanceof HTMLCanvasElement ? parent : document.createElement('canvas');
		const scene = create_scene(canvas);

		return {
			// only insert a canvas if we created one
			node: canvas === parent ? undefined : canvas,
			// the scene's root node, which the content is rendered into
			container: scene.root,
			// called once the content has been removed
			destroy: () => scene.dispose()
		};
	}
});
```

이 예시처럼 에러를 던지는 것이 렌더러가 지원하지 않는 위치를 거부하는 가장 좋은 방법입니다. "`<canvas>` 안에서만 사용 가능"과 같은 요구 사항도 이렇게 표현할 수 있습니다.

### `host` {#host}

`host`는 `embed`의 거울상입니다. `guest` 렌더러(DOM이면 `null`)를 받아, 렌더러의 트리에 넣을 `node`와 게스트가 소유하는 `container`를 반환합니다.

```js
// @noErrors
export default createRenderer({
	// ...

	host({ guest }) {
		if (guest !== null) {
			throw new Error('Only DOM content can be rendered inside a scene');
		}

		// a scene object that displays a DOM element as an overlay
		const overlay = create_overlay();

		return {
			node: overlay,
			container: overlay.element,
			destroy: () => overlay.dispose()
		};
	}
});
```

### 크로싱 규칙 {#Rules-for-crossings}

- `embed`와 `host`는 컴포넌트(또는 snippet)가 생성될 때 크로싱마다 한 번씩 동기적으로 호출됩니다. 컴포넌트의 각 인스턴스마다 별도로 호출됩니다.
- `parent`는 아직 어디에도 연결되어 있지 않을 수 있습니다. 컴포넌트가 부모 마크업의 최상위에 있으면 `parent`는 아직 삽입되지 않은 프래그먼트입니다. 따라서 이 메서드들 안에서는 레이아웃을 측정하거나 페이지가 연결되어 있다고 가정하지 마세요. 컴포넌트가 위의 `<canvas>`처럼 요소 바로 안에 있다면 `parent`는 그 요소입니다.
- Svelte는 호스트의 트리에서 `node`를 삽입하고 제거하며, `container`에서 콘텐츠를 삽입하고 제거합니다. `destroy`는 이 모든 작업이 끝난 뒤 호출되므로 자체 리소스를 해제하는 데에만 사용하고, `node`나 콘텐츠를 직접 제거하지 마세요.
- 여러 크로싱이 하나의 컨테이너를 공유할 수 있습니다. 예를 들어 여러 씬을 같은 캔버스에 그리는 경우입니다. Svelte는 이들의 콘텐츠를 호스트 트리에서 노드가 놓인 순서와 같게 유지하며, 키가 있는 `{#each}` 블록으로 순서가 바뀔 때도 마찬가지입니다.
- `onclick` 같은 DOM 이벤트 핸들러는 컨테이너가 페이지의 일부가 아니더라도 DOM 컨테이너 안에서 동작합니다. 이벤트는 한 렌더러에서 다른 렌더러로 전파되지 않습니다.
- snippet은 `experimental.customRenderer`로 컴파일된 컴포넌트가 만든 것이라면 렌더러 사이에 전달할 수 있습니다. [`createRawSnippet`](svelte#createRawSnippet)으로 만든 snippet은 커스텀 렌더러로 렌더링할 수 없습니다.
