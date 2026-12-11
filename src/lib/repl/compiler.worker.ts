/**
 * 튜토리얼 편집기용 컴파일 워커
 *
 * 레슨 파일(src/lib/*.svelte 등)을 Svelte 컴파일러로 컴파일하고 Rollup 으로 한 파일로 묶는다.
 * - 컴파일러는 사이트가 쓰는 svelte 버전을 그대로 번들한다
 * - svelte 런타임과 외부 패키지(marked, tippy.js 등)는 jsDelivr 에서 같은 버전으로 받는다
 *   (svelte.dev 튜토리얼과 같은 방식)
 */
import { rollup, type Plugin, type RollupCache } from '@rollup/browser';
import { compile, compileModule, VERSION } from 'svelte/compiler';
import type { CompileRequest, CompileResponse } from './types.ts';

const CDN = 'https://cdn.jsdelivr.net/npm';
/** package.json exports 조건 (브라우저 · 프로덕션 빌드) */
const CONDITIONS = new Set(['browser', 'production', 'import', 'module', 'default']);
const LESSON = 'lesson:';
const ENTRY = `${LESSON}__entry.js`;

interface PackageJson {
	name: string;
	version: string;
	exports?: unknown;
	imports?: Record<string, unknown>;
	module?: string;
	main?: string;
	dependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
}

const texts = new Map<string, Promise<string>>();
function fetchText(url: string): Promise<string> {
	let p = texts.get(url);
	if (!p) {
		p = fetch(url).then((r) => {
			if (!r.ok) throw new Error(`${url} 를 불러오지 못했습니다 (${r.status})`);
			return r.text();
		});
		p.catch(() => texts.delete(url));
		texts.set(url, p);
	}
	return p;
}

const packages = new Map<string, Promise<{ base: string; json: PackageJson }>>();
/** name@range 의 package.json 과 실제 버전 기준 URL */
function getPackage(name: string, range: string) {
	const key = `${name}@${range}`;
	let p = packages.get(key);
	if (!p) {
		p = fetchText(`${CDN}/${name}@${encodeURIComponent(range)}/package.json`).then((text) => {
			const json = JSON.parse(text) as PackageJson;
			return { base: `${CDN}/${name}@${json.version}/`, json };
		});
		packages.set(key, p);
	}
	return p;
}

/** exports / imports 필드에서 subpath 를 조건에 맞게 찾는다 (와일드카드 * 지원) */
function resolveConditions(target: unknown): string | undefined {
	if (typeof target === 'string') return target;
	if (Array.isArray(target)) {
		for (const t of target) {
			const r = resolveConditions(t);
			if (r) return r;
		}
		return undefined;
	}
	if (target && typeof target === 'object') {
		for (const [cond, value] of Object.entries(target)) {
			if (CONDITIONS.has(cond)) {
				const r = resolveConditions(value);
				if (r) return r;
			}
		}
	}
	return undefined;
}

function resolveMap(map: unknown, subpath: string): string | undefined {
	if (typeof map === 'string' || Array.isArray(map))
		return subpath === '.' ? resolveConditions(map) : undefined;
	if (!map || typeof map !== 'object') return undefined;
	const entries = Object.entries(map);
	// 조건 객체가 바로 온 경우 ("exports": { "import": ..., "default": ... })
	if (!entries.some(([k]) => k.startsWith('.') || k.startsWith('#'))) {
		return subpath === '.' ? resolveConditions(map) : undefined;
	}
	const exact = (map as Record<string, unknown>)[subpath];
	if (exact !== undefined) return resolveConditions(exact);
	for (const [pattern, value] of entries) {
		const star = pattern.indexOf('*');
		if (star === -1) continue;
		const [pre, post] = [pattern.slice(0, star), pattern.slice(star + 1)];
		if (subpath.startsWith(pre) && subpath.endsWith(post)) {
			const middle = subpath.slice(pre.length, subpath.length - post.length);
			return resolveConditions(value)?.replaceAll('*', middle);
		}
	}
	return undefined;
}

function parseBare(source: string) {
	const parts = source.split('/');
	const name = source.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
	const rest = source.slice(name.length);
	return { name, subpath: rest ? `.${rest}` : '.' };
}

/** CDN URL 이 속한 패키지 (예: https://cdn.jsdelivr.net/npm/svelte@5.60.2/src/x.js → svelte@5.60.2) */
function packageOfUrl(url: string) {
	const m = /^https:\/\/cdn\.jsdelivr\.net\/npm\/((?:@[^/]+\/)?[^/@]+)@([^/]+)\//.exec(url);
	return m ? { name: m[1], version: m[2] } : undefined;
}

async function resolveBare(
	source: string,
	importer: string | undefined,
	lessonDeps: Record<string, string>
) {
	const { name, subpath } = parseBare(source);
	let range: string | undefined = name === 'svelte' ? VERSION : lessonDeps[name];
	const owner = importer && packageOfUrl(importer);
	if (!range && owner) {
		const { json } = await getPackage(owner.name, owner.version);
		range = json.dependencies?.[name] ?? json.peerDependencies?.[name];
	}
	const { base, json } = await getPackage(name, range ?? 'latest');
	const file =
		json.exports !== undefined
			? resolveMap(json.exports, subpath)
			: subpath === '.'
				? (json.module ?? json.main ?? 'index.js')
				: subpath;
	if (!file) throw new Error(`'${source}' 를 찾을 수 없습니다`);
	let url = new URL(file, base).href;
	if (!/\.[cm]?js$|\.css$|\.svelte$|\.json$/.test(url)) url += '.js';
	return url;
}

function lessonPlugin(files: Map<string, string>, lessonDeps: Record<string, string>): Plugin {
	const has = (p: string) => files.has(p);
	return {
		name: 'lesson',
		async resolveId(source, importer) {
			if (source === ENTRY) return ENTRY;

			// 레슨 파일끼리의 상대 경로 / #lib 별칭
			if (importer?.startsWith(LESSON) && (source.startsWith('.') || source.startsWith('#lib'))) {
				const from = importer.slice(LESSON.length);
				const path = source.startsWith('#lib')
					? `src/lib${source.slice(4)}`
					: new URL(source, `file:///${from}`).pathname.slice(1);
				for (const candidate of [path, `${path}.js`, `${path}/index.js`]) {
					if (has(candidate)) return LESSON + candidate;
				}
				throw new Error(`${from}: '${source}' 파일이 없습니다`);
			}

			// CDN 패키지 안의 상대 경로와 package.json imports(#...)
			if (importer?.startsWith('https://')) {
				if (source.startsWith('.') || source.startsWith('/')) return new URL(source, importer).href;
				if (source.startsWith('#')) {
					const owner = packageOfUrl(importer)!;
					const { base, json } = await getPackage(owner.name, owner.version);
					const file = resolveMap(json.imports, source);
					if (!file) throw new Error(`${owner.name}: '${source}' 를 찾을 수 없습니다`);
					return new URL(file, base).href;
				}
			}

			return resolveBare(source, importer, lessonDeps);
		},
		async load(id) {
			if (id === ENTRY) {
				return [
					`import { mount } from 'svelte';`,
					`import App from './src/lib/App.svelte';`,
					`mount(App, { target: document.body });`
				].join('\n');
			}
			if (id.startsWith(LESSON)) return files.get(id.slice(LESSON.length)) ?? null;
			return fetchText(id);
		},
		transform(code, id) {
			const filename = id.startsWith(LESSON) ? id.slice(LESSON.length) : id;
			if (id.endsWith('.svelte')) {
				const result = compile(code, { filename, generate: 'client', css: 'injected' });
				return { code: result.js.code, map: result.js.map };
			}
			if (/\.svelte\.(js|ts)$/.test(id)) {
				const result = compileModule(code, { filename, generate: 'client' });
				return { code: result.js.code, map: result.js.map };
			}
			if (id.endsWith('.css')) {
				return `const s = document.createElement('style'); s.textContent = ${JSON.stringify(code)}; document.head.append(s);`;
			}
			if (id.endsWith('.json')) return `export default ${code};`;
			// 이미지·오디오: 페이지가 data URL 로 넘겨준다
			if (/\.(png|jpe?g|webp|gif|mp3)$/.test(id)) return `export default ${JSON.stringify(code)};`;
			// Node 전용 값을 참조하는 패키지 (예: tippy.js 의 process.env.NODE_ENV)
			if (id.startsWith('https://') && code.includes('process.env.NODE_ENV')) {
				return code.replaceAll('process.env.NODE_ENV', '"production"');
			}
			return null;
		}
	};
}

let cache: RollupCache | undefined;

async function build({ files }: CompileRequest): Promise<string> {
	const map = new Map(files.map((f) => [f.name, f.contents]));
	if (!map.has('src/lib/App.svelte')) throw new Error('src/lib/App.svelte 가 없습니다');
	const pkg = map.get('package.json');
	const lessonDeps = pkg ? ((JSON.parse(pkg) as PackageJson).dependencies ?? {}) : {};

	const bundle = await rollup({
		input: ENTRY,
		cache,
		plugins: [lessonPlugin(map, lessonDeps)],
		onwarn() {}
	});
	cache = bundle.cache;
	const { output } = await bundle.generate({ format: 'esm' });
	return output[0].code;
}

async function handle(event: MessageEvent<CompileRequest>) {
	const { id } = event.data;
	let response: CompileResponse;
	try {
		response = { id, code: await build(event.data) };
	} catch (e) {
		const err = e as Error & {
			filename?: string;
			id?: string;
			start?: { line: number; column: number };
			loc?: { line: number; column: number; file?: string };
		};
		const file = err.filename ?? err.loc?.file ?? err.id;
		const line = err.start?.line ?? err.loc?.line;
		response = {
			id,
			error: {
				message: err.message,
				file: file?.startsWith(LESSON) ? file.slice(LESSON.length) : file,
				line
			}
		};
	}
	self.postMessage(response);
}

self.addEventListener('message', (event: MessageEvent<CompileRequest>) => void handle(event));
