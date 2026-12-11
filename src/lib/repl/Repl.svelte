<!--
	튜토리얼 편집기 (Svelte 파트)
	- 왼쪽 탭에서 파일을 고르고 CodeMirror 로 편집한다
	- 바뀔 때마다 워커에서 컴파일해 아래 iframe 에 바로 반영한다
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import { EditorState, Compartment } from '@codemirror/state';
	import { EditorView, keymap } from '@codemirror/view';
	import { indentWithTab } from '@codemirror/commands';
	import { basicSetup } from 'codemirror';
	import { javascript } from '@codemirror/lang-javascript';
	import { css as cssLang } from '@codemirror/lang-css';
	import { html } from '@codemirror/lang-html';
	import { svelte } from '@replit/codemirror-lang-svelte';
	import { oneDark } from '@codemirror/theme-one-dark';
	import { previewDocument } from './runner.ts';
	import type { CompileRequest, CompileResponse, ReplFile } from './types.ts';

	interface Props {
		/** 시작 코드 (편집기에 보이는 파일) */
		start: ReplFile[];
		/** 정답에서 바뀌는 파일 */
		solution: ReplFile[];
		/** 처음 열 파일 */
		focus?: string;
		/** 편집기에는 보이지 않지만 컴파일에 필요한 파일 (package.json 등) */
		hidden?: ReplFile[];
		/** 미리보기 기본 스타일 (튜토리얼 shared.css) */
		baseCss: string;
	}

	let { start, solution, focus, hidden = [], baseCss }: Props = $props();

	const startEntries = () => start.map((f) => [f.name, f.contents] as const);
	/** 편집 중인 파일 내용 (key: 경로) */
	const files = new SvelteMap<string, string>(startEntries());
	const firstFile = () => (start.some((f) => f.name === focus) ? focus! : start[0]?.name);
	let selected = $state(firstFile());
	let solved = $state(false);

	let editorEl = $state<HTMLDivElement>();
	let view: EditorView | undefined;
	// 파일별 편집기 상태 (커서·실행 취소 기록). 화면과 무관한 캐시라 반응형일 필요가 없다
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const states = new Map<string, EditorState>();
	const theme = new Compartment();

	let srcdoc = $state('');
	let error = $state<{ message: string; file?: string; line?: number } | null>(null);
	let logs = $state<{ level: string; text: string }[]>([]);
	let compiling = $state(false);
	let dark = $state(false);

	const names = $derived([...files.keys()]);
	const changed = $derived(new Set(solution.map((f) => f.name)));

	function language(name: string) {
		if (name.endsWith('.svelte')) return svelte();
		if (name.endsWith('.css')) return cssLang();
		if (name.endsWith('.html')) return html();
		return javascript({ typescript: name.endsWith('.ts') });
	}

	function stateFor(name: string) {
		let s = states.get(name);
		if (!s) {
			s = EditorState.create({
				doc: files.get(name) ?? '',
				extensions: [
					basicSetup,
					keymap.of([indentWithTab]),
					EditorState.tabSize.of(2),
					language(name),
					theme.of(dark ? oneDark : []),
					EditorView.updateListener.of((update) => {
						if (!update.docChanged) return;
						states.set(name, update.state);
						files.set(name, update.state.doc.toString());
					})
				]
			});
			states.set(name, s);
		}
		return s;
	}

	function open(name: string) {
		if (view && selected) states.set(selected, view.state);
		selected = name;
		view?.setState(stateFor(name));
	}

	/** 시작 코드 / 정답으로 되돌린다 */
	function reset(toSolution: boolean) {
		files.clear();
		for (const [name, contents] of startEntries()) files.set(name, contents);
		if (toSolution) for (const f of solution) files.set(f.name, f.contents);
		solved = toSolution;
		states.clear();
		if (!files.has(selected)) selected = [...files.keys()][0];
		view?.setState(stateFor(selected));
	}

	// 컴파일 (입력이 잠시 멈추면)
	let worker: Worker | undefined;
	let requestId = 0;
	let timer: ReturnType<typeof setTimeout>;

	function schedule() {
		clearTimeout(timer);
		timer = setTimeout(() => {
			if (!worker) return;
			compiling = true;
			const request: CompileRequest = {
				id: ++requestId,
				files: [...hidden, ...[...files].map(([name, contents]) => ({ name, contents }))]
			};
			worker.postMessage(request);
		}, 300);
	}

	$effect(() => {
		void [...files.values()]; // 내용이 바뀔 때마다
		schedule();
	});

	onMount(() => {
		const root = document.documentElement;
		dark = root.classList.contains('dark');
		// 사이트 테마가 바뀌면 편집기·미리보기도 따라간다
		const observer = new MutationObserver(() => {
			const next = root.classList.contains('dark');
			if (next === dark) return;
			dark = next;
			view?.dispatch({ effects: theme.reconfigure(dark ? oneDark : []) });
			states.clear();
			if (view && selected) states.set(selected, view.state);
			schedule();
		});
		observer.observe(root, { attributes: true, attributeFilter: ['class'] });

		view = new EditorView({ state: stateFor(selected), parent: editorEl });

		worker = new Worker(new URL('./compiler.worker.ts', import.meta.url), { type: 'module' });
		worker.addEventListener('message', (event: MessageEvent<CompileResponse>) => {
			if (event.data.id !== requestId) return; // 오래된 결과는 버린다
			compiling = false;
			if (event.data.error) {
				error = event.data.error;
			} else {
				error = null;
				logs = [];
				srcdoc = previewDocument(event.data.code, baseCss, dark);
			}
		});
		schedule();

		function onMessage(event: MessageEvent) {
			const data = event.data as { source?: string; type: string; args: string[] };
			if (data?.source !== 'repl-preview') return;
			logs = [...logs.slice(-99), { level: data.type, text: data.args.join(' ') }];
		}
		addEventListener('message', onMessage);

		return () => {
			observer.disconnect();
			removeEventListener('message', onMessage);
			worker?.terminate();
			view?.destroy();
			clearTimeout(timer);
		};
	});

	function label(name: string) {
		return name.replace(/^src\/lib\//, '');
	}
</script>

<div
	class="flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
>
	<!-- 파일 탭 + 버튼 -->
	<div
		class="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-zinc-200 bg-zinc-50 px-2 dark:border-zinc-800 dark:bg-zinc-900"
	>
		<div class="flex min-w-0 gap-1 pt-2" role="tablist" aria-label="파일">
			{#each names as name (name)}
				<button
					type="button"
					role="tab"
					aria-selected={name === selected}
					title={name}
					onclick={() => open(name)}
					class={[
						'shrink-0 rounded-t-md px-3 py-1.5 font-mono text-xs',
						name === selected
							? 'bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100'
							: 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
					]}
				>
					{label(name)}
				</button>
			{/each}
		</div>
		<div class="ml-auto flex shrink-0 gap-1 py-1.5 pl-2">
			{#if changed.size}
				<button
					type="button"
					onclick={() => reset(!solved)}
					class="rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs hover:border-orange-500 hover:text-orange-600 dark:border-zinc-700 dark:bg-zinc-900"
				>
					{solved ? '시작 코드로' : '정답 보기'}
				</button>
			{/if}
			<button
				type="button"
				onclick={() => reset(false)}
				class="rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs hover:border-orange-500 hover:text-orange-600 dark:border-zinc-700 dark:bg-zinc-900"
				title="편집한 내용을 버리고 처음 상태로"
			>
				초기화
			</button>
		</div>
	</div>

	<!-- 편집기 -->
	<div bind:this={editorEl} class="repl-editor min-h-0 flex-1 overflow-auto text-[13px]"></div>

	<!-- 미리보기 -->
	<div class="relative flex min-h-0 flex-1 flex-col border-t border-zinc-200 dark:border-zinc-800">
		<div
			class="flex h-8 shrink-0 items-center gap-2 border-b border-zinc-200 px-3 text-xs text-zinc-500 dark:border-zinc-800"
		>
			<span class="font-medium">미리보기</span>
			{#if compiling}<span aria-live="polite">컴파일 중…</span>{/if}
		</div>
		<iframe
			title="미리보기"
			sandbox="allow-scripts allow-modals allow-forms allow-popups"
			{srcdoc}
			class="min-h-0 w-full flex-1 bg-white dark:bg-zinc-900"
		></iframe>

		{#if error}
			<div
				class="absolute inset-x-0 bottom-0 max-h-[60%] overflow-auto border-t border-red-300 bg-red-50 px-3 py-2 font-mono text-xs whitespace-pre-wrap text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
				role="alert"
			>
				{#if error.file}<strong>{label(error.file)}{error.line ? `:${error.line}` : ''}</strong>
				{/if}{error.message}
			</div>
		{:else if logs.length}
			<details
				class="max-h-40 shrink-0 overflow-auto border-t border-zinc-200 font-mono text-xs dark:border-zinc-800"
				open
			>
				<summary class="cursor-pointer px-3 py-1 text-zinc-500">콘솔 ({logs.length})</summary>
				{#each logs as log, i (i)}
					<pre
						class={[
							'border-t border-zinc-100 px-3 py-1 whitespace-pre-wrap dark:border-zinc-900',
							log.level === 'error' && 'text-red-600',
							log.level === 'warn' && 'text-amber-600'
						]}>{log.text}</pre>
				{/each}
			</details>
		{/if}
	</div>
</div>

<style>
	.repl-editor :global(.cm-editor) {
		height: 100%;
	}
	.repl-editor :global(.cm-scroller) {
		font-family: var(--font-mono);
	}
</style>
