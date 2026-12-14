<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { REPO_URL, SITE_NAME, SITE_URL } from '#lib/site.ts';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { beforeNavigate } from '$app/navigation';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import SupportButton from '#lib/components/SupportButton.svelte';
	import Search from '#lib/components/Search.svelte';
	import type { LayoutProps } from './$types';

	// SvelteKit 튜토리얼 페이지만 cross-origin isolated 로 열린다 (브라우저 안 Node 실행에 필요).
	// 격리는 문서를 새로 불러올 때 정해지므로, 그 경계를 넘을 때는 페이지를 새로 불러온다.
	const KIT_TUTORIAL = resolve('/tutorial/[topic]', { topic: 'kit' });
	beforeNavigate(({ to, type, cancel }) => {
		if (type === 'leave' || !to?.url || to.url.origin !== location.origin) return;
		const path = to.url.pathname;
		const needsIsolation = path === KIT_TUTORIAL || path.startsWith(`${KIT_TUTORIAL}/`);
		if (needsIsolation !== crossOriginIsolated) {
			cancel();
			location.href = to.url.href;
		}
	});

	let { children }: LayoutProps = $props();

	const nav = [
		{ href: resolve('/docs/[pkg]', { pkg: 'svelte' }), label: 'Svelte' },
		{ href: resolve('/docs/[pkg]', { pkg: 'kit' }), label: 'SvelteKit' },
		{ href: resolve('/tutorial'), label: '튜토리얼' }
	];
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<!-- 대표 주소와 공유 미리보기 (제목·설명은 각 페이지의 Meta 컴포넌트가 넣는다) -->
	<link rel="canonical" href={SITE_URL + page.url.pathname} />
	<meta property="og:url" content={SITE_URL + page.url.pathname} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="ko_KR" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="{SITE_URL}/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<header
	class="sticky top-0 z-20 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90"
>
	<div class="mx-auto flex h-14 max-w-screen-2xl items-center gap-4 px-4 sm:gap-6">
		<a href={resolve('/')} class="shrink-0 font-bold text-zinc-900 dark:text-zinc-100">
			<span class="hidden sm:inline">{SITE_NAME}</span>
			<span class="sm:hidden">Svelte 한국어</span>
		</a>
		<nav class="flex gap-3 text-sm sm:gap-4">
			{#each nav as item (item.href)}
				<a
					href={item.href}
					class={[
						'whitespace-nowrap hover:text-orange-600',
						page.url.pathname.startsWith(item.href)
							? 'font-semibold text-orange-600'
							: 'text-zinc-600 dark:text-zinc-400'
					]}
				>
					{item.label}
				</a>
			{/each}
		</nav>
		<div class="ml-auto flex items-center gap-1">
			<Search />
			<SupportButton />
			<a
				href={REPO_URL}
				rel="external"
				class="hidden size-9 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 sm:flex dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
				aria-label="GitHub 저장소"
				title="GitHub 저장소"
			>
				<svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true">
					<path
						d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"
					/>
				</svg>
			</a>
			<ThemeToggle />
		</div>
	</div>
</header>

{@render children()}
