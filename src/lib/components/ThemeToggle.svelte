<script lang="ts">
	import { onMount } from 'svelte';
	import { THEME_STORAGE_KEY, applyTheme, readTheme, type Theme } from '#lib/theme.ts';

	const ORDER: Theme[] = ['system', 'light', 'dark'];
	const LABEL: Record<Theme, string> = {
		system: '시스템 설정',
		light: '라이트 모드',
		dark: '다크 모드'
	};

	let theme = $state<Theme>('system');

	onMount(() => {
		theme = readTheme();

		// 시스템 설정을 따를 때는 OS 테마 변경에 반응
		const media = matchMedia('(prefers-color-scheme: dark)');
		const onchange = () => {
			if (theme === 'system') applyTheme('system');
		};
		media.addEventListener('change', onchange);
		return () => media.removeEventListener('change', onchange);
	});

	function cycle() {
		theme = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
		if (theme === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
		else localStorage.setItem(THEME_STORAGE_KEY, theme);
		applyTheme(theme);
	}
</script>

<button
	type="button"
	onclick={cycle}
	class="flex size-9 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
	aria-label="테마: {LABEL[theme]} (눌러서 변경)"
	title="테마: {LABEL[theme]}"
>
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
		{#if theme === 'light'}
			<circle cx="12" cy="12" r="4" />
			<path
				d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
			/>
		{:else if theme === 'dark'}
			<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
		{:else}
			<rect x="2" y="3" width="20" height="14" rx="2" />
			<path d="M8 21h8M12 17v4" />
		{/if}
	</svg>
</button>
