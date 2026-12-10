---
title: 어댑터
sourceHash: 5c4c94ae9015
status: draft
---

SvelteKit 앱을 배포하려면 먼저 배포 대상에 맞게 앱을 *적응(adapt)*시켜야 합니다. adapter는 빌드된 앱을 입력으로 받아 배포용 결과물을 생성하는 작은 플러그인입니다.

다양한 플랫폼을 위한 공식 adapter가 있으며, 다음 페이지에 문서화되어 있습니다.

- [`@sveltejs/adapter-cloudflare`](adapter-cloudflare): Cloudflare Workers용
- [`@sveltejs/adapter-netlify`](adapter-netlify): Netlify용
- [`@sveltejs/adapter-node`](adapter-node): Node 서버용
- [`@sveltejs/adapter-bun`](adapter-bun): Bun 서버용
- [`@sveltejs/adapter-static`](adapter-static): 정적 사이트 생성(SSG)용
- [`@sveltejs/adapter-vercel`](adapter-vercel): Vercel용

그 밖의 플랫폼을 위한 [커뮤니티 제공 adapter](/packages#sveltekit-adapters)도 있습니다.

## adapter 사용하기 {#Using-adapters}

[`npx sv add sveltekit-adapter`](/docs/cli/sveltekit-adapter)를 실행하면 adapter를 설치하고 설정에 추가합니다.

adapter는 `vite.config.js`에서 지정합니다.

```js
/// file: vite.config.js
// @filename: ambient.d.ts
declare module 'svelte-adapter-foo' {
	const adapter: (opts?: any) => import('@sveltejs/kit').Adapter;
	export default adapter;
}

// @errors: 2554
// @filename: index.js
// ---cut---
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
+++import adapter from 'svelte-adapter-foo';+++

export default defineConfig({
	plugins: [
		sveltekit({
			+++adapter: adapter()+++
		})
	]
});
```

## 플랫폼별 컨텍스트 {#Platform-specific-context}

일부 adapter는 요청에 관한 추가 정보에 접근할 수 있습니다. 예를 들어 Cloudflare Workers는 KV 네임스페이스 등을 담은 `env` 객체에 접근할 수 있습니다. 이 정보는 [hooks](hooks)와 [서버 라우트](routing#server)에서 사용하는 `RequestEvent`의 `platform` 속성으로 전달됩니다. 자세한 내용은 각 adapter의 문서를 참고하세요.
