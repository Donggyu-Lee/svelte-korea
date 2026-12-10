---
title: "{@debug ...}"
sourceHash: 4204eb1f6363
status: draft
---

> [!LEGACY]
> `{@debug ...}`는 더 이상 사용되지 않습니다(deprecated). 스크립트와 템플릿 모두에서 동작하는 [`$inspect(...)`]($inspect#In-templates)를 대신 사용하세요.

`{@debug ...}` 태그는 `console.log(...)`의 대안입니다. 지정한 변수의 값이 바뀔 때마다 로그를 남기고, 개발자 도구가 열려 있으면 코드 실행을 일시 중지합니다.

```svelte
<script>
	let user = {
		firstname: 'Ada',
		lastname: 'Lovelace'
	};
</script>

{@debug user}

<h1>Hello {user.firstname}!</h1>
```

`{@debug ...}`는 임의의 표현식이 아니라, 쉼표로 구분한 변수 이름 목록만 받습니다.

```svelte
<!-- Compiles -->
{@debug user}
{@debug user1, user2, user3}

<!-- WON'T compile -->
{@debug user.firstname}
{@debug myArray[0]}
{@debug !isReady}
{@debug typeof user === 'object'}
```

인수 없이 `{@debug}` 태그만 쓰면 `debugger` 문이 삽입됩니다. 이 문은 특정 변수가 아니라 *어떤* 상태가 바뀌더라도 실행됩니다.
