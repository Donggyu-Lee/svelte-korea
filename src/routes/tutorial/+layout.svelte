<script lang="ts">
	import { page } from '$app/state';
	import SidebarLayout from '#lib/components/SidebarLayout.svelte';
	import TutorialNav from '#lib/components/TutorialNav.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const currentTitle = $derived(
		data.parts
			.flatMap((part) =>
				part.chapters.flatMap((c) => c.lessons.map((l) => ({ ...l, topic: part.topic })))
			)
			.find((l) => page.url.pathname === `/tutorial/${l.topic}/${l.slug}`)?.title ?? ''
	);
</script>

<SidebarLayout label="튜토리얼" current={currentTitle}>
	{#snippet nav()}
		<TutorialNav parts={data.parts} />
	{/snippet}
	{@render children()}
</SidebarLayout>
