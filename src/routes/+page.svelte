<script lang="ts">
	import { resolve } from '$app/paths';
	import { REPO_URL, SITE_NAME } from '#lib/site.ts';
	import SupportLink from '#lib/components/SupportLink.svelte';
</script>

<svelte:head>
	<title>{SITE_NAME}</title>
</svelte:head>

<main class="mx-auto max-w-3xl px-4 py-16">
	<h1 class="text-4xl font-bold text-zinc-900 dark:text-zinc-100">{SITE_NAME}</h1>
	<p class="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
		Svelte와 SvelteKit 공식 문서를 한국어로 옮기는 커뮤니티 프로젝트입니다.
	</p>

	<div class="mt-10 grid gap-4 sm:grid-cols-2">
		<a
			href={resolve('/docs/[pkg]', { pkg: 'svelte' })}
			class="rounded-lg border border-zinc-200 p-6 hover:border-orange-500 dark:border-zinc-800"
		>
			<h2 class="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Svelte</h2>
			<p class="mt-2 text-sm text-zinc-600 dark:text-zinc-400">컴포넌트, 룬, 템플릿 문법</p>
		</a>
		<a
			href={resolve('/docs/[pkg]', { pkg: 'kit' })}
			class="rounded-lg border border-zinc-200 p-6 hover:border-orange-500 dark:border-zinc-800"
		>
			<h2 class="text-xl font-semibold text-zinc-900 dark:text-zinc-100">SvelteKit</h2>
			<p class="mt-2 text-sm text-zinc-600 dark:text-zinc-400">라우팅, 데이터 로딩, 배포</p>
		</a>
	</div>

	<p class="mt-12 text-sm text-zinc-500">
		비공식 번역입니다. 원문은 <a class="underline" href="https://svelte.dev/docs">svelte.dev</a>에
		있으며 MIT 라이선스를 따릅니다. 번역 참여는
		<a class="underline" href={REPO_URL} rel="external">GitHub</a>에서 할 수 있습니다.
	</p>
	<div class="mt-4">
		<SupportLink />
	</div>
</main>
