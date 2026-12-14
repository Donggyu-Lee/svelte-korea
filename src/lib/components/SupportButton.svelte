<!--
	후원 버튼 (상단 메뉴의 커피 아이콘 + 모달)
	- 모바일: 카카오페이 송금 링크 버튼
	- 데스크톱: 카카오페이 링크는 휴대폰에서만 열리므로 QR 코드
	링크(KAKAO_PAY_LINK)가 설정되지 않았으면 아무것도 그리지 않는다.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { KAKAO_PAY_LINK } from '#lib/support.ts';

	let dialog = $state<HTMLDialogElement>();
	let mobile = $state(false);

	function open() {
		mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
		dialog?.showModal();
	}
</script>

{#if KAKAO_PAY_LINK}
	<button
		type="button"
		onclick={open}
		class="flex size-9 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
		aria-label="후원하기"
		aria-haspopup="dialog"
		title="후원하기"
	>
		<!-- 커피 잔 -->
		<svg
			viewBox="0 0 24 24"
			class="size-5"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M17 8h1a4 4 0 0 1 0 8h-1" />
			<path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
			<path d="M6 2v2M10 2v2M14 2v2" />
		</svg>
	</button>

	<dialog
		bind:this={dialog}
		aria-labelledby="support-title"
		class="m-auto w-[min(22rem,calc(100vw-2rem))] rounded-xl bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-black/40 dark:border dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:backdrop:bg-black/70"
		onclick={(event) => {
			// 바깥(backdrop) 클릭 시 닫기
			if (event.target === dialog) dialog.close();
		}}
	>
		<div class="relative p-6 text-center">
			<button
				type="button"
				onclick={() => dialog?.close()}
				class="absolute top-3 right-3 flex size-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
				aria-label="닫기"
			>
				<svg
					viewBox="0 0 24 24"
					class="size-4"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					aria-hidden="true"
				>
					<path d="M6 6l12 12M18 6L6 18" />
				</svg>
			</button>

			<h2 id="support-title" class="text-lg font-semibold">☕ 후원하기</h2>
			<p class="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
				광고 없이 운영하는 비공식 번역 사이트예요.<br />
				도움이 됐다면 도메인 비용에 조금 보태 주세요.
			</p>

			{#if mobile}
				<a
					href={KAKAO_PAY_LINK}
					target="_blank"
					rel="external noopener noreferrer"
					class="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-[#FEE500] px-4 py-2.5 text-sm font-semibold text-black hover:brightness-95"
				>
					카카오페이로 후원하기
				</a>
			{:else}
				<!-- QR 은 어두운 테마에서도 읽히도록 흰 바탕 위에 -->
				<img
					src={resolve('/support-qr.svg')}
					alt="카카오페이 송금 QR 코드"
					width="176"
					height="176"
					class="mx-auto mt-5 size-44 rounded-lg bg-white p-2"
				/>
				<p class="mt-3 text-xs text-zinc-500">
					휴대폰 카메라로 스캔하면 카카오페이 송금 화면이 열려요.
				</p>
			{/if}
		</div>
	</dialog>
{/if}
