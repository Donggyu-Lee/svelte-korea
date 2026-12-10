---
title: "<svelte:options>"
sourceHash: 7d1eaf11468d
status: draft
---

```svelte
<svelte:options option={value} />
```

`<svelte:options>` 요소는 컴포넌트별 컴파일러 옵션을 지정하는 자리입니다. 옵션에 대한 자세한 내용은 [컴파일러 섹션](svelte-compiler#compile)에서 확인할 수 있습니다. 사용할 수 있는 옵션은 다음과 같습니다.

- `runes={true}` — 컴포넌트를 강제로 *룬 모드*로 전환합니다([레거시 API](legacy-overview) 섹션 참고)
- `runes={false}` — 컴포넌트를 강제로 *레거시 모드*로 전환합니다
- `namespace="..."` — 이 컴포넌트가 사용될 네임스페이스입니다. "html"(기본값), "svg", "mathml" 중 하나를 지정할 수 있습니다
- `customElement={...}` — 이 컴포넌트를 커스텀 엘리먼트로 컴파일할 때 사용할 [옵션](custom-elements#Component-options)입니다. 문자열을 전달하면 `tag` 옵션으로 사용합니다
- `css="injected"` — 컴포넌트가 스타일을 인라인으로 주입합니다. 서버 사이드 렌더링 중에는 `head` 안의 `<style>` 태그로 주입되고, 클라이언트 사이드 렌더링 중에는 JavaScript를 통해 로드됩니다
- `customRenderer="..."` — 이 컴포넌트가 렌더링에 사용하는 [커스텀 렌더러](custom-renderers)를 제공하는 모듈입니다. 기본 렌더러 대신 DOM으로 렌더링하려면 `customRenderer={null}`을 사용하세요. `experimental.customRenderer` 컴파일러 옵션이 필요합니다

> [!LEGACY] 더 이상 사용되지 않는 옵션
> Svelte 4에는 다음 옵션도 있었습니다. Svelte 5에서는 사용이 권장되지 않으며, 룬 모드에서는 동작하지 않습니다.
>
> - `immutable={true}` — 변경 가능한 데이터를 전혀 사용하지 않으므로, 컴파일러가 단순한 참조 동등성 검사만으로 값이 바뀌었는지 판단할 수 있습니다
> - `immutable={false}` — 기본값입니다. Svelte가 변경 가능한 객체의 변경 여부를 더 보수적으로 판단합니다
> - `accessors={true}` — 컴포넌트의 props에 getter와 setter를 추가합니다
> - `accessors={false}` — 기본값입니다

```svelte
<svelte:options customElement="my-custom-element" />
```
