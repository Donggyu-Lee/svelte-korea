<!--
	사이트 검색 (상단 메뉴 버튼 + ⌘K / Ctrl+K / "/" 단축키)
	- 색인(search.json)은 검색창을 처음 열 때 한 번 받아 MiniSearch 로 검색한다
	- 한국어 조사가 붙은 단어("라우팅을")도 찾도록 앞부분 일치(prefix) 검색을 쓴다
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import MiniSearch from 'minisearch';
	import type { SearchEntry } from '#lib/search.ts';

	const MAX_RESULTS = 30;

	let dialog = $state<HTMLDialogElement>();
	let input = $state<HTMLInputElement>();
	let query = $state('');
	let status = $state<'idle' | 'loading' | 'ready' | 'error'>('idle');
	let index = $state.raw<MiniSearch<SearchEntry>>();
	// 단축키 표시: macOS 는 ⌘K, 그 밖에는 Ctrl K
	let mac = $state(true);
	onMount(() => {
		mac = /Mac|iPhone|iPad/.test(navigator.userAgent);
	});

	const results = $derived.by(() => {
		const q = query.trim();
		if (!index || !q) return [];
		return index
			.search(q)
			.slice(0, MAX_RESULTS)
			.map((r) => ({ ...(r as unknown as SearchEntry), terms: r.terms }));
	});

	/** 키보드로 고른 결과. 검색 결과가 바뀌면 첫 항목으로 돌아간다 */
	let active = $derived.by(() => {
		void results;
		return 0;
	});

	async function load() {
		if (status === 'loading' || status === 'ready') return;
		status = 'loading';
		try {
			const res = await fetch(resolve('/search.json'));
			const entries = (await res.json()) as SearchEntry[];
			const search = new MiniSearch<SearchEntry>({
				// 'path' 는 breadcrumbs 를 이어 붙인 검색 전용 필드 (extractField 는 저장할 때도 쓰여서
				// breadcrumbs 자체를 문자열로 바꾸면 결과의 배열이 깨진다)
				fields: ['title', 'path', 'content'],
				storeFields: ['href', 'title', 'breadcrumbs', 'content'],
				extractField: (doc, field) =>
					field === 'path' ? doc.breadcrumbs.join(' ') : doc[field as keyof SearchEntry],
				searchOptions: {
					// 페이지 전체(소제목 아님)와 제목이 검색어와 똑같은 항목을 위로
					boostDocument: (_id, term, stored) => {
						const { href, title } = (stored ?? {}) as Partial<SearchEntry>;
						let boost = href?.includes('#') ? 1 : 2;
						if (title?.toLowerCase() === term) boost *= 3;
						return boost;
					},
					prefix: true,
					fuzzy: (term) => (term.length > 4 ? 0.2 : 0),
					combineWith: 'AND',
					boost: { title: 4, path: 2 }
				}
			});
			search.addAll(entries);
			index = search;
			status = 'ready';
		} catch {
			status = 'error';
		}
	}

	function open() {
		void load();
		dialog?.showModal();
		input?.select();
	}

	function close() {
		dialog?.close();
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			const n = results.length;
			if (!n) return;
			active = (active + (event.key === 'ArrowDown' ? 1 : n - 1)) % n;
			document.getElementById(`search-result-${active}`)?.scrollIntoView({ block: 'nearest' });
		} else if (event.key === 'Enter' && results[active]) {
			event.preventDefault();
			close();
			// 색인의 href 는 빌드 때 만든 이 사이트의 경로라 resolve() 가 필요 없다
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			void goto(results[active].href);
		}
	}

	/** 전역 단축키: ⌘K / Ctrl+K, 또는 입력 중이 아닐 때 "/" */
	function onwindowkeydown(event: KeyboardEvent) {
		if (dialog?.open) return;
		const target = event.target as HTMLElement | null;
		const typing =
			target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName ?? '');
		if (
			((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') ||
			(event.key === '/' && !typing)
		) {
			event.preventDefault();
			open();
		}
	}

	/** 검색어가 처음 나오는 곳 주변을 잘라 강조할 부분과 나눈다 */
	function snippet(text: string, terms: string[]) {
		const lower = text.toLowerCase();
		let at = -1;
		for (const t of terms) {
			const i = lower.indexOf(t.toLowerCase());
			if (i !== -1 && (at === -1 || i < at)) at = i;
		}
		const start = Math.max(0, at - 30);
		const cut = (start > 0 ? '…' : '') + text.slice(start, start + 140);
		return highlight(cut, terms);
	}

	function highlight(text: string, terms: string[]) {
		const words = terms.filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
		if (!words.length) return [{ text, match: false }];
		const re = new RegExp(`(${words.join('|')})`, 'gi');
		// 캡처 그룹으로 나누면 홀수 번째 조각이 검색어와 일치한 부분
		return text
			.split(re)
			.map((part, i) => ({ text: part, match: i % 2 === 1 }))
			.filter((part) => part.text);
	}
</script>

<svelte:window onkeydown={onwindowkeydown} />

<button
	type="button"
	onclick={open}
	class="flex h-9 items-center gap-2 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 max-sm:w-9 max-sm:justify-center sm:border sm:border-zinc-200 sm:pr-1.5 sm:pl-2.5 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 sm:dark:border-zinc-800"
	aria-label="검색"
	aria-haspopup="dialog"
	title="검색"
>
	<svg
		viewBox="0 0 24 24"
		class="size-5 sm:size-4"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		aria-hidden="true"
	>
		<circle cx="11" cy="11" r="7" />
		<path d="m20 20-3.5-3.5" />
	</svg>
	<span class="hidden pr-6 text-sm sm:inline lg:pr-12">검색</span>
	<kbd
		class="hidden rounded border border-zinc-200 px-1.5 font-sans text-xs text-zinc-500 sm:inline dark:border-zinc-700"
	>
		{mac ? '⌘K' : 'Ctrl K'}
	</kbd>
</button>

<dialog
	bind:this={dialog}
	aria-label="사이트 검색"
	class="mx-auto mt-[10vh] w-[min(40rem,calc(100vw-2rem))] overflow-hidden rounded-xl bg-white p-0 text-zinc-900 shadow-2xl backdrop:bg-black/40 dark:border dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:backdrop:bg-black/70"
	onclick={(event) => {
		if (event.target === dialog) close();
	}}
>
	<div class="flex items-center gap-2 border-b border-zinc-200 px-4 dark:border-zinc-800">
		<svg
			viewBox="0 0 24 24"
			class="size-5 shrink-0 text-zinc-400"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			aria-hidden="true"
		>
			<circle cx="11" cy="11" r="7" />
			<path d="m20 20-3.5-3.5" />
		</svg>
		<input
			bind:this={input}
			bind:value={query}
			{onkeydown}
			type="text"
			enterkeyhint="search"
			placeholder="문서와 튜토리얼 검색"
			autocomplete="off"
			spellcheck="false"
			role="combobox"
			aria-expanded={results.length > 0}
			aria-controls="search-results"
			aria-activedescendant={results.length ? `search-result-${active}` : undefined}
			class="h-14 flex-1 border-0 bg-transparent px-0 text-base outline-none focus:ring-0"
		/>
		<button
			type="button"
			onclick={close}
			class="rounded border border-zinc-200 px-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:border-zinc-700 dark:hover:text-zinc-100"
			aria-label="검색 닫기"
		>
			Esc
		</button>
	</div>

	<div class="max-h-[60vh] overflow-y-auto">
		{#if status === 'loading' && query.trim()}
			<p class="px-4 py-8 text-center text-sm text-zinc-500">색인을 불러오는 중…</p>
		{:else if status === 'error'}
			<p class="px-4 py-8 text-center text-sm text-red-600">
				검색 색인을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
			</p>
		{:else if query.trim() && !results.length}
			<p class="px-4 py-8 text-center text-sm text-zinc-500">
				‘{query.trim()}’에 대한 결과가 없어요.
			</p>
		{:else if results.length}
			<ul id="search-results" role="listbox" aria-label="검색 결과" class="p-2">
				{#each results as result, i (result.id)}
					<li id="search-result-{i}" role="option" aria-selected={i === active}>
						<!-- 색인의 href 는 빌드 때 만든 이 사이트의 경로라 resolve() 가 필요 없다 -->
						<!-- eslint-disable svelte/no-navigation-without-resolve -->
						<a
							href={result.href}
							onclick={close}
							onmousemove={() => (active = i)}
							class={[
								'block rounded-lg px-3 py-2.5',
								i === active && 'bg-orange-50 dark:bg-orange-950/40'
							]}
						>
							<div class="truncate text-xs text-zinc-500">
								{result.breadcrumbs.join(' › ')}
							</div>
							<div class="font-semibold">
								{#each highlight(result.title, result.terms) as part, j (j)}
									{#if part.match}<mark class="bg-transparent text-orange-600 dark:text-orange-400">
											{part.text}
										</mark>{:else}{part.text}{/if}
								{/each}
							</div>
							{#if result.content}
								<div class="mt-0.5 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
									{#each snippet(result.content, result.terms) as part, j (j)}
										{#if part.match}<mark
												class="bg-transparent font-medium text-orange-600 dark:text-orange-400"
											>
												{part.text}
											</mark>{:else}{part.text}{/if}
									{/each}
								</div>
							{/if}
						</a>
						<!-- eslint-enable svelte/no-navigation-without-resolve -->
					</li>
				{/each}
			</ul>
		{:else}
			<p class="px-4 py-8 text-center text-sm text-zinc-500">
				예: 라우팅, $state, load, 폼 액션, 트랜지션
			</p>
		{/if}
	</div>

	<div
		class="flex gap-4 border-t border-zinc-200 px-4 py-2 text-xs text-zinc-500 max-sm:hidden dark:border-zinc-800"
	>
		<span><kbd>↑</kbd> <kbd>↓</kbd> 이동</span>
		<span><kbd>Enter</kbd> 열기</span>
		<span><kbd>Esc</kbd> 닫기</span>
	</div>
</dialog>
