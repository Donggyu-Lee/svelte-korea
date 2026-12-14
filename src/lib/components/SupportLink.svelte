<!--
	후원 링크 (카카오페이 송금)
	- 모바일: 카카오페이 링크를 바로 연다
	- 데스크톱: 카카오페이 링크는 휴대폰에서만 열리므로 QR 을 보여준다
	링크가 설정되지 않았으면 아무것도 그리지 않는다.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { KAKAO_PAY_LINK } from '#lib/support.ts';

	interface Props {
		/** 링크 문구 */
		label?: string;
	}

	let { label = '☕ 도움이 됐다면 도메인 비용 후원하기' }: Props = $props();

	let open = $state(false);
	let panel = $state<HTMLDivElement>();

	function handleClick(event: MouseEvent) {
		// 모바일은 링크를 그대로 연다
		if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) return;
		event.preventDefault();
		open = !open;
	}

	// QR 이 화면 아래에 열리면 보이도록 스크롤
	$effect(() => {
		if (open && panel) {
			requestAnimationFrame(() => panel?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
		}
	});
</script>

{#if KAKAO_PAY_LINK}
	<div class="flex flex-col gap-2">
		<a
			href={KAKAO_PAY_LINK}
			target="_blank"
			rel="external noopener noreferrer"
			onclick={handleClick}
			aria-expanded={open}
			class="w-fit text-sm text-zinc-500 hover:text-orange-600"
		>
			{label}
		</a>
		{#if open}
			<div
				bind:this={panel}
				class="flex w-fit flex-col items-start gap-2 rounded-md border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
			>
				<!-- QR 은 어두운 배경에서도 읽히도록 흰 바탕 위에 -->
				<img
					src={resolve('/support-qr.svg')}
					alt="카카오페이 송금 QR 코드"
					width="112"
					height="112"
					class="size-28 rounded bg-white"
				/>
				<p class="text-xs leading-relaxed text-zinc-500">
					카카오페이 송금 링크는 휴대폰에서만 열려요.<br />
					휴대폰 카메라로 QR 을 스캔해 주세요.<br />
					광고 없이 운영하는 사이트라 큰 힘이 돼요.
				</p>
			</div>
		{/if}
	</div>
{/if}
