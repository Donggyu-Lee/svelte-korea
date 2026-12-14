<!--
	CodeMirror 편집기 (튜토리얼 편집기 공용)
	- files 의 selected 파일을 보여주고, 고치면 files 에 바로 반영한다
	- 파일별로 커서·실행 취소 기록을 따로 기억한다
	- files 를 밖에서 통째로 바꿨으면 version 을 올려 편집기 상태를 버린다
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import type { SvelteMap } from 'svelte/reactivity';
	import { EditorState, Compartment, Prec } from '@codemirror/state';
	import { EditorView, keymap } from '@codemirror/view';
	import { indentWithTab } from '@codemirror/commands';
	import { basicSetup } from 'codemirror';
	import { javascript } from '@codemirror/lang-javascript';
	import { css as cssLang } from '@codemirror/lang-css';
	import { html } from '@codemirror/lang-html';
	import { svelte } from '@replit/codemirror-lang-svelte';
	import { oneDark } from '@codemirror/theme-one-dark';

	interface Props {
		files: SvelteMap<string, string>;
		selected: string;
		/** ⌘/Ctrl+Enter */
		onrun?: () => void;
		/** files 를 밖에서 통째로 바꿨으면 올린다 (편집기 상태를 버리고 다시 읽는다) */
		version?: number;
	}

	let { files, selected, onrun, version = 0 }: Props = $props();

	let editorEl = $state<HTMLDivElement>();
	let view: EditorView | undefined;
	// 파일별 편집기 상태. 화면과 무관한 캐시라 반응형일 필요가 없다
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const states = new Map<string, EditorState>();
	const theme = new Compartment();
	let dark = false;

	function language(name: string) {
		if (name.endsWith('.svelte')) return svelte();
		if (name.endsWith('.css')) return cssLang();
		if (name.endsWith('.html') || name.endsWith('.svg')) return html();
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
					// 기본 키맵의 Mod-Enter(빈 줄 삽입)보다 먼저
					Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => (onrun?.(), true) }])),
					EditorState.tabSize.of(2),
					language(name),
					theme.of(dark ? oneDark : []),
					EditorView.updateListener.of((update) => {
						if (!update.docChanged || !name) return;
						states.set(name, update.state);
						files.set(name, update.state.doc.toString());
					})
				]
			});
			states.set(name, s);
		}
		return s;
	}

	$effect(() => {
		void version;
		untrack(() => {
			states.clear();
			view?.setState(stateFor(selected));
		});
	});

	// 다른 파일을 고르면 그 파일의 상태로 바꾼다
	$effect(() => {
		const name = selected;
		untrack(() => view?.setState(stateFor(name)));
	});

	onMount(() => {
		const root = document.documentElement;
		dark = root.classList.contains('dark');
		view = new EditorView({ state: stateFor(selected), parent: editorEl });

		// 사이트 테마가 바뀌면 편집기도 따라간다
		const observer = new MutationObserver(() => {
			const next = root.classList.contains('dark');
			if (next === dark) return;
			dark = next;
			view?.dispatch({ effects: theme.reconfigure(dark ? oneDark : []) });
			states.clear();
			if (view) states.set(selected, view.state);
		});
		observer.observe(root, { attributes: true, attributeFilter: ['class'] });

		return () => {
			observer.disconnect();
			view?.destroy();
		};
	});
</script>

<div bind:this={editorEl} class="repl-editor min-h-0 flex-1 overflow-auto text-[13px]"></div>

<style>
	.repl-editor :global(.cm-editor) {
		height: 100%;
	}
	.repl-editor :global(.cm-scroller) {
		font-family: var(--font-mono);
	}
</style>
