---
title: 생명주기 훅(hooks)
sourceHash: 1d779c4f001f
status: draft
---

<!-- - onMount/onDestroy
- mention that `$effect` might be better for your use case
- beforeUpdate/afterUpdate with deprecation notice?
- or skip this entirely and only have it in the reference docs? -->

Svelte 5에서 컴포넌트 생명주기는 생성과 소멸, 두 단계뿐입니다. 그 사이에 특정 상태가 업데이트되는 일은 컴포넌트 전체와 관련이 없으며, 상태 변화에 반응해야 하는 부분만 알림을 받습니다. 내부적으로 변경의 가장 작은 단위는 컴포넌트가 아니라, 컴포넌트가 초기화될 때 설정하는 (렌더) 이펙트이기 때문입니다. 따라서 "업데이트 전"/"업데이트 후" hook이라는 개념은 없습니다.

## `onMount` {#onMount}

`onMount` 함수는 컴포넌트가 DOM에 마운트되자마자 실행될 콜백을 예약합니다. 이 함수는 컴포넌트를 초기화하는 동안 호출해야 합니다(단, 컴포넌트 *안에* 있을 필요는 없으며 외부 모듈에서 호출해도 됩니다).

`onMount`는 서버에서 렌더링되는 컴포넌트 안에서는 실행되지 않습니다.

```svelte
<script>
	import { onMount } from 'svelte';

	onMount(() => {
		console.log('the component has mounted');
	});
</script>
```

`onMount`에서 함수를 반환하면, 컴포넌트가 언마운트될 때 그 함수가 호출됩니다.

```svelte
<script>
	import { onMount } from 'svelte';

	onMount(() => {
		const interval = setInterval(() => {
			console.log('beep');
		}, 1000);

		return () => clearInterval(interval);
	});
</script>
```

> [!NOTE] 이 동작은 `onMount`에 전달한 함수가 *동기*일 때만 작동합니다. `async` 함수는 항상 `Promise`를 반환하기 때문입니다.

## `onDestroy` {#onDestroy}

컴포넌트가 언마운트되기 직전에 실행될 콜백을 예약합니다.

`onMount`, `beforeUpdate`, `afterUpdate`, `onDestroy` 중에서 서버 사이드 컴포넌트 안에서 실행되는 것은 이 hook뿐입니다.

```svelte
<script>
	import { onDestroy } from 'svelte';

	onDestroy(() => {
		console.log('the component is being destroyed');
	});
</script>
```

한 컴포넌트가 다른 컴포넌트로 교체될 때(예: [`{#key}`](key) 블록 안이거나 `<Thing />`의 `Thing` 값이 바뀔 때) 새 컴포넌트는 이전 컴포넌트가 소멸되기 전에 생성됩니다. 따라서 새 컴포넌트의 `<script>`는 이전 컴포넌트의 `onDestroy` 콜백보다 먼저 실행됩니다. 이전 컴포넌트의 콜백은 새 컴포넌트의 `onMount` 콜백보다 먼저 실행됩니다. 단, 이전 컴포넌트가 outro [트랜지션](transition)을 재생하는 경우에는 트랜지션이 끝날 때 실행됩니다.

## `tick` {#tick}

"업데이트 후" hook은 없지만, `tick`을 사용하면 UI가 업데이트된 뒤에 다음 작업을 이어갈 수 있습니다. `tick`은 대기 중인 상태 변경이 모두 적용되면 이행되는 프라미스를 반환하며, 대기 중인 변경이 없으면 다음 마이크로태스크에서 이행됩니다.

```svelte
<script>
	import { tick } from 'svelte';

	$effect.pre(() => {
		console.log('the component is about to update');
		tick().then(() => {
				console.log('the component just updated');
		});
	});
</script>
```

## 지원 중단: `beforeUpdate` / `afterUpdate` {#Deprecated:-beforeUpdate-afterUpdate}

Svelte 4에는 컴포넌트 전체가 업데이트되기 전과 후에 실행되는 hook이 있었습니다. 하위 호환성을 위해 Svelte 5에서도 이 hook을 shim으로 제공하지만, 룬을 사용하는 컴포넌트 안에서는 쓸 수 없습니다.

```svelte
<script>
	import { beforeUpdate, afterUpdate } from 'svelte';

	beforeUpdate(() => {
		console.log('the component is about to update');
	});

	afterUpdate(() => {
		console.log('the component just updated');
	});
</script>
```

`beforeUpdate` 대신 `$effect.pre`를, `afterUpdate` 대신 `$effect`를 사용하세요. 이 룬들은 더 세밀하게 제어할 수 있고, 실제로 관심 있는 변경에만 반응합니다.

### 채팅 창 예제 {#Chat-window-example}

새 메시지가 나타날 때 채팅 창이 맨 아래로 자동 스크롤되게 하려면(단, 이미 맨 아래로 스크롤된 상태일 때만), DOM을 업데이트하기 전에 DOM을 측정해야 합니다.

Svelte 4에서는 `beforeUpdate`로 이를 구현하지만, 이 방식에는 결함이 있습니다. 관련이 있든 없든 *모든* 업데이트 전에 실행되기 때문입니다. 아래 예제에서는 누군가 다크 모드를 전환할 때 스크롤 위치를 건드리지 않도록 `updatingMessages` 같은 검사를 추가해야 합니다.

룬을 사용하면 `$effect.pre`를 쓸 수 있습니다. `$effect.pre`는 `$effect`와 똑같이 동작하지만, 그 뒤에 예약된 DOM 업데이트보다 먼저 실행됩니다(정확한 실행 순서는 [$effect.pre]($effect#$effect.pre)를 참고하세요). 이펙트 본문에서 `messages`를 명시적으로 참조하는 한, 이펙트는 `messages`가 바뀔 때마다 실행되고 `theme`가 바뀔 때는 실행되지 *않습니다*.

따라서 `beforeUpdate`와 그만큼 골치 아픈 짝인 `afterUpdate`는 Svelte 5에서 지원 중단되었습니다.

- [Before](/playground/untitled#H4sIAAAAAAAAA31UXa_bNgz9K6yL1QkW52O3BXaVOMMeBgwY9tY93dwHxaZtLbJkSHQ-ZuS_D7Itx0nawkAiUTzi4SGpJsiERBuwtyZQvMSABb9XVTAL6FK5jT2iJAxmgdW1SZxlYxMjKtru1I5EWWlD0MAeM23wnyrlhDPgGaHxGxLJAa6QGV1C2F0XrnfKwSUS1M5NqPxvtJbnaCGGjEuLa-9ABZYIMYQpN4dwMJc3_7fwhDLRJQJpMLXCpOD0IZxBSIWwICxwqCRP2vOCqxx0TcBVCsTlAfjebR3Ohu8jZkeBJ5debxqnOJlMId5C4-w7EhlMPjzmMQWDVBu17nwSrSwBr0nbxGgpIR7uh0-fhvVcZ5lF-hNFXhD8fLN3qK-6gu2jsXeO4Muyp9pRugWbeqY7ctWYTOdUoLpPwn1P0SbL2bejTdcedfXLq4_9w4p27mpHWa0SElq5gqQS_8JLqk9qgkdUNB0r21rmB7xAHMcQ_qEITTjKqFOW8EwQQ-dM3ORI8yOXNQ5E2yo5t3Fl-rNvUCYzwo6bbT6f--2sDfs-uD1Hd30bjgTyKg3Zk85ziZMhH9_t_X_s-x5-g1A65UNg41G47tRmcZtItUnFERLJrY2bt9ANQjiDBhyAPV96fb-2czxC7QJf8F0Ae6FS5oYobry1A-xoU6y2ftY2i2LVm5uPyJPiNp3c-vXVq7Spto23bRaVBy4csHXaLFJx3HZCbYSqagKt2KHrkLi5a5grLLznvibSyrkmUiSHuOm09YS_trtWCSh1il2kDrR1KvqgG0sXiS2K5VLvuZzsdXoZSpQKW0l-YZBJPPe15VLkKhKEpWWQoOvR_uTf2pLILlGiFaGih9OinSYGq-XyWKxHDTIfXoc-qgvGYAWr9hHp4SU3uVAMlu6bf8ESlv2JPqLJpD5FF3YD-Ltdzfy9UbTPGZwKQb7doyjLGewlTw7r72fsllEqDLZ9zCDRsi7VQ1qff11WHnASKRUMXn65mUp-jnrzarn8qbfmvGJdNr1hr02KhsGqOoPVUqR35PY8OeRG1yplcORm4hLyb1LF01SonMHq4bLI8FTU9jHOObLivxbQu-31-Um5edtCd_KN-XTy3QTtocXKQxIttfFcs4FrphW58MjgZaA0TgCW3e9j7e8T22siXY7F-vj6-jpmUv2QSO_UzcUMuvFrRhQzXgp5YSBUgUbQM_v7gyGD5fzle0X4PHTEc6nH7DeLbjSDWVDqVGQC04C5h_r6fv0fOcNcLckIAAA=)
- [After](/playground/untitled#H4sIAAAAAAAAA31UXa_bNgz9K6zb1QkWO8luC-wqcYY9DBiw177d3AfFpm0tsmRIdD5m5L8Psi3nqy0MJBbFQx4ekm6DXEi0AXtrA8UrDFjwZ10Hs4DOtTvYA0rCYBZY3ZjUWdY2NaKmzVZtSVS1NgQtkEj3cIHc6ArCHhOutsr5SCSgEiuEBD5Z4oSTMONmH05X_rpCa3mB9urxFh5RprpCIA2mUZiWnD6EMwipFBaEBQ615Gl3X3JVgG4IuMqAuNwD37mjw9nwfXpD5CDw6CgPpk-Y55hSXBucTKaQbKB15i15Rqv-mGplCXhD2qZGSwnJGAk-fx7fY53nFulvFEVJ8OvV3qO-6Ro2j8bBOYKvi4HUlkQOk2uyqSe1JSfzZBpTieqer3uesk0Ws-9nm6486uJfL-7v4qXKG5WS0MpJm0n8B8-ZPqoJHlDRSMex7CzxHs-QJAmEfylCE94Q7oUjPBEk0DsTNwVSfOCywZGHi_XBuU3BIDVGjVpcewEJvMVx7I-zLuz7GOI5OiQQhnf1PVRHuigkTka-fkyHf1dRN6nwB4TSCRcCG0yrId56fl0Htc7EAVLJrU3at9CNbDiDFhyAPQe9vF-6JbpBbQPfr20AO6Ey5sY9ab21B2xpXS43fivW83I5mNuPyNPyuk7c-veLV2ldb1pvW89rD5w7YOe0nmfisOmFWgtVNwRa7fsBSNq7ebjA3DvuGiKtQKtUinSftL2ynu637tTpAJXOsM_TYzZOQ59ybekssUOxQuodl5Odzs5jgzJha8nPDHKJp6GzXIpCRYKwsgxSdBM43PzbWBL5OUq1IlT0cFt2q8BguVgcytXNeMTjag9ZXTIGS1h2X4ABXnFTCMVg4Z74K1awGG70AU0u9TE6syvAx3Yd83GjaFcwOJaC_CJEUV4w2Eme7lc_rti9Rpkw2E0xg1TLplIPZX35fVF7wFFkVDJ4-e1qqvgpGszLxeKXwVrwmvXVDIadNhkaBsv6BFZLkd2R2_F0XxjdqIzBgZuJK8h_UGqeZUIVDJYPwSLDM9HYxzynyIr_OsDgttOnJ-XiboTu5Lvl08t3FXSAlksPSbXUxnPNR665VuTSI4OXkdJtAbDofx97f1_YThPp6lasj6-vr7dM6p8SGZz6vZhBv3ztDcWcV0KeGQhVohH0zP7-YqxgEb_8qAlfxol4bvUt-_W8X81gFlQ6E7nALGBkGry8X_4HgI5CkEQIAAA=)

<!-- prettier-ignore -->
```svelte
<script>
	import { ---beforeUpdate, afterUpdate,--- tick } from 'svelte';

	---let updatingMessages = false;---
	let theme = +++$state('dark')+++;
	let messages = +++$state([])+++;

	let viewport;

	---beforeUpdate(() => {---
	+++$effect.pre(() => {+++
		---if (!updatingMessages) return;---
		+++messages;+++
		const autoscroll = viewport && viewport.offsetHeight + viewport.scrollTop > viewport.scrollHeight - 50;

		if (autoscroll) {
			tick().then(() => {
				viewport.scrollTo(0, viewport.scrollHeight);
			});
		}

		---updatingMessages = false;---
	});

	function handleKeydown(event) {
		if (event.key === 'Enter') {
			const text = event.target.value;
			if (!text) return;

			---updatingMessages = true;---
			messages = [...messages, text];
			event.target.value = '';
		}
	}

	function toggle() {
		theme = theme === 'dark' ? 'light' : 'dark';
	}
</script>

<div class={{ dark: theme === 'dark' }}>
	<div bind:this={viewport}>
		{#each messages as message}
			<p>{message}</p>
		{/each}
	</div>

	<input +++onkeydown+++={handleKeydown} />

	<button +++onclick+++={toggle}> Toggle dark mode </button>
</div>
```
