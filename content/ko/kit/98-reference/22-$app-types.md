---
title: $app/types
sourceHash: 9f11aca2e193
status: draft
---

이 모듈에는 앱의 라우트에 대해 생성된 타입이 들어 있습니다.

<blockquote class="since note">
	<p>Available since 2.26</p>
</blockquote>

```js
// @noErrors
import type { RouteId, PageRouteId, EndpointRouteId, RouteParams, LayoutParams } from '$app/types';
```

## AssetPath {#AssetPath}

`static` 디렉터리에 들어 있는 모든 에셋의 파일 이름을 `base` 경로 기준 상대 경로로 나타낸 유니언 타입입니다.

<div class="ts-block">

```dts
type AssetPath = 'favicon.png' | 'robots.txt' | (string & {});
```

</div>

## RouteId {#RouteId}

앱의 모든 라우트 ID를 합친 유니언 타입으로, `PageRouteId`와 `EndpointRouteId`의 유니언입니다. `page.route.id`와 `event.route.id`에 쓰입니다.

<div class="ts-block">

```dts
type RouteId = '/' | '/my-route' | '/my-other-route/[param]' | '/(my-group)/my-grouped-route' | '/my-endpoint';
```

</div>

## PageRouteId {#PageRouteId}

앱의 라우트 ID 중 `+page`가 있는 것들의 유니언 타입입니다.

디렉터리에 `+page`와 `+server`가 모두 있으면 라우트 ID가 `PageRouteId`와 `EndpointRouteId`에 동시에 속할 수 있습니다. 아래 예시에서는 `/my-route`가 그렇습니다.

<div class="ts-block">

```dts
type PageRouteId = '/' | '/my-route' | '/my-other-route/[param]' | '/(my-group)/my-grouped-route';
```

</div>

## EndpointRouteId {#EndpointRouteId}

앱의 라우트 ID 중 `+server`가 있는 것들의 유니언 타입입니다.

디렉터리에 `+page`와 `+server`가 모두 있으면 라우트 ID가 `PageRouteId`와 `EndpointRouteId`에 동시에 속할 수 있습니다. 아래 예시에서는 `/my-route`가 그렇습니다.

<div class="ts-block">

```dts
type EndpointRouteId = '/my-route' | '/my-endpoint';
```

</div>

## Path {#Path}

앱에서 유효한 모든 경로를 `base` 경로 기준 상대 경로로 나타낸 유니언 타입입니다.

<div class="ts-block">

```dts
type Path = '' | 'my-route' | 'my-grouped-route' | `my-other-route/${string}` & {};
```

</div>

## ResolvedPathname {#ResolvedPathname}

`Path`와 비슷하지만 [base 경로](@sveltejs-kit-vite#paths)가 앞에 붙습니다. `page.url.pathname`에 쓰입니다.

<div class="ts-block">

```dts
type ResolvedPathname = `${'' | `/${string}`}/` | `${'' | `/${string}`}/my-route` | `${'' | `/${string}`}/my-other-route/${string}` | {};
```

</div>

## RouteParams {#RouteParams}

주어진 라우트에 연결된 매개변수를 가져오는 유틸리티 타입입니다.

```ts
// @errors: 2552
type BlogParams = RouteParams<'/blog/[slug]'>; // { slug: string }
```

<div class="ts-block">

```dts
type RouteParams<T extends RouteId> = { /* generated */ } | Record<string, never>;
```

</div>

## LayoutParams {#LayoutParams}

주어진 레이아웃에 연결된 매개변수를 가져오는 유틸리티 타입입니다. `RouteParams`와 비슷하지만 모든 자식 라우트의 선택적 매개변수도 포함합니다. 레이아웃이 들어 있는 모든 디렉터리의 라우트 ID를 받을 수 있으며, `RouteId`에 포함되지 않는 레이아웃 전용 디렉터리도 해당합니다.

<div class="ts-block">

```dts
type LayoutParams<T extends '/' | '/my-layout' | '/my-other-layout'> = { /* generated */ };
```

</div>
