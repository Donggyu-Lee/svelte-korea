<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	interface Props {
		pkg: string;
		pkgTitle: string;
		sections: {
			title: string;
			pages: { slug: string; title: string; translated: boolean; outdated: boolean }[];
		}[];
	}

	let { pkg, pkgTitle, sections }: Props = $props();
</script>

<nav aria-label="{pkgTitle} 문서">
	{#each sections as section (section.title)}
		<h2 class="mt-6 mb-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase first:mt-0">
			{section.title}
		</h2>
		<ul class="space-y-0.5 text-sm">
			{#each section.pages as p (p.slug)}
				{@const href = resolve('/docs/[pkg]/[slug]', { pkg, slug: p.slug })}
				{@const current = page.url.pathname === href}
				<li>
					<a
						{href}
						aria-current={current ? 'page' : undefined}
						class={[
							'flex items-center gap-2 rounded px-2 py-1.5 lg:py-1',
							current
								? 'bg-orange-50 font-medium text-orange-700 dark:bg-orange-950 dark:text-orange-300'
								: 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900'
						]}
					>
						<span class="truncate">{p.title}</span>
						{#if !p.translated}
							<span class="ml-auto text-[10px] text-zinc-400" title="아직 번역되지 않음">EN</span>
						{:else if p.outdated}
							<span class="ml-auto text-[10px] text-amber-500" title="원문이 갱신됨">●</span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	{/each}
</nav>
