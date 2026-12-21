---
sourceHash: 9c38b32bd420
status: draft
---

데이터는 보통 부모에서 자식으로 아래 방향으로 흐릅니다. `bind:` 지시어를 사용하면 데이터가 반대로, 즉 자식에서 부모로 흐르게 할 수 있습니다.

일반적인 문법은 `bind:property={expression}`이며, 여기서 `expression`은 [*lvalue*](https://press.rebus.community/programmingfundamentals/chapter/lvalue-and-rvalue/)(즉, 변수 또는 객체 속성)여야 합니다. 표현식이 속성과 이름이 같은 식별자라면 표현식을 생략할 수 있습니다. 다시 말해 다음 두 코드는 동일합니다.

<!-- prettier-ignore -->
```svelte
<input bind:value={value} />
<input bind:value />
```


Svelte는 바인딩된 값을 업데이트하는 이벤트 리스너를 만듭니다. 요소에 같은 이벤트에 대한 리스너가 이미 있다면, 그 리스너가 바인딩된 값이 업데이트되기 전에 먼저 실행됩니다.

대부분의 바인딩은 *양방향*입니다. 값이 바뀌면 요소에 반영되고, 요소가 바뀌면 값에도 반영된다는 뜻입니다. 일부 바인딩은 *읽기 전용*입니다. 이 바인딩은 값을 바꿔도 요소에 아무런 영향을 주지 않습니다.

## 함수 바인딩 {#Function-bindings}

`bind:property={get, set}` 형태도 사용할 수 있습니다. 여기서 `get`과 `set`은 함수이며, 유효성 검사와 값 변환을 수행할 수 있습니다.

```svelte
<input bind:value={
	() => value,
	(v) => value = v.toLowerCase()}
/>
```

[크기 바인딩](#Dimensions)처럼 읽기 전용 바인딩에서는 `get` 값이 `null`이어야 합니다.

```svelte
<div
	bind:clientWidth={null, redraw}
	bind:clientHeight={null, redraw}
>...</div>
```

> [!NOTE]
> 함수 바인딩은 Svelte 5.9.0 이상에서 사용할 수 있습니다.

## `<input bind:value>` {#input-bind:value}

`<input>` 요소의 `bind:value` 지시어는 입력의 `value` 속성을 바인딩합니다.

<!-- prettier-ignore -->
```svelte
<script>
	let message = $state('hello');
</script>

<input bind:value={message} />
<p>{message}</p>
```

숫자 입력(`type="number"` 또는 `type="range"`)에서는 값이 숫자로 변환됩니다.

<!-- codeblock:start {"title":"Numeric bindings"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let a = $state(1);
	let b = $state(2);
</script>

<label>
	<input type="number" bind:value={a} min="0" max="10" />
	<input type="range" bind:value={a} min="0" max="10" />
</label>

<label>
	<input type="number" bind:value={b} min="0" max="10" />
	<input type="range" bind:value={b} min="0" max="10" />
</label>

<p>{a} + {b} = {a + b}</p>
```
<!-- codeblock:end -->

입력이 비어 있거나(`type="number"`의 경우) 유효하지 않으면 값은 `undefined`입니다.

5.6.0부터는 `<input>`에 `defaultValue`가 있고 폼의 일부라면, 폼을 초기화할 때 빈 문자열 대신 그 값으로 되돌아갑니다. 단, 최초 렌더링에서는 바인딩 값이 `null`이나 `undefined`가 아닌 한 바인딩 값이 우선합니다.

```svelte
<script>
	let value = $state('');
</script>

<form>
	<input bind:value defaultValue="not the empty string">
	<input type="reset" value="Reset">
</form>
```

> [!NOTE]
> 초기화 버튼은 꼭 필요한 곳에만 사용하고, 사용자가 폼을 제출하려다 실수로 누르지 않도록 주의하세요.

## `<input bind:checked>` {#input-bind:checked}

체크박스 입력은 `bind:checked`로 바인딩할 수 있습니다.

```svelte
<label>
	<input type="checkbox" bind:checked={accepted} />
	Accept terms and conditions
</label>
```

5.6.0부터는 `<input>`에 `defaultChecked` 어트리뷰트가 있고 폼의 일부라면, 폼을 초기화할 때 `false` 대신 그 값으로 되돌아갑니다. 단, 최초 렌더링에서는 바인딩 값이 `null`이나 `undefined`가 아닌 한 바인딩 값이 우선합니다.

```svelte
<script>
	let checked = $state(true);
</script>

<form>
	<input type="checkbox" bind:checked defaultChecked={true}>
	<input type="reset" value="Reset">
</form>
```

> [!NOTE] 라디오 입력에는 `bind:checked` 대신 `bind:group`을 사용하세요.

## `<input bind:indeterminate>` {#input-bind:indeterminate}

체크박스는 체크 여부와는 별개로 [불확정(indeterminate)](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/indeterminate) 상태가 될 수 있습니다.

```svelte
<script>
	let checked = $state(false);
	let indeterminate = $state(true);
</script>

<form>
	<input type="checkbox" bind:checked bind:indeterminate>

	{#if indeterminate}
		waiting...
	{:else if checked}
		checked
	{:else}
		unchecked
	{/if}
</form>
```

## `<input bind:group>` {#input-bind:group}

함께 동작하는 입력들은 `bind:group`을 사용할 수 있습니다.

<!-- codeblock:start {"title":"bind:group"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let tortilla = $state('Plain');

	/** @type {string[]} */
	let fillings = $state([]);
</script>

<h1>Customize your burrito</h1>

<!-- grouped radio inputs are mutually exclusive -->
<label><input type="radio" bind:group={tortilla} value="Plain" /> Plain</label>
<label><input type="radio" bind:group={tortilla} value="Whole wheat" /> Whole wheat</label>
<label><input type="radio" bind:group={tortilla} value="Spinach" /> Spinach</label>

<!-- grouped checkbox inputs populate an array -->
<label><input type="checkbox" bind:group={fillings} value="Rice" /> Rice</label>
<label><input type="checkbox" bind:group={fillings} value="Beans" /> Beans</label>
<label><input type="checkbox" bind:group={fillings} value="Cheese" /> Cheese</label>
<label><input type="checkbox" bind:group={fillings} value="Guac (extra)" /> Guac (extra)</label>

<p>Tortilla: {tortilla}</p>
<p>Fillings: {fillings.join(', ') || 'None'}</p>

<style>
	label {
		display: block;
	}
</style>
```
<!-- codeblock:end -->

> [!NOTE] 체크박스 그룹의 배열은 하나의 컴포넌트 인스턴스 안에서 체크된 체크박스로 만들어집니다. 각 체크박스가 별도의 컴포넌트에 있다면, 하나를 체크할 때 배열에 추가되지 않고 배열이 교체됩니다. 라디오 그룹은 [`$bindable`]($bindable) props를 통해 값을 바인딩하는 한 컴포넌트 사이에서도 동작합니다.

## `<input bind:files>` {#input-bind:files}

`type="file"`인 `<input>` 요소에서는 `bind:files`를 사용해 [선택한 파일의 `FileList`](https://developer.mozilla.org/en-US/docs/Web/API/FileList)를 가져올 수 있습니다. 파일을 프로그래밍 방식으로 업데이트하려면 항상 `FileList` 객체를 사용해야 합니다. 현재 `FileList` 객체는 직접 생성할 수 없으므로, 새 [`DataTransfer`](https://developer.mozilla.org/en-US/docs/Web/API/DataTransfer) 객체를 만들고 거기서 `files`를 가져와야 합니다.

```svelte
<script>
	let files = $state();

	function clear() {
		files = new DataTransfer().files; // null or undefined does not work
	}
</script>

<label for="avatar">Upload a picture:</label>
<input accept="image/png, image/jpeg" bind:files id="avatar" name="avatar" type="file" />
<button onclick={clear}>clear</button>
```

`FileList` 객체는 수정할 수도 없으므로, 예를 들어 목록에서 파일 하나만 삭제하려면 새 `DataTransfer` 객체를 만들고 유지할 파일을 추가해야 합니다.

> [!NOTE] 서버 사이드 JS 런타임에서는 `DataTransfer`를 사용할 수 없을 수 있습니다. 컴포넌트를 서버 사이드 렌더링하는 경우 오류가 발생하지 않도록, `files`에 바인딩된 상태는 초기화하지 않은 채로 두세요.

## `<select bind:value>` {#select-bind:value}

`<select>`의 value 바인딩은 선택된 `<option>`의 `value` 속성에 대응하며, 이 값은 (DOM에서 일반적인 것처럼 문자열만이 아니라) 어떤 값이든 될 수 있습니다.

```svelte
<select bind:value={selected}>
	<option value={a}>a</option>
	<option value={b}>b</option>
	<option value={c}>c</option>
</select>
```

`<select multiple>` 요소는 체크박스 그룹과 비슷하게 동작합니다. 바인딩된 변수는 선택된 각 `<option>`의 `value` 속성에 대응하는 항목을 담은 배열입니다.

```svelte
<select multiple bind:value={fillings}>
	<option value="Rice">Rice</option>
	<option value="Beans">Beans</option>
	<option value="Cheese">Cheese</option>
	<option value="Guac (extra)">Guac (extra)</option>
</select>
```

`<option>`의 값이 텍스트 내용과 같다면 어트리뷰트를 생략할 수 있습니다.

```svelte
<select multiple bind:value={fillings}>
	<option>Rice</option>
	<option>Beans</option>
	<option>Cheese</option>
	<option>Guac (extra)</option>
</select>
```

처음에 선택되어 있어야 하는 `<option>`(`<select multiple>`이라면 여러 option)에 `selected` 어트리뷰트를 추가하면 `<select>`에 기본값을 지정할 수 있습니다. `<select>`가 폼의 일부라면 폼을 초기화할 때 그 선택 상태로 되돌아갑니다. 단, 최초 렌더링에서는 바인딩 값이 `undefined`가 아니라면 바인딩 값이 우선합니다.

```svelte
<select bind:value={selected}>
	<option value={a}>a</option>
	<option value={b} selected>b</option>
	<option value={c}>c</option>
</select>
```

5.57.0부터는 `<select>`에 `defaultValue`가 있고 폼의 일부라면, 폼을 초기화할 때 빈 문자열 대신 그 값으로 되돌아갑니다. 단, 최초 렌더링에서는 바인딩 값이 `null`이나 `undefined`가 아닌 한 바인딩 값이 우선합니다.

```svelte
<form>
	<select bind:value defaultValue="b">
		<option>a</option>
		<option>b</option>
		<option>c</option>
	</select>
	<input type="reset" value="Reset">
</form>
```

## `<audio>` {#audio}

`<audio>` 요소에는 고유한 바인딩이 있습니다. 양방향 바인딩 다섯 개...

- [`currentTime`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/currentTime)
- [`playbackRate`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/playbackRate)
- [`paused`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/paused)
- [`volume`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/volume)
- [`muted`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/muted)

...그리고 읽기 전용 바인딩 여섯 개입니다.

- [`duration`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/duration)
- [`buffered`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/buffered)
- [`seekable`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seekable)
- [`seeking`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seeking_event)
- [`ended`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/ended)
- [`readyState`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/readyState)
- [`played`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/played)

```svelte
<audio src={clip} bind:duration bind:currentTime bind:paused></audio>
```

## `<video>` {#video}

`<video>` 요소에는 [`<audio>`](#audio) 요소와 같은 바인딩이 모두 있으며, 읽기 전용인 [`videoWidth`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/videoWidth)와 [`videoHeight`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/videoHeight) 바인딩이 추가로 있습니다.

## `<img>` {#img}

`<img>` 요소에는 읽기 전용 바인딩이 두 개 있습니다.

- [`naturalWidth`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/naturalWidth)
- [`naturalHeight`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/naturalHeight)

## `<details bind:open>` {#details-bind:open}

`<details>` 요소는 `open` 속성 바인딩을 지원합니다.

```svelte
<details bind:open={isOpen}>
	<summary>How do you comfort a JavaScript bug?</summary>
	<p>You console it.</p>
</details>
```

## `window`와 `document` {#window-and-document}

`window`와 `document`의 속성에 바인딩하려면 [`<svelte:window>`](svelte-window)와 [`<svelte:document>`](svelte-document)를 참고하세요.

## contenteditable 바인딩 {#Contenteditable-bindings}

`contenteditable` 어트리뷰트가 있는 요소는 다음 바인딩을 지원합니다.

- [`innerHTML`](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML)
- [`innerText`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/innerText)
- [`textContent`](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent)

> [!NOTE] [`innerText`와 `textContent` 사이에는 미묘한 차이](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent#differences_from_innertext)가 있습니다.

<!-- for some reason puts the comment and html on same line -->
<!-- prettier-ignore -->
```svelte
<div contenteditable="true" bind:innerHTML={html}></div>
```

## 크기 {#Dimensions}

보이는 모든 요소에는 [`ResizeObserver`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver)로 업데이트되는 다음 읽기 전용 바인딩이 있습니다.

- [`clientWidth`](https://developer.mozilla.org/en-US/docs/Web/API/Element/clientWidth)
- [`clientHeight`](https://developer.mozilla.org/en-US/docs/Web/API/Element/clientHeight)
- [`offsetWidth`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/offsetWidth)
- [`offsetHeight`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/offsetHeight)

<!-- codeblock:start {"title":"ResizeObserver bindings"} -->
```svelte
<!--- file: App.svelte --->
<div bind:offsetWidth={width} bind:offsetHeight={height}>
	<Chart {width} {height} />
</div>
```
<!-- codeblock:end -->

[`ResizeObserverEntry`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry)의 속성에도 바인딩할 수 있습니다.

- [`contentRect`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/contentRect) — 콘텐츠 박스를 설명하는 `DOMRectReadOnly`로, `width`와 `height`가 CSS 픽셀 단위입니다
- [`contentBoxSize`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/contentBoxSize) — CSS 픽셀 단위의 콘텐츠 박스 크기
- [`borderBoxSize`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/borderBoxSize) — 패딩과 테두리를 포함한 CSS 픽셀 단위의 보더 박스 크기
- [`devicePixelContentBoxSize`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/devicePixelContentBoxSize) — CSS 픽셀이 아닌 기기 픽셀 단위의 콘텐츠 박스 크기

마지막 세 가지는 [`ResizeObserverSize`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverSize) 객체의 배열입니다(요소가 여러 열에 걸쳐 나뉠 수 있으므로 배열입니다). 각 객체에는 `inlineSize`와 `blockSize` 속성이 있으며, 요소의 쓰기 방향을 따릅니다. 가로 쓰기에서는 각각 너비와 높이에, 세로 쓰기에서는 각각 높이와 너비에 대응합니다. SVG 요소의 경우 현재 좌표계에서의 바운딩 박스를 나타내며, 콘텐츠 박스 크기와 보더 박스 크기가 같습니다.

이 바인딩은 읽기 전용이며 첫 번째 알림이 오기 전까지는 `undefined`이므로, 값을 읽을 때는 옵셔널 체이닝을 사용해야 합니다.

<!-- codeblock:start {"title":"ResizeObserver bindings"} -->
```svelte
<!--- file: App.svelte --->
<script>
	/** @type {ResizeObserverSize[] | undefined} */
	let size = $state();
</script>

<div bind:contentBoxSize={size}>Resize the window to update this element's size.</div>
<p>inline: {size?.[0].inlineSize}px; block: {size?.[0].blockSize}px</p>
```
<!-- codeblock:end -->

> [!NOTE] `display: inline` 요소는 너비나 높이가 없고(`<img>`, `<canvas>`처럼 '고유한(intrinsic)' 크기가 있는 요소는 예외입니다) `ResizeObserver`로 관찰할 수 없습니다. 이런 요소의 `display` 스타일을 `inline-block` 같은 다른 값으로 바꿔야 합니다. CSS 변환(transformation)은 `ResizeObserver` 콜백을 트리거하지 않는다는 점에도 유의하세요.

## bind:this {#bind:this}

```svelte
<!--- copy: false --->
bind:this={dom_node}
```

DOM 노드에 대한 참조를 얻으려면 `bind:this`를 사용합니다. 값은 컴포넌트가 마운트되기 전까지 `undefined`입니다. 다시 말해 이펙트나 이벤트 핸들러 안에서 읽어야 하며, 컴포넌트 초기화 중에는 읽을 수 없습니다.

```svelte
<script>
	/** @type {HTMLCanvasElement} */
	let canvas;

	$effect(() => {
		const ctx = canvas.getContext('2d');
		drawStuff(ctx);
	});
</script>

<canvas bind:this={canvas}></canvas>
```

[`$derived`]($derived) 표현식이 요소가 마운트되기 전에 참조를 읽는다면, 그 참조를 [`$state`]($state)로 선언하세요. 아래 예시에서 `context`는 처음에 `undefined`입니다. Svelte가 요소를 `canvas`에 할당하면 `context`가 업데이트되고 버튼이 활성화됩니다.

<!-- codeblock:start {"title":"Using bind:this with $derived"} -->
```svelte
<!--- file: App.svelte --->
<script>
	/** @type {HTMLCanvasElement | undefined} */
	let canvas = $state();
	const context = $derived(canvas?.getContext('2d'));
</script>

<canvas bind:this={canvas}></canvas>
<button disabled={!context} onclick={() => context?.fillRect(0, 0, 50, 50)}>Draw</button>
```
<!-- codeblock:end -->

컴포넌트도 `bind:this`를 지원하므로, 컴포넌트 인스턴스를 프로그래밍 방식으로 다룰 수 있습니다.

```svelte
<!--- file: App.svelte --->
<ShoppingCart bind:this={cart} />

<button onclick={() => cart.empty()}> Empty shopping cart </button>
```

```svelte
<!--- file: ShoppingCart.svelte --->
<script>
	// All instance exports are available on the instance object
	export function empty() {
		// ...
	}
</script>
```

> [!NOTE] [함수 바인딩](#Function-bindings)을 사용하는 경우, 컴포넌트나 요소가 제거될 때 올바른 값이 null로 지워지도록 getter가 필요합니다.

## 컴포넌트의 bind:*property* {#bind:property-for-components}

```svelte
bind:property={variable}
```

요소에 쓰는 것과 같은 문법으로 컴포넌트 props에 바인딩할 수 있습니다.

```svelte
<Keypad bind:value={pin} />
```

Svelte의 props는 바인딩 없이도 반응형이지만, 기본적으로 그 반응성은 컴포넌트 안쪽으로 내려가는 방향으로만 흐릅니다. `bind:property`를 사용하면 컴포넌트 내부에서 일어난 속성 변경이 컴포넌트 밖으로 다시 올라갈 수 있습니다.

속성을 바인딩 가능하게 표시하려면 [`$bindable`]($bindable) 룬을 사용합니다.

```svelte
<script>
	let { readonlyProperty, bindableProperty = $bindable() } = $props();
</script>
```

속성을 바인딩 가능하게 선언한다는 것은 `bind:`로 사용할 *수 있다*는 뜻이지, 반드시 `bind:`로 사용해야 한다는 뜻은 아닙니다.

바인딩 가능한 속성에는 폴백 값을 지정할 수 있습니다.

```svelte
<script>
	let { bindableProperty = $bindable('fallback value') } = $props();
</script>
```

이 폴백 값은 속성이 바인딩되지 *않았을* 때*만* 적용됩니다. 속성이 바인딩되어 있고 폴백 값도 있다면, 부모는 `undefined`가 아닌 값을 제공해야 하며 그렇지 않으면 런타임 에러가 발생합니다. 이는 어떤 값이 적용되어야 하는지 불분명해 추론하기 어려운 상황을 막기 위한 것입니다.
