---
title: $app/tsconfig/service-worker
sourceHash: 2189a93d897b
status: draft
---

이 모듈은 service worker에 맞춘 TypeScript 설정을 담고 있습니다.

```json
/// file: src/service-worker/tsconfig.json
{
	"extends": "$app/tsconfig/service-worker"
}
```

직접 작성한 `compilerOptions`로 이 설정을 확장할 수 있으며, [`$app/tsconfig`]($app-tsconfig)와 같은 제약을 따라야 합니다.
