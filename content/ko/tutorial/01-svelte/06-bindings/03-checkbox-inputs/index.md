---
title: 체크박스 입력
sourceHash: 9612010518cc
status: draft
---

체크박스는 두 상태를 오가며 전환할 때 사용합니다. `input.value`에 바인딩하는 대신 `input.checked`에 바인딩합니다.

```svelte
/// file: App.svelte
<input type="checkbox" +++bind:+++checked={yes}>
```
