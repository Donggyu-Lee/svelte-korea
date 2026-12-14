<!-- 파일 탭 + 자동 실행 / 실행 / 정답 보기 / 초기화 (튜토리얼 편집기 공용) -->
<script lang="ts">
	import { autoRun } from './settings.svelte.ts';

	interface Props {
		names: string[];
		selected: string;
		label: (name: string) => string;
		/** 마지막으로 실행한 뒤 코드가 바뀌었는지 */
		dirty: boolean;
		/** 정답이 있는 레슨인지 */
		hasSolution: boolean;
		solved: boolean;
		onselect: (name: string) => void;
		onrun: () => void;
		onsolution: (solved: boolean) => void;
		/** 새 파일 (입력한 경로를 그대로 넘긴다) */
		oncreate: (path: string) => void;
		/** 파일 삭제. 지울 수 없는 파일이면 canDelete 가 false */
		ondelete: (name: string) => void;
		canDelete: (name: string) => boolean;
		/** 새 파일 입력칸 안내 (예: routes/about/+page.svelte) */
		newFileHint: string;
	}

	let {
		names,
		selected,
		label,
		dirty,
		hasSolution,
		solved,
		onselect,
		onrun,
		onsolution,
		oncreate,
		ondelete,
		canDelete,
		newFileHint
	}: Props = $props();

	let creating = $state(false);
	let newPath = $state('');

	function focus(node: HTMLInputElement) {
		node.focus();
	}

	function submitNew(event: SubmitEvent) {
		event.preventDefault();
		const path = newPath.trim().replace(/^\/+/, '');
		if (path && !path.endsWith('/')) oncreate(path);
		creating = false;
		newPath = '';
	}

	const button =
		'rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs hover:border-orange-500 hover:text-orange-600 dark:border-zinc-700 dark:bg-zinc-900';
</script>

<div
	class="flex shrink-0 flex-wrap items-end gap-x-1 border-b border-zinc-200 bg-zinc-50 px-2 dark:border-zinc-800 dark:bg-zinc-900"
>
	<div class="flex max-w-full min-w-0 gap-1 overflow-x-auto pt-2" role="tablist" aria-label="파일">
		{#each names as name (name)}
			<div
				class={[
					'flex shrink-0 items-center rounded-t-md font-mono text-xs',
					name === selected
						? 'bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100'
						: 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
				]}
			>
				<button
					type="button"
					role="tab"
					aria-selected={name === selected}
					title={name}
					onclick={() => onselect(name)}
					class={['py-1.5 pl-3', name === selected && canDelete(name) ? 'pr-1' : 'pr-3']}
				>
					{label(name)}
				</button>
				{#if name === selected && canDelete(name)}
					<button
						type="button"
						onclick={() => ondelete(name)}
						class="mr-1 rounded px-1 text-zinc-400 hover:bg-zinc-100 hover:text-red-600 dark:hover:bg-zinc-800"
						title="파일 삭제"
						aria-label={`${label(name)} 삭제`}
					>
						×
					</button>
				{/if}
			</div>
		{/each}
		{#if creating}
			<form onsubmit={submitNew} class="flex shrink-0 items-center pb-1">
				<input
					bind:value={newPath}
					{@attach focus}
					onkeydown={(e) => {
						if (e.key === 'Escape') {
							creating = false;
							newPath = '';
						}
					}}
					onblur={() => {
						if (!newPath.trim()) creating = false;
					}}
					placeholder={newFileHint}
					aria-label="새 파일 경로"
					spellcheck="false"
					autocomplete="off"
					class="w-56 rounded border border-orange-400 bg-white px-2 py-0.5 font-mono text-xs dark:bg-zinc-950"
				/>
			</form>
		{:else}
			<button
				type="button"
				onclick={() => (creating = true)}
				class="shrink-0 rounded-t-md px-2 py-1.5 text-xs text-zinc-500 hover:text-orange-600"
				title="새 파일"
				aria-label="새 파일"
			>
				+
			</button>
		{/if}
	</div>
	<div class="ml-auto flex shrink-0 items-center gap-1 self-center py-1.5 pl-2">
		<label
			class="mr-1 flex cursor-pointer items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400"
		>
			<input
				type="checkbox"
				checked={autoRun.current}
				onchange={(e) => {
					autoRun.current = e.currentTarget.checked;
					if (autoRun.current && dirty) onrun();
				}}
				class="accent-orange-600"
			/>
			자동 실행
		</label>
		{#if !autoRun.current}
			<button
				type="button"
				onclick={onrun}
				title="실행 (⌘/Ctrl+Enter)"
				class={[
					'rounded-md border px-2.5 py-1 text-xs font-medium',
					dirty
						? 'border-orange-600 bg-orange-600 text-white hover:bg-orange-700'
						: 'border-zinc-300 bg-white hover:border-orange-500 hover:text-orange-600 dark:border-zinc-700 dark:bg-zinc-900'
				]}
			>
				▶ 실행
			</button>
		{/if}
		{#if hasSolution}
			<button type="button" onclick={() => onsolution(!solved)} class={button}>
				{solved ? '시작 코드로' : '정답 보기'}
			</button>
		{/if}
		<button
			type="button"
			onclick={() => onsolution(false)}
			class={button}
			title="편집한 내용을 버리고 처음 상태로"
		>
			초기화
		</button>
	</div>
</div>
