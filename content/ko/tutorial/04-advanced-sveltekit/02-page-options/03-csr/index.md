---
title: csr
sourceHash: 1c2e6b3e2b4b
status: draft
---

클라이언트 사이드 렌더링은 페이지를 인터랙티브하게 만들어 줍니다. 이 앱에서 버튼을 클릭하면 카운터가 증가하는 것이 그 예입니다. 또한 SvelteKit이 전체 페이지를 다시 로드하지 않고도 내비게이션할 때 페이지를 업데이트할 수 있게 해 줍니다.

`ssr`과 마찬가지로 클라이언트 사이드 렌더링을 완전히 비활성화할 수도 있습니다.

```js
/// file: src/routes/+page.server.js
export const csr = false;
```

이렇게 하면 클라이언트에 JavaScript가 전혀 전송되지 않지만, 컴포넌트도 더 이상 인터랙티브하지 않게 됩니다. 어떤 이유로든 JavaScript를 사용할 수 없는 사람들도 애플리케이션을 이용할 수 있는지 확인하는 데 유용한 방법입니다.
