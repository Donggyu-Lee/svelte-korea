<script lang="ts">
	import Meta from '#lib/components/Meta.svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Repl from '#lib/repl/Repl.svelte';
	import KitRepl from '#lib/repl/KitRepl.svelte';
	import { copyButtons } from '#lib/copy-buttons.ts';
	import { SITE_NAME } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let showSolution = $state(false);
	let selected = $state<string>();

	// 정답 보기: 시작 코드 위에 정답에서 바뀐 파일을 덮어쓴다
	const files = $derived.by(() => {
		if (!showSolution) return data.start;
		const changed = new Map(data.solution.map((f) => [f.name, f]));
		const merged = data.start.map((f) => changed.get(f.name) ?? f);
		for (const f of data.solution) if (!data.start.some((s) => s.name === f.name)) merged.push(f);
		return merged;
	});
	const changedNames = $derived(new Set(data.solution.map((f) => f.name)));

	// 레슨이 바뀌면 처음 열 파일(focus)로 되돌린다
	$effect.pre(() => {
		void data.title;
		showSolution = false;
		selected = data.start.some((f) => f.name === data.focus) ? data.focus : data.start[0]?.name;
	});

	const current = $derived(files.find((f) => f.name === selected) ?? files[0]);

	/** 같은 폴더가 반복되지 않게 파일 이름만 보여 주되, 겹치면 경로를 붙인다 */
	function label(name: string) {
		const base = name.slice(name.lastIndexOf('/') + 1);
		const dupes = files.filter((f) => f.name.endsWith('/' + base) || f.name === base).length;
		return dupes > 1 ? name : base;
	}
</script>

<Meta title="{data.title} • 튜토리얼 • {SITE_NAME}" description={data.description} />

<div class={(data.repl || data.kit) && 'xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]'}>
	<main
		class={['min-w-0 px-4 py-8 sm:px-6 lg:py-10', data.repl || data.kit ? 'lg:px-10' : 'lg:px-12']}
	>
		<article class="mx-auto max-w-3xl">
			<p class="text-sm text-zinc-500">
				{[data.part.label, data.part.title].filter(Boolean).join(' · ')} / {data.chapter.title}
			</p>
			<h1
				id="top"
				class="mt-1 scroll-mt-28 text-2xl font-bold break-words text-zinc-900 sm:text-3xl lg:scroll-mt-20 dark:text-zinc-100"
			>
				{data.title}
			</h1>

			{#if !data.translated}
				<p
					class="mt-4 rounded-md border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
				>
					아직 번역되지 않은 레슨이라 영어 원문을 보여 드립니다.
					<a class="underline" href={data.editUrl} rel="external">번역에 참여하기</a>
				</p>
			{:else if data.outdated}
				<p
					class="mt-4 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300"
				>
					번역 이후 원문이 수정되었습니다. 최신 내용은
					<a class="underline" href={data.upstreamUrl} rel="external">원문</a>을 확인하세요.
				</p>
			{/if}

			<div
				class="docs-content prose prose-sm mt-8 max-w-none prose-zinc sm:prose-base dark:prose-invert"
				{@attach copyButtons}
			>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- 빌드 시점에 저장소 문서로 생성한 HTML -->
				{@html data.html}
			</div>

			<!-- 레슨 코드 -->
			{#if !data.repl && !data.kit}
				<section class="mt-10" aria-labelledby="lesson-code">
					<div class="flex flex-wrap items-center gap-3">
						<h2 id="lesson-code" class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
							{showSolution ? '정답 코드' : '시작 코드'}
						</h2>
						{#if data.solution.length}
							<button
								type="button"
								onclick={() => (showSolution = !showSolution)}
								aria-pressed={showSolution}
								class="rounded-md border border-zinc-300 px-3 py-1 text-sm hover:border-orange-500 hover:text-orange-600 dark:border-zinc-700"
							>
								{showSolution ? '시작 코드 보기' : '정답 보기'}
							</button>
						{/if}
						<a
							href={data.upstreamUrl}
							rel="external"
							class="ml-auto rounded-md bg-orange-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-orange-700"
						>
							svelte.dev에서 직접 실행해 보기 ↗
						</a>
					</div>

					{#if files.length}
						<div
							class="docs-content prose prose-sm max-w-none prose-zinc sm:prose-base dark:prose-invert"
						>
							<div class="code-block" {@attach copyButtons}>
								<div
									class="not-prose flex gap-1 overflow-x-auto border-b border-zinc-200 bg-zinc-50 px-2 pt-2 dark:border-zinc-800 dark:bg-zinc-900"
									role="tablist"
									aria-label="파일"
								>
									{#each files as f (f.name)}
										<button
											type="button"
											role="tab"
											aria-selected={f.name === current?.name}
											title={f.name}
											onclick={() => (selected = f.name)}
											class={[
												'shrink-0 rounded-t-md px-3 py-1.5 font-mono text-xs',
												f.name === current?.name
													? 'bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100'
													: 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
											]}
										>
											{label(f.name)}
											{#if showSolution && changedNames.has(f.name)}
												<span class="text-orange-600" title="정답에서 바뀐 파일">●</span>
											{/if}
										</button>
									{/each}
								</div>
								{#if current}
									<div class="controls">
										<span class="filename">{current.name}</span>
										{#if current.code !== null}
											<button type="button" class="copy" aria-label="코드 복사">복사</button>
										{/if}
									</div>
									{#if current.html !== null}
										<!-- eslint-disable-next-line svelte/no-at-html-tags -- 빌드 시점에 하이라이팅한 레슨 코드 -->
										{@html current.html}
									{:else}
										<p class="px-4 py-6 text-sm text-zinc-500">
											바이너리 파일이라 내용을 표시하지 않습니다.
										</p>
									{/if}
								{/if}
							</div>
						</div>
					{/if}
				</section>
			{/if}

			<div
				class="mt-12 flex flex-wrap gap-4 border-t border-zinc-200 pt-6 text-sm text-zinc-500 dark:border-zinc-800"
			>
				<a class="hover:text-orange-600" href={data.upstreamUrl} rel="external">svelte.dev 원문</a>
				<a class="hover:text-orange-600" href={data.sourceUrl} rel="external">원문 소스</a>
				<a class="hover:text-orange-600" href={data.editUrl} rel="external">
					{data.translated ? '번역 수정하기' : '번역에 참여하기'}
				</a>
			</div>

			<nav class="mt-8 grid gap-4 sm:grid-cols-2" aria-label="이전/다음 레슨">
				{#if data.prev}
					<a
						href={resolve('/tutorial/[topic]/[slug]', {
							topic: data.prev.topic,
							slug: data.prev.slug
						})}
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
						href={resolve('/tutorial/[topic]/[slug]', {
							topic: data.next.topic,
							slug: data.next.slug
						})}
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

	{#if data.repl || data.kit}
		<!-- 편집기 + 미리보기: 넓은 화면에서는 오른쪽에 고정, 좁은 화면에서는 본문 아래 -->
		<aside
			class="h-[85vh] px-4 pb-8 sm:px-6 xl:sticky xl:top-14 xl:h-[calc(100vh-3.5rem)] xl:py-6 xl:pr-6 xl:pl-0"
			aria-label="코드 편집기"
		>
			{#key page.url.pathname}
				{#if data.repl}
					<Repl
						start={data.repl.start}
						solution={data.repl.solution}
						hidden={data.repl.hidden}
						focus={data.focus}
						baseCss={data.repl.baseCss}
					/>
				{:else if data.kit}
					<KitRepl
						start={data.kit.start}
						solution={data.kit.solution}
						project={data.kit.project}
						path={data.kit.path}
						focus={data.focus}
					/>
				{/if}
			{/key}
		</aside>
	{/if}
</div>
