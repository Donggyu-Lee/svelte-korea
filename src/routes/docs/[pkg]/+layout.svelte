<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import DocsNav from '#lib/components/DocsNav.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	let dialog = $state<HTMLDialogElement>();

	const currentTitle = $derived(
		data.sections
			.flatMap((s) => s.pages)
			.find((p) => page.url.pathname === `/docs/${data.pkg}/${p.slug}`)?.title ?? data.pkgTitle
	);

	// 모바일 메뉴에서 문서를 고르면 닫는다
	afterNavigate(() => dialog?.close());
</script>

<!-- 모바일·태블릿: 문서 메뉴 바 -->
<div
	class="sticky top-14 z-10 flex h-11 items-center gap-3 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur lg:hidden dark:border-zinc-800 dark:bg-zinc-950/90"
>
	<button
		type="button"
		onclick={() => dialog?.showModal()}
		class="flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300"
		aria-haspopup="dialog"
	>
		<svg
			viewBox="0 0 24 24"
			class="size-5"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			aria-hidden="true"
		>
			<path d="M4 6h16M4 12h16M4 18h16" />
		</svg>
		메뉴
	</button>
	<span class="truncate text-sm text-zinc-500">{data.pkgTitle} / {currentTitle}</span>
</div>

<dialog
	bind:this={dialog}
	aria-label="{data.pkgTitle} 문서 메뉴"
	class="m-0 h-dvh max-h-none w-[min(20rem,85vw)] max-w-none bg-white p-0 text-zinc-900 backdrop:bg-black/40 dark:bg-zinc-950 dark:text-zinc-100"
	onclick={(event) => {
		// 바깥(backdrop) 클릭 시 닫기
		if (event.target === dialog) dialog.close();
	}}
>
	<div class="flex h-full flex-col">
		<div
			class="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800"
		>
			<span class="font-semibold">{data.pkgTitle}</span>
			<button
				type="button"
				onclick={() => dialog?.close()}
				class="flex size-9 items-center justify-center rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800"
				aria-label="메뉴 닫기"
			>
				<svg
					viewBox="0 0 24 24"
					class="size-5"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					aria-hidden="true"
				>
					<path d="M6 6l12 12M18 6L6 18" />
				</svg>
			</button>
		</div>
		<div class="flex-1 overflow-y-auto px-4 py-6">
			<DocsNav pkg={data.pkg} pkgTitle={data.pkgTitle} sections={data.sections} />
		</div>
	</div>
</dialog>

<div class="mx-auto flex max-w-screen-2xl">
	<!-- 데스크톱: 왼쪽 사이드바 -->
	<aside
		class="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-zinc-200 px-4 py-6 lg:block dark:border-zinc-800"
	>
		<DocsNav pkg={data.pkg} pkgTitle={data.pkgTitle} sections={data.sections} />
	</aside>

	<div class="min-w-0 flex-1">
		{@render children()}
	</div>
</div>
