/**
 * 원문 문서 동기화
 *
 * sveltejs/svelte, sveltejs/kit 저장소의 documentation/docs를 받아
 * upstream/<name>/ 에 복사하고 upstream/manifest.json 을 갱신한다.
 *
 * 사용법: npm run sync [-- svelte|kit]
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
	MANIFEST_PATH,
	ROOT,
	SOURCES,
	UPSTREAM_DIR,
	hashContent,
	toPosix,
	type Manifest,
	type Source
} from './lib.ts';

const CACHE_DIR = path.join(ROOT, '.cache', 'repos');

function git(cwd: string, ...args: string[]): string {
	return execFileSync('git', args, {
		cwd,
		encoding: 'utf8',
		stdio: ['ignore', 'pipe', 'pipe']
	}).trim();
}

/** blobless + sparse clone으로 문서 폴더만 받는다. 이미 있으면 최신으로 갱신. */
function fetchSource(source: Source): string {
	const dir = path.join(CACHE_DIR, source.name);
	if (!fs.existsSync(path.join(dir, '.git'))) {
		fs.mkdirSync(CACHE_DIR, { recursive: true });
		console.log(`[${source.name}] clone ${source.repo}`);
		execFileSync(
			'git',
			[
				'clone',
				'--quiet',
				'--depth=1',
				'--filter=blob:none',
				'--sparse',
				`--branch=${source.branch}`,
				source.repo,
				dir
			],
			{ stdio: 'inherit' }
		);
		git(dir, 'sparse-checkout', 'set', source.docsPath);
	} else {
		console.log(`[${source.name}] fetch ${source.branch}`);
		git(dir, 'sparse-checkout', 'set', source.docsPath);
		git(dir, 'fetch', '--quiet', '--depth=1', 'origin', source.branch);
		git(dir, 'reset', '--quiet', '--hard', 'FETCH_HEAD');
	}
	return dir;
}

function listFiles(dir: string): string[] {
	return fs
		.readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((d) => d.isFile())
		.map((d) => toPosix(path.relative(dir, path.join(d.parentPath, d.name))))
		.sort();
}

function readManifest(): Manifest {
	if (!fs.existsSync(MANIFEST_PATH)) return { sources: {}, files: {} };
	return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as Manifest;
}

function syncSource(source: Source, manifest: Manifest) {
	const repoDir = fetchSource(source);
	const srcDocs = path.join(repoDir, source.docsPath);
	const destDocs = path.join(UPSTREAM_DIR, source.name);

	const commit = git(repoDir, 'rev-parse', 'HEAD');
	const committedAt = git(repoDir, 'log', '-1', '--format=%cI');

	// 이전 상태 (변경 리포트용)
	const prefix = `${source.name}/`;
	const before = new Map(
		Object.entries(manifest.files)
			.filter(([key]) => key.startsWith(prefix))
			.map(([key, v]) => [key, v.hash])
	);

	fs.rmSync(destDocs, { recursive: true, force: true });
	fs.cpSync(srcDocs, destDocs, { recursive: true });

	for (const key of before.keys()) delete manifest.files[key];

	const added: string[] = [];
	const changed: string[] = [];
	for (const rel of listFiles(destDocs)) {
		const key = prefix + rel;
		const hash = hashContent(fs.readFileSync(path.join(destDocs, rel)));
		manifest.files[key] = { hash };
		const prev = before.get(key);
		if (prev === undefined) added.push(key);
		else if (prev !== hash) changed.push(key);
		before.delete(key);
	}
	const removed = [...before.keys()];

	manifest.sources[source.name] = {
		repo: source.repo,
		branch: source.branch,
		commit,
		committedAt
	};

	console.log(
		`[${source.name}] ${commit.slice(0, 7)} (${committedAt}) — ` +
			`추가 ${added.length}, 변경 ${changed.length}, 삭제 ${removed.length}`
	);
	for (const [label, list] of [
		['+', added],
		['~', changed],
		['-', removed]
	] as const) {
		// 첫 동기화 때 추가 목록이 너무 길면 생략
		if (label === '+' && list.length > 20) continue;
		for (const f of list) console.log(`  ${label} ${f}`);
	}
}

function main() {
	const only = process.argv.slice(2);
	const targets = only.length ? SOURCES.filter((s) => only.includes(s.name)) : SOURCES;
	if (only.length && targets.length !== only.length) {
		console.error(
			`알 수 없는 소스: ${only.join(', ')} (가능: ${SOURCES.map((s) => s.name).join(', ')})`
		);
		process.exit(1);
	}

	const manifest = readManifest();
	for (const source of targets) syncSource(source, manifest);

	// 키 정렬해서 diff가 안정적이도록
	const sorted: Manifest = {
		sources: Object.fromEntries(
			Object.entries(manifest.sources).sort(([a], [b]) => a.localeCompare(b))
		),
		files: Object.fromEntries(Object.entries(manifest.files).sort(([a], [b]) => a.localeCompare(b)))
	};
	fs.mkdirSync(UPSTREAM_DIR, { recursive: true });
	fs.writeFileSync(MANIFEST_PATH, JSON.stringify(sorted, null, '\t') + '\n');
	console.log(`\nmanifest 갱신: ${path.relative(ROOT, MANIFEST_PATH)}`);
	console.log('번역 현황 확인: npm run i18n:status');
}

main();
