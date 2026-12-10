---
title: Hydratable 데이터
sourceHash: 4524c7940aa2
status: draft
---

Svelte에서 서버에 비동기 콘텐츠 데이터를 렌더링하려면 간단히 `await`하면 됩니다. 아주 편리합니다! 하지만 함정이 하나 있습니다. 클라이언트에서 해당 콘텐츠를 하이드레이트할 때 Svelte가 비동기 작업을 다시 수행해야 하므로, 그 작업이 끝날 때까지 하이드레이션이 멈춥니다.

```svelte
<script>
  import { getUser } from 'my-database-library';

  // This will get the user on the server, render the user's name into the h1,
  // and then, during hydration on the client, it will get the user _again_,
  // blocking hydration until it's done.
  const user = await getUser();
</script>

<h1>{user.name}</h1>
```

이는 비효율적입니다. 서버에서 이미 어렵게 데이터를 가져왔다면, 클라이언트에서 하이드레이션하는 동안 같은 데이터를 다시 가져오고 싶지 않을 것입니다. `hydratable`은 이 문제를 해결하기 위해 만든 저수준 API입니다. 직접 쓸 일은 많지 않을 것입니다. 사용 중인 데이터 페칭 라이브러리가 내부에서 대신 사용하기 때문입니다. 예를 들어 [SvelteKit의 remote function](/docs/kit/remote-functions)도 이 API를 기반으로 동작합니다.

위 예시를 고치면 다음과 같습니다.

```svelte
<script>
  import { hydratable } from 'svelte';
  import { getUser } from 'my-database-library';

  // During server rendering, this will serialize and stash the result of `getUser`, associating
  // it with the provided key and baking it into the `head` content. During hydration, it will
  // look for the serialized version, returning it instead of running `getUser`. After hydration
  // is done, if it's called again, it'll simply invoke `getUser`.
  const user = await hydratable('user', () => getUser());
</script>

<h1>{user.name}</h1>
```

이 API는 서버 렌더링과 하이드레이션 사이에서 값이 바뀌지 않아야 하는 무작위 값이나 시간 기반 값을 다룰 때도 쓸 수 있습니다. 예를 들어 하이드레이션 중에 바뀌지 않는 난수를 얻으려면 다음과 같이 합니다.

```ts
import { hydratable } from 'svelte';
const rand = hydratable('random', () => Math.random());
```

라이브러리 작성자라면 다른 라이브러리와 키가 충돌하지 않도록 `hydratable` 값의 키 앞에 라이브러리 이름을 접두사로 붙이세요.

## 직렬화 {#Serialization}

`hydratable` 함수가 반환하는 모든 데이터는 직렬화할 수 있어야 합니다. 그렇다고 JSON으로 제한되지는 않습니다. Svelte는 [`devalue`](https://npmjs.com/package/devalue)를 사용하며, `Map`, `Set`, `URL`, `BigInt` 등 다양한 값을 직렬화할 수 있습니다. 전체 목록은 해당 문서 페이지에서 확인하세요. 여기에 더해 Svelte의 마법 덕분에 프라미스도 걱정 없이 사용할 수 있습니다.

```svelte
<script>
  import { hydratable } from 'svelte';
  const promises = hydratable('random', () => {
    return {
      one: Promise.resolve(1),
      two: Promise.resolve(2)
    }
  });
</script>

{await promises.one}
{await promises.two}
```

## CSP {#CSP}

`hydratable`은 `render`가 반환하는 `head`에 인라인 `<script>` 블록을 추가합니다. [콘텐츠 보안 정책](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)(CSP)을 사용한다면 이 스크립트가 실행되지 않을 수 있습니다. 이때는 `render`에 `nonce`를 전달하면 됩니다.

```js
/// file: server.js
import { render } from 'svelte/server';
import App from './App.svelte';
// ---cut---
const nonce = crypto.randomUUID();

const { head, body } = await render(App, {
	csp: { nonce }
});
```

이렇게 하면 스크립트 블록에 `nonce`가 추가됩니다. 이후 이 문서를 담는 응답의 CSP 헤더에 같은 nonce를 추가한다는 전제입니다.

```js
/// file: server.js
let response = new Response();
let nonce = 'xyz123';
// ---cut---
response.headers.set(
  'Content-Security-Policy',
  `script-src 'nonce-${nonce}'`
 );
```

`nonce`는 영국 속어로서의 뜻은 제쳐 두고 본래 '한 번만 사용하는 숫자(number used once)'를 뜻하므로, 개별 응답을 동적으로 서버 렌더링할 때만 사용해야 합니다. 이 점이 매우 중요합니다.

정적 HTML을 미리 생성한다면 대신 해시를 사용해야 합니다.

```js
/// file: server.js
import { render } from 'svelte/server';
import App from './App.svelte';
// ---cut---
const { head, body, hashes } = await render(App, {
	csp: { hash: true }
});
```

`hashes.script`는 `["sha256-abcd123"]` 같은 문자열 배열입니다. `nonce`와 마찬가지로 이 해시도 CSP 헤더에 사용해야 합니다.

```js
/// file: server.js
let response = new Response();
let hashes = { script: ['sha256-xyz123'] };
// ---cut---
response.headers.set(
  'Content-Security-Policy',
  `script-src ${hashes.script.map((hash) => `'${hash}'`).join(' ')}`
 );
```

가능하면 해시보다 `nonce`를 사용하는 것을 권장합니다. 앞으로 `hash`는 스트리밍 SSR과 충돌할 수 있기 때문입니다.
