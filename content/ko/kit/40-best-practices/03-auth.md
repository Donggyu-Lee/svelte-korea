---
title: 인증
sourceHash: 1ec541c9611b
status: draft
---

Auth는 인증(authentication)과 인가(authorization)를 가리키며, 웹 애플리케이션을 만들 때 흔히 필요한 기능입니다. 인증은 사용자가 제공한 자격 증명을 바탕으로 그 사용자가 본인이 맞는지 확인하는 것입니다. 인가는 사용자가 어떤 작업을 수행할 수 있는지 결정하는 것입니다.

## 세션과 토큰 {#Sessions-vs-tokens}

사용자가 사용자 이름과 비밀번호 같은 자격 증명을 제공한 뒤에는, 이후 요청마다 자격 증명을 다시 제공하지 않고도 애플리케이션을 사용할 수 있게 하고 싶습니다. 이를 위해 이후 요청에서는 보통 세션 식별자나 JSON Web Token(JWT) 같은 서명된 토큰으로 사용자를 인증합니다.

세션 ID는 대개 데이터베이스에 저장합니다. 즉시 폐기할 수 있지만, 요청마다 데이터베이스 쿼리가 필요합니다.

반면 JWT는 일반적으로 데이터 저장소와 대조하지 않으므로 즉시 폐기할 수 없습니다. 대신 지연 시간이 줄어들고 데이터 저장소의 부하가 줄어든다는 장점이 있습니다.

## 통합 지점 {#Integration-points}

인증 [쿠키](@sveltejs-kit#Cookies)는 [`handle`](hooks#handle) hook 안에서 확인할 수 있습니다. 제공된 자격 증명과 일치하는 사용자를 찾았다면, 그 사용자 정보를 [`locals`](hooks#handle-locals)에 저장할 수 있습니다.

```js
/// file: src/hooks.server.js
// @filename: ambient.d.ts
type User = {
	name: string;
};

declare namespace App {
	interface Locals {
		user: User | null;
	}
}

const getUserInformation: (cookie: string | void) => Promise<User | null>;

// @filename: index.js
// ---cut---
/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	event.locals.user = await getUserInformation(event.cookies.get('sessionid'));

	return resolve(event);
}
```

그런 다음 [`getRequestEvent`]($app-server#getRequestEvent)로 `locals.user`를 읽어 사용자가 인증되었는지 확인할 수 있습니다. 이 확인 로직은 공유 헬퍼에 두고 각 load 함수에서 재사용할 수 있습니다. [이 예시](load#Using-getRequestEvent)를 참고하세요.

> [!NOTE] 확인 로직은 항상 `+layout.server.js`보다 `+page.server.js`에 두는 편이 좋습니다. [인증과 관련된 영향](load#Implications-for-authentication)을 참고하세요.

### 여러 라우트 보호하기 {#Protecting-multiple-routes}

비공개 라우트를 보호하려면, `handle` hook에서 공개 라우트 화이트리스트와 대조하는 인증 가드를 추가하세요.

```js
/// file: src/hooks.server.js
// @filename: ambient.d.ts
type User = {
	name: string;
};

declare namespace App {
	interface Locals {
		user: User | null;
	}
}

const getUserInformation: (cookie: string | void) => Promise<User | null>;

// @filename: index.js
// ---cut---
import { redirect } from '@sveltejs/kit';

const PUBLIC_ROUTES = new Set(['/', '/login', '/signup']);

/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	event.locals.user = await getUserInformation(event.cookies.get('sessionid'));

	if (!event.locals.user && !PUBLIC_ROUTES.has(event.route.id ?? '')) {
		redirect(303, '/login');
	}

	return resolve(event);
}
```

가능하면 `event.url.pathname`이 아니라 `event.route.id`로 대조하세요. `event.route.id`는 SvelteKit 라우터가 실제로 매치한 라우트이므로, 요청이 통과했을 때 제공될 콘텐츠를 나타냅니다. URL 경로명에 대한 단순한 문자열 검사는 여러 문제를 일으킬 수 있습니다. 예를 들어 URL 경로명은 [인코딩](advanced-routing#Encoding)될 수 있어서, `event.url.pathname.startsWith('/admin')` 같은 검사는 인코딩된 `/%61dmin`으로 우회할 수 있습니다. URL의 원본 일부를 반드시 대조해야 한다면, 올바르게 디코딩하고 테스트를 꼼꼼하게 작성하세요.

> [!NOTE] 사전 렌더링된 페이지와 정적 에셋은 `handle`을 호출하지 않고 제공되므로, 이 방식으로 보호할 수 없습니다.

### Remote function {#Remote-functions}

[remote function](remote-functions)을 사용한다면 함수 안에서 직접 인증 확인을 *반드시* 실행해야 합니다. [인증과 관련된 영향](remote-functions#Implications-for-authentication)을 참고하세요.

## 라이브러리 {#Libraries}

[Svelte CLI](/docs/cli)로 새 프로젝트에 [Better Auth를 설정](/docs/cli/better-auth)하거나 기존 프로젝트에 추가할 수 있습니다.

## 가이드 {#Guides}

직접 인증 시스템을 구현하고 싶다면 [Pilcrow's Auth Book](https://auth.pilcrowonpaper.com/)에서 세션 기반 웹 앱 인증에 관한 자료를 볼 수 있습니다. 이를 일반적으로 구현하는 [간단한 예시](https://github.com/lucia-auth/lucia/blob/main/code/auth_session.ts)도 있습니다.
