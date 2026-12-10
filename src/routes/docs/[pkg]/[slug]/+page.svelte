<script lang="ts">
	import { resolve } from '$app/paths';
	import { SITE_NAME } from '#lib/site.ts';
	import type { Attachment } from 'svelte/attachments';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** 코드 블록 복사 버튼 (렌더링된 HTML 안에 있어서 이벤트 위임으로 처리) */
	const copyButtons: Attachment<HTMLElement> = (node) => {
		function onclick(event: MouseEvent) {
			const button = (event.target as HTMLElement).closest('button.copy');
			if (!button) return;
			const code = button.closest('.code-block')?.querySelector('pre')?.textContent ?? '';
			navigator.clipboard.writeText(code).then(
				() => {
					button.textContent = '복사됨';
					setTimeout(() => (button.textContent = '복사'), 1500);
				},
				() => (button.textContent = '복사 실패')
			);
		}
		node.addEventListener('click', onclick);
		return () => node.removeEventListener('click', onclick);
	};
</script>

<svelte:head>
	<title>{data.title} • {SITE_NAME}</title>
</svelte:head>

<div class="flex">
	<main class="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-12 lg:py-10">
		<article class="mx-auto max-w-3xl">
			<h1
				id="top"
				class="scroll-mt-28 text-2xl font-bold break-words text-zinc-900 sm:text-3xl lg:scroll-mt-20 dark:text-zinc-100"
			>
				{data.title}
			</h1>

			{#if !data.translated}
				<p
					class="mt-4 rounded-md border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
				>
					아직 번역되지 않은 문서라 영어 원문을 보여 드립니다.
					<a class="underline" href={data.editUrl} rel="external">번역에 참여하기</a>
				</p>
			{:else if data.outdated}
				<p
					class="mt-4 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300"
				>
					번역 이후 원문이 수정되었습니다. 최신 내용은 <a
						class="underline"
						href={data.upstreamUrl}
						rel="external"
					>
						원문
					</a>을 확인하세요.
				</p>
			{/if}

			{#if data.toc.length}
				<details
					class="mt-6 rounded-md border border-zinc-200 text-sm xl:hidden dark:border-zinc-800"
				>
					<summary class="cursor-pointer px-4 py-2.5 font-medium text-zinc-700 dark:text-zinc-300">
						이 문서의 목차
					</summary>
					<ul class="space-y-1 border-t border-zinc-200 px-4 py-3 dark:border-zinc-800">
						{#each data.toc as item (item.id)}
							<li class={item.depth === 3 ? 'pl-3' : ''}>
								<a
									href="#{item.id}"
									class="block py-0.5 text-zinc-600 hover:text-orange-600 dark:text-zinc-400"
								>
									{item.text}
								</a>
							</li>
						{/each}
					</ul>
				</details>
			{/if}

			<div
				class="docs-content prose prose-sm mt-8 max-w-none prose-zinc sm:prose-base dark:prose-invert"
				{@attach copyButtons}
			>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- 빌드 시점에 저장소 문서로 생성한 HTML -->
				{@html data.html}
			</div>

			<div
				class="mt-12 flex flex-wrap gap-4 border-t border-zinc-200 pt-6 text-sm text-zinc-500 dark:border-zinc-800"
			>
				<a class="hover:text-orange-600" href={data.upstreamUrl} rel="external">svelte.dev 원문</a>
				<a class="hover:text-orange-600" href={data.sourceUrl} rel="external">원문 소스</a>
				<a class="hover:text-orange-600" href={data.editUrl} rel="external">
					{data.translated ? '번역 수정하기' : '번역에 참여하기'}
				</a>
			</div>

			<nav class="mt-8 grid gap-4 sm:grid-cols-2" aria-label="이전/다음 문서">
				{#if data.prev}
					<a
						href={resolve('/docs/[pkg]/[slug]', { pkg: data.pkg, slug: data.prev.slug })}
						class="rounded-lg border border-zinc-200 p-4 hover:border-orange-500 dark:border-zinc-800"
					>
						<span class="text-xs text-zinc-500">이전</span>
						<span class="block font-medium text-zinc-900 dark:text-zinc-100">
							{data.prev.title}
						</span>
					</a>
				{:else}
					<span class="hidden sm:block"></span>
				{/if}
				{#if data.next}
					<a
						href={resolve('/docs/[pkg]/[slug]', { pkg: data.pkg, slug: data.next.slug })}
						class="rounded-lg border border-zinc-200 p-4 hover:border-orange-500 sm:text-right dark:border-zinc-800"
					>
						<span class="text-xs text-zinc-500">다음</span>
						<span class="block font-medium text-zinc-900 dark:text-zinc-100">
							{data.next.title}
						</span>
					</a>
				{/if}
			</nav>
		</article>
	</main>

	<!-- 하위 제목이 없는 문서도 칸을 유지해서 본문 폭을 일정하게 (svelte.dev 와 같은 방식) -->
	<aside
		class="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-56 shrink-0 overflow-y-auto py-10 pr-4 xl:block"
	>
		<h2 class="mb-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase">이 문서의 목차</h2>
		<ul class="space-y-1 text-sm">
			<li>
				<a href="#top" class="block text-zinc-600 hover:text-orange-600 dark:text-zinc-400">
					{data.title}
				</a>
			</li>
			{#each data.toc as item (item.id)}
				<li class={item.depth === 3 ? 'pl-3' : ''}>
					<a href="#{item.id}" class="block text-zinc-600 hover:text-orange-600 dark:text-zinc-400">
						{item.text}
					</a>
				</li>
			{/each}
		</ul>
	</aside>
</div>
