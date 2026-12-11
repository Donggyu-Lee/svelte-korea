/**
 * 미리보기 iframe 문서 (srcdoc)
 *
 * sandbox="allow-scripts" 로만 열어서 사이트와 origin 을 공유하지 않는다.
 * console 출력과 에러는 postMessage 로 부모에게 넘긴다.
 */
export function previewDocument(code: string, css: string, dark: boolean) {
	const bridge = `
		const send = (type, args) => {
			try {
				parent.postMessage({ source: 'repl-preview', type, args: args.map(format) }, '*');
			} catch {}
		};
		function format(value) {
			if (value instanceof Error) return value.stack || value.message;
			if (typeof value === 'string') return value;
			try { return JSON.stringify(value, null, 2) ?? String(value); } catch { return String(value); }
		}
		for (const level of ['log', 'info', 'warn', 'error']) {
			const original = console[level];
			console[level] = (...args) => { send(level, args); original.apply(console, args); };
		}
		addEventListener('error', (e) => send('error', [e.error ?? e.message]));
		addEventListener('unhandledrejection', (e) => send('error', [e.reason]));
	`;
	// </script> 가 코드 안에 있어도 태그가 끝나지 않도록
	const safe = (s: string) => s.replace(/<\/(script)/gi, '<\\/$1');

	return `<!doctype html>
<html lang="ko" class="${dark ? 'dark' : 'light'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${css.replace(/<\/(style)/gi, '<\\/$1')}</style>
<script>${safe(bridge)}</script>
</head>
<body>
<script type="module">${safe(code)}</script>
</body>
</html>`;
}
