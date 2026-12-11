<script lang="ts">
	import { page } from '$app/state';
	import DocsNav from '#lib/components/DocsNav.svelte';
	import SidebarLayout from '#lib/components/SidebarLayout.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const currentTitle = $derived(
		data.sections
			.flatMap((s) => s.pages)
			.find((p) => page.url.pathname === `/docs/${data.pkg}/${p.slug}`)?.title ?? data.pkgTitle
	);
</script>

<SidebarLayout label={data.pkgTitle} current={currentTitle}>
	{#snippet nav()}
		<DocsNav pkg={data.pkg} pkgTitle={data.pkgTitle} sections={data.sections} />
	{/snippet}
	{@render children()}
</SidebarLayout>
