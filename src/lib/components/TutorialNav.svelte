<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	interface Props {
		parts: {
			slug: string;
			topic: string;
			title: string;
			label?: string;
			chapters: {
				title: string;
				lessons: { slug: string; title: string; translated: boolean; outdated: boolean }[];
			}[];
		}[];
	}

	let { parts }: Props = $props();

	const hrefOf = (topic: string, slug: string) =>
		resolve('/tutorial/[topic]/[slug]', { topic, slug });

	/** 지금 보고 있는 레슨이 들어 있는 파트만 펼친다 */
	const isCurrentPart = (part: Props['parts'][number]) =>
		part.chapters.some((c) =>
			c.lessons.some((l) => page.url.pathname === hrefOf(part.topic, l.slug))
		);
</script>

<nav aria-label="튜토리얼">
	{#each parts as part (part.slug)}
		<details class="group mb-3" open={isCurrentPart(part)}>
			<summary
				class="flex cursor-pointer list-none items-baseline gap-2 rounded px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-900"
			>
				{#if part.label}
					<span class="text-xs text-zinc-500">{part.label}</span>
				{/if}
				<span class="font-semibold text-zinc-900 dark:text-zinc-100">{part.title}</span>
				<span class="ml-auto text-xs text-zinc-400 group-open:rotate-90" aria-hidden="true">›</span>
			</summary>
			{#each part.chapters as chapter (chapter.title)}
				<h3 class="mt-4 mb-1 px-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
					{chapter.title}
				</h3>
				<ul class="space-y-0.5 text-sm">
					{#each chapter.lessons as lesson (lesson.slug)}
						{@const href = hrefOf(part.topic, lesson.slug)}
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
								<span class="truncate">{lesson.title}</span>
								{#if !lesson.translated}
									<span class="ml-auto text-[10px] text-zinc-400" title="아직 번역되지 않음">
										EN
									</span>
								{:else if lesson.outdated}
									<span class="ml-auto text-[10px] text-amber-500" title="원문이 갱신됨">●</span>
								{/if}
							</a>
						</li>
					{/each}
				</ul>
			{/each}
		</details>
	{/each}
</nav>
