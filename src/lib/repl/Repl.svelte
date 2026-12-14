<!--
	튜토리얼 편집기 (Svelte 파트)
	- 왼쪽 탭에서 파일을 고르고 CodeMirror 로 편집한다
	- 자동 실행이 켜져 있으면 입력이 멈출 때마다 워커에서 컴파일해 아래 iframe 에 반영한다
	  (꺼져 있으면 [실행] 버튼이나 ⌘/Ctrl+Enter 로만)
	- 컴파일 에러는 입력을 잠시 멈춘 뒤에만 한 줄로 보여준다 (치는 동안 깜빡이지 않도록)
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import CodeEditor from './CodeEditor.svelte';
	import EditorToolbar from './EditorToolbar.svelte';
	import { previewDocument } from './runner.ts';
	import { autoRun } from './settings.svelte.ts';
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
	let version = $state(0);

	let srcdoc = $state('');
	/** 마지막으로 성공한 번들 (테마가 바뀌면 다시 컴파일하지 않고 문서만 새로 만든다) */
	let lastCode = '';
	let error = $state<{ message: string; file?: string; line?: number } | null>(null);
	/** 에러를 화면에 보여줄지 (입력을 멈춘 뒤에만) */
	let errorShown = $state(false);
	let errorOpen = $state(false);
	let logs = $state<{ level: string; text: string }[]>([]);
	let compiling = $state(false);
	let dark = false;

	/** 마지막으로 실행한 코드와 지금 코드가 다른지 */
	const snapshot = $derived(JSON.stringify([...files]));
	let ranSnapshot = $state('');
	const dirty = $derived(snapshot !== ranSnapshot);

	/** 시작 코드 / 정답으로 되돌린다 */
	function select(name: string) {
		selected = name;
	}

	// 파일 만들기·지우기 (App.svelte 는 진입점이라 지울 수 없다)
	const ENTRY = 'src/lib/App.svelte';
	const NEW_FILE_HINT = 'Thing.svelte';
	const canDelete = (name: string) => name !== ENTRY;

	function create(path: string) {
		const name = path.startsWith('src/') ? path : `src/lib/${path}`;
		if (!files.has(name)) files.set(name, '');
		selected = name;
	}

	function remove(name: string) {
		files.delete(name);
		if (selected === name) selected = files.has(ENTRY) ? ENTRY : [...files.keys()][0];
	}

	function reset(toSolution: boolean) {
		files.clear();
		for (const [name, contents] of startEntries()) files.set(name, contents);
		if (toSolution) for (const f of solution) files.set(f.name, f.contents);
		solved = toSolution;
		if (!files.has(selected)) selected = [...files.keys()][0];
		version++;
		run();
	}

	// 컴파일
	let worker: Worker | undefined;
	let requestId = 0;
	let timer: ReturnType<typeof setTimeout>;
	let errorTimer: ReturnType<typeof setTimeout>;
	let lastEdit = 0;
	/** 입력을 멈추고 이만큼 지나야 에러를 보여준다 */
	const ERROR_DELAY = 1200;

	function run() {
		clearTimeout(timer);
		if (!worker) return;
		compiling = true;
		ranSnapshot = snapshot;
		const request: CompileRequest = {
			id: ++requestId,
			files: [...hidden, ...[...files].map(([name, contents]) => ({ name, contents }))]
		};
		worker.postMessage(request);
	}

	function showError(immediate: boolean) {
		clearTimeout(errorTimer);
		const wait = immediate ? 0 : Math.max(0, ERROR_DELAY - (Date.now() - lastEdit));
		errorTimer = setTimeout(() => (errorShown = true), wait);
	}

	// 코드가 바뀔 때마다: 보이던 에러는 숨기고, 자동 실행이면 잠시 뒤 컴파일
	$effect(() => {
		void snapshot;
		lastEdit = Date.now();
		clearTimeout(errorTimer);
		errorShown = false;
		if (autoRun.current) {
			clearTimeout(timer);
			timer = setTimeout(run, 300);
		}
	});

	onMount(() => {
		const root = document.documentElement;
		dark = root.classList.contains('dark');
		// 사이트 테마가 바뀌면 미리보기도 따라간다
		const observer = new MutationObserver(() => {
			const next = root.classList.contains('dark');
			if (next === dark) return;
			dark = next;
			if (lastCode) srcdoc = previewDocument(lastCode, baseCss, dark);
		});
		observer.observe(root, { attributes: true, attributeFilter: ['class'] });

		worker = new Worker(new URL('./compiler.worker.ts', import.meta.url), { type: 'module' });
		worker.addEventListener('message', (event: MessageEvent<CompileResponse>) => {
			if (event.data.id !== requestId) return; // 오래된 결과는 버린다
			compiling = false;
			if (event.data.error) {
				error = event.data.error;
				errorOpen = false;
				// 자동 실행 중이면 입력을 멈춘 뒤에, 직접 실행했으면 바로
				showError(!autoRun.current);
			} else {
				error = null;
				errorShown = false;
				logs = [];
				lastCode = event.data.code;
				srcdoc = previewDocument(lastCode, baseCss, dark);
			}
		});
		run();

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
			clearTimeout(timer);
			clearTimeout(errorTimer);
		};
	});

	function label(name: string) {
		return name.replace(/^src\/lib\//, '');
	}
</script>

<div
	class="flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
>
	<EditorToolbar
		names={[...files.keys()]}
		{selected}
		{label}
		{dirty}
		hasSolution={solution.length > 0}
		{solved}
		onselect={select}
		onrun={run}
		onsolution={reset}
		oncreate={create}
		ondelete={remove}
		{canDelete}
		newFileHint={NEW_FILE_HINT}
	/>

	<CodeEditor {files} {selected} {version} onrun={run} />

	<!-- 미리보기 -->
	<div class="relative flex min-h-0 flex-1 flex-col border-t border-zinc-200 dark:border-zinc-800">
		<div
			class="flex h-8 shrink-0 items-center gap-2 border-b border-zinc-200 px-3 text-xs text-zinc-500 dark:border-zinc-800"
		>
			<span class="font-medium">미리보기</span>
			{#if compiling}<span aria-live="polite">컴파일 중…</span>
			{:else if !autoRun.current && dirty}<span>
					바뀐 코드가 아직 실행되지 않았어요 · ⌘/Ctrl+Enter
				</span>{/if}
		</div>
		<iframe
			title="미리보기"
			sandbox="allow-scripts allow-modals allow-forms allow-popups"
			{srcdoc}
			class="min-h-0 w-full flex-1 bg-white dark:bg-zinc-900"
		></iframe>

		{#if error && errorShown}
			<!-- 한 줄로 보여주고, 누르면 전체 메시지를 펼친다 -->
			<div
				class="shrink-0 border-t border-red-300 bg-red-50 font-mono text-xs text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
				role="alert"
			>
				<button
					type="button"
					onclick={() => (errorOpen = !errorOpen)}
					aria-expanded={errorOpen}
					class="flex w-full items-center gap-2 px-3 py-1.5 text-left"
				>
					<span aria-hidden="true">{errorOpen ? '▾' : '▸'}</span>
					{#if error.file}<strong class="shrink-0">
							{label(error.file)}{error.line ? `:${error.line}` : ''}
						</strong>{/if}
					<span class="truncate">{error.message.split('\n')[0]}</span>
				</button>
				{#if errorOpen}
					<pre class="max-h-48 overflow-auto px-3 pb-2 whitespace-pre-wrap">{error.message}</pre>
				{/if}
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
