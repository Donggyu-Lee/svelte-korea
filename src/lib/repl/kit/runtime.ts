/**
 * SvelteKit 튜토리얼용 브라우저 안 Node 런타임 (Vivari)
 *
 * 페이지에 하나만 띄우고 레슨 사이에서 재사용한다.
 * - 처음 한 번: 부팅 → 프로젝트 쓰기 → npm install (모든 레슨이 같은 package.json 을 쓴다)
 * - 레슨이 바뀌면: 달라진 파일만 쓰고 dev 서버를 다시 띄운다
 * - 편집하면: 달라진 파일만 쓴다 (Vite 가 HMR 로 반영)
 *
 * 작업은 한 줄로 세워서 차례로 처리한다 (빠르게 레슨을 넘겨도 꼬이지 않도록).
 */
import type { Vivari, VivariProcess } from '@vivari/core';

export interface ProjectFile {
	name: string;
	/** 텍스트, 또는 바이너리면 data URL */
	contents: string;
	binary?: boolean;
}

export type Phase = 'boot' | 'install' | 'start' | 'ready' | 'error';

const ROOT = '/app';

// 브라우저 기본 Response 는 Set-Cookie 헤더를 지워서 SvelteKit 쿠키(폼 액션 등)가 동작하지 않는다.
// dev 서버에서만 undici 구현으로 바꿔 끼운다.
const UNDICI_PATCH = `// [svelte-korea] 브라우저 안 Node 에서 쿠키가 동작하도록 (튜토리얼 내용과 무관)
import { Response, Headers, Request, FormData } from 'undici';
Object.assign(globalThis, { Response, Headers, Request, FormData });
`;

let vivari: Vivari | undefined;
let booting: Promise<Vivari> | undefined;
let installedPackage = '';
let dev: VivariProcess | undefined;
let port: number | undefined;
/** VM 에 써 둔 파일 (이름 → 내용) */
const written = new Map<string, string>();

let phase: Phase = 'boot';
let phaseDetail = '';
const phaseListeners = new Set<(phase: Phase, detail: string) => void>();
const logListeners = new Set<(chunk: string) => void>();

function setPhase(next: Phase, detail = '') {
	phase = next;
	phaseDetail = detail;
	for (const fn of phaseListeners) fn(phase, phaseDetail);
}

function log(chunk: string) {
	for (const fn of logListeners) fn(chunk);
}

/** 진행 단계 구독 (지금 단계를 바로 한 번 알려준다) */
export function onPhase(fn: (phase: Phase, detail: string) => void) {
	phaseListeners.add(fn);
	fn(phase, phaseDetail);
	return () => void phaseListeners.delete(fn);
}

/** npm / dev 서버 출력 구독 */
export function onLog(fn: (chunk: string) => void) {
	logListeners.add(fn);
	return () => void logListeners.delete(fn);
}

let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(task: () => Promise<T>): Promise<T> {
	const result = queue.then(task, task);
	queue = result.catch(() => {});
	return result;
}

function boot(): Promise<Vivari> {
	booting ??= (async () => {
		setPhase('boot');
		const { Vivari } = await import('@vivari/core');
		vivari = await Vivari.boot();
		return vivari;
	})();
	booting.catch((e: unknown) => {
		booting = undefined;
		setPhase('error', e instanceof Error ? e.message : String(e));
	});
	return booting;
}

/** 미리보기 iframe 에 HMR 연결을 붙인다. 떼어 내는 함수를 돌려준다 */
export async function attachPreview(iframe: HTMLIFrameElement) {
	const v = await boot();
	return v.attachPreview(iframe);
}

export function previewUrl(path: string) {
	return vivari && port ? vivari.previewUrl(port, path) : undefined;
}

/** iframe 주소에서 미리보기 접두어(/preview/<port>)를 뗀 앱 경로 */
export function appPath(href: string) {
	const url = new URL(href);
	return url.pathname.replace(/^.*?\/preview\/\d+/, '') + url.search + url.hash || '/';
}

function prepare(files: ProjectFile[]) {
	const out = new Map(files.map((f) => [f.name, f]));
	const pkg = out.get('package.json');
	if (pkg) {
		const json = JSON.parse(pkg.contents) as { devDependencies?: Record<string, string> };
		json.devDependencies = { ...json.devDependencies, undici: '^7.16.0' };
		out.set('package.json', { name: 'package.json', contents: JSON.stringify(json, null, '\t') });
	}
	const config = out.get('vite.config.js');
	if (config) {
		out.set('vite.config.js', { name: 'vite.config.js', contents: UNDICI_PATCH + config.contents });
	}
	return out;
}

function bytes(file: ProjectFile): string | Uint8Array {
	if (!file.binary) return file.contents;
	const base64 = file.contents.slice(file.contents.indexOf(',') + 1);
	return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

/** 달라진 파일만 쓰고, 없어진 파일은 지운다 */
async function syncFiles(v: Vivari, files: Map<string, ProjectFile>) {
	for (const name of [...written.keys()]) {
		if (!files.has(name)) {
			await v.fs.rm(`${ROOT}/${name}`, { force: true });
			written.delete(name);
		}
	}
	for (const [name, file] of files) {
		if (written.get(name) === file.contents) continue;
		await v.fs.writeFile(`${ROOT}/${name}`, bytes(file));
		written.set(name, file.contents);
	}
}

async function stopDev() {
	if (!dev) return;
	dev.kill();
	await dev.exit;
	dev = undefined;
	port = undefined;
}

async function pipe(proc: VivariProcess) {
	for await (const chunk of proc.output) log(chunk);
}

/**
 * 레슨 프로젝트를 띄운다. dev 서버가 응답할 준비가 되면 끝난다.
 * 같은 레슨의 다른 버전(정답 등)으로 바꿀 때는 sync 를 쓴다.
 */
export function loadProject(files: ProjectFile[]) {
	return enqueue(async () => {
		const v = await boot();
		const prepared = prepare(files);
		const pkg = prepared.get('package.json')?.contents ?? '';

		await stopDev();
		await syncFiles(v, prepared);

		if (pkg !== installedPackage) {
			setPhase('install');
			log('\n$ npm install\n');
			const install = await v.spawn('npm', ['install', '--no-audit', '--no-fund'], { cwd: ROOT });
			void pipe(install);
			const code = await install.exit;
			if (code !== 0) {
				setPhase('error', `npm install 이 실패했습니다 (exit ${code})`);
				throw new Error('npm install failed');
			}
			installedPackage = pkg;
		}

		setPhase('start');
		log('\n$ npm run dev\n');
		const ready = v.once('server-ready');
		dev = await v.spawn('npm', ['run', 'dev'], { cwd: ROOT });
		void pipe(dev);
		const result = await Promise.race([
			ready,
			new Promise<null>((r) => setTimeout(() => r(null), 90_000))
		]);
		if (!result) {
			setPhase('error', 'dev 서버가 시간 안에 뜨지 않았습니다');
			throw new Error('dev server timeout');
		}
		port = result[0];
		setPhase('ready');
	});
}

/** 편집한 내용을 VM 에 반영한다 (dev 서버는 그대로, Vite 가 HMR 로 반영) */
export function syncProject(files: ProjectFile[]) {
	return enqueue(async () => {
		if (!vivari) return;
		await syncFiles(vivari, prepare(files));
	});
}
