<!--
	튜토리얼 편집기 (SvelteKit 파트)
	- 브라우저 안 Node(Vivari)에서 레슨 프로젝트의 Vite dev 서버를 띄우고 iframe 으로 보여준다
	- 편집한 파일은 VM 에 써서 Vite HMR 로 반영한다 (자동 실행 설정은 Svelte 파트와 같다)
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteMap, SvelteSet } from 'svelte/reactivity';
	import CodeEditor from './CodeEditor.svelte';
	import EditorToolbar from './EditorToolbar.svelte';
	import { autoRun } from './settings.svelte.ts';
	import type { ReplFile } from './types.ts';
	import type { Phase, ProjectFile } from './kit/runtime.ts';

	interface Props {
		/** 편집기에 보이는 파일 (레슨이 다루는 파일) */
		start: ReplFile[];
		/** 정답에서 바뀌는 파일 */
		solution: ReplFile[];
		/** 프로젝트 전체 (package.json·설정 파일 포함) */
		project: { start: ProjectFile[]; solved: ProjectFile[] };
		/** 미리보기에서 처음 열 경로 */
		path: string;
		focus?: string;
	}

	let { start, solution, project, path, focus }: Props = $props();

	const startEntries = () => start.map((f) => [f.name, f.contents] as const);
	const files = new SvelteMap<string, string>(startEntries());
	const firstFile = () => (start.some((f) => f.name === focus) ? focus! : start[0]?.name);
	let selected = $state(firstFile());
	let solved = $state(false);
	let version = $state(0);

	let runtime: typeof import('./kit/runtime.ts') | undefined;
	let iframe = $state<HTMLIFrameElement>();
	let phase = $state<Phase>('boot');
	let phaseDetail = $state('');
	let isolated = $state(true);
	// 컴포넌트는 레슨마다 새로 만들어진다
	// svelte-ignore state_referenced_locally
	let address = $state(path);
	let log = $state('');
	let logOpen = $state(false);

	/** 편집기에서 지운 프로젝트 파일 */
	const removed = new SvelteSet<string>();
	const snapshot = $derived(JSON.stringify([[...files], [...removed]]));
	let ranSnapshot = $state('');
	const dirty = $derived(snapshot !== ranSnapshot);

	/** 실행할 프로젝트: 시작(또는 정답) 프로젝트 위에 편집한 파일을 덮는다 */
	function currentProject(): ProjectFile[] {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity -- 계산용 임시 Map
		const base = new Map((solved ? project.solved : project.start).map((f) => [f.name, f]));
		for (const name of removed) base.delete(name);
		for (const [name, contents] of files) base.set(name, { name, contents });
		return [...base.values()];
	}

	function run() {
		clearTimeout(timer);
		// 준비 중이면 미뤄 둔다 (준비가 끝나면 다시 부른다)
		if (phase !== 'ready' || !runtime) return;
		ranSnapshot = snapshot;
		void runtime.syncProject(currentProject());
	}

	function select(name: string) {
		selected = name;
	}

	// 파일 만들기·지우기. 'routes/about/+page.svelte' 처럼 쓰면 src/ 아래로 본다
	const NEW_FILE_HINT = 'routes/about/+page.svelte';
	const canDelete = () => true;

	function create(path: string) {
		const name = /^(src|static)\//.test(path) || !path.includes('/') ? path : `src/${path}`;
		removed.delete(name);
		if (!files.has(name)) files.set(name, '');
		selected = name;
	}

	function remove(name: string) {
		files.delete(name);
		removed.add(name);
		if (selected === name) selected = [...files.keys()][0] ?? '';
	}

	function reset(toSolution: boolean) {
		files.clear();
		removed.clear();
		// 정답에서 지워지는 파일(폴더 이동 등)은 편집기에서도 뺀다
		const solvedNames = new Set(project.solved.map((f) => f.name));
		for (const [name, contents] of startEntries()) {
			if (!toSolution || solvedNames.has(name)) files.set(name, contents);
		}
		if (toSolution) for (const f of solution) files.set(f.name, f.contents);
		solved = toSolution;
		if (!files.has(selected)) selected = [...files.keys()][0];
		version++;
		run();
	}

	let timer: ReturnType<typeof setTimeout>;
	$effect(() => {
		void snapshot;
		if (autoRun.current) {
			clearTimeout(timer);
			timer = setTimeout(run, 400);
		}
	});

	function navigate(to: string) {
		const url = runtime?.previewUrl(to.startsWith('/') ? to : `/${to}`);
		if (url && iframe) iframe.src = url;
	}

	function reload() {
		try {
			iframe?.contentWindow?.location.reload();
		} catch {
			navigate(address);
		}
	}

	const MESSAGES: Record<Phase, string> = {
		boot: '브라우저 안에서 Node 실행 환경을 켜는 중…',
		install: '패키지를 설치하는 중… (처음 한 번만, 보통 20~40초)',
		start: 'dev 서버를 시작하는 중…',
		ready: '',
		error: '실행 환경에서 문제가 생겼어요'
	};

	onMount(() => {
		isolated = crossOriginIsolated;
		if (!isolated) return;

		let destroyed = false;
		const cleanups: (() => void)[] = [];
		void (async () => {
			runtime = await import('./kit/runtime.ts');
			if (destroyed) return;
			cleanups.push(
				runtime.onPhase((p, detail) => {
					phase = p;
					phaseDetail = detail;
				}),
				runtime.onLog((chunk) => {
					// ANSI 색 코드 제거, 마지막 2만 자만
					// eslint-disable-next-line no-control-regex
					log = (log + chunk.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '')).slice(-20_000);
				})
			);
			const detach = await runtime.attachPreview(iframe!);
			if (destroyed) return detach();
			cleanups.push(detach);

			ranSnapshot = snapshot;
			await runtime.loadProject(currentProject());
			if (destroyed) return;
			navigate(path);
			// 준비하는 동안 고친 내용
			if (dirty && autoRun.current) run();
		})().catch(() => {
			// 단계와 메시지는 onPhase 로 이미 받았다
		});

		// iframe 안에서 링크를 따라가면 주소 표시줄도 따라간다 (같은 origin 이라 읽을 수 있다)
		const poll = setInterval(() => {
			try {
				const href = iframe?.contentWindow?.location.href;
				if (
					href &&
					href.includes('/preview/') &&
					runtime &&
					document.activeElement?.id !== 'kit-address'
				) {
					address = runtime.appPath(href);
				}
			} catch {
				// 아직 로드 전
			}
		}, 500);

		return () => {
			destroyed = true;
			clearInterval(poll);
			clearTimeout(timer);
			for (const fn of cleanups) fn();
		};
	});

	function label(name: string) {
		return name.replace(/^src\//, '');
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
		<form
			class="flex h-9 shrink-0 items-center gap-1 border-b border-zinc-200 px-2 dark:border-zinc-800"
			onsubmit={(e) => {
				e.preventDefault();
				navigate(address);
			}}
		>
			<button
				type="button"
				onclick={reload}
				disabled={phase !== 'ready'}
				class="rounded px-1.5 py-0.5 text-sm text-zinc-500 hover:text-zinc-900 disabled:opacity-40 dark:hover:text-zinc-100"
				title="새로고침"
				aria-label="미리보기 새로고침"
			>
				↻
			</button>
			<label for="kit-address" class="sr-only">미리보기 주소</label>
			<input
				id="kit-address"
				bind:value={address}
				disabled={phase !== 'ready'}
				spellcheck="false"
				autocomplete="off"
				class="min-w-0 flex-1 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
			/>
			{#if !autoRun.current && dirty}
				<span class="shrink-0 text-xs text-zinc-500">실행 전 · ⌘/Ctrl+Enter</span>
			{/if}
		</form>

		<iframe
			bind:this={iframe}
			title="미리보기"
			class="min-h-0 w-full flex-1 bg-white dark:bg-zinc-900"
		></iframe>

		{#if !isolated}
			<div
				class="absolute inset-0 top-9 flex items-center justify-center bg-white p-6 text-center text-sm dark:bg-zinc-950"
			>
				<div>
					<p>이 브라우저에서는 SvelteKit 실행 환경을 켤 수 없어요.</p>
					<button
						type="button"
						onclick={() => location.reload()}
						class="mt-3 rounded-md border border-zinc-300 px-3 py-1 text-xs hover:border-orange-500 dark:border-zinc-700"
					>
						새로고침
					</button>
				</div>
			</div>
		{:else if phase !== 'ready'}
			<div
				class="absolute inset-0 top-9 flex items-center justify-center bg-white/90 p-6 text-center text-sm dark:bg-zinc-950/90"
				aria-live="polite"
			>
				<div class="max-w-sm">
					{#if phase !== 'error'}
						<div
							class="mx-auto mb-3 size-5 animate-spin rounded-full border-2 border-zinc-300 border-t-orange-600"
							aria-hidden="true"
						></div>
					{/if}
					<p class={phase === 'error' ? 'text-red-600 dark:text-red-400' : ''}>{MESSAGES[phase]}</p>
					{#if phaseDetail}<p class="mt-1 font-mono text-xs text-zinc-500">{phaseDetail}</p>{/if}
				</div>
			</div>
		{/if}

		<details
			bind:open={logOpen}
			class="shrink-0 border-t border-zinc-200 font-mono text-xs dark:border-zinc-800"
		>
			<summary class="cursor-pointer px-3 py-1 text-zinc-500">터미널</summary>
			{#if logOpen}
				<pre
					class="max-h-48 overflow-auto px-3 pb-2 whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">{log}</pre>
			{/if}
		</details>
	</div>
</div>
