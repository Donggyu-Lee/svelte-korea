/**
 * 번역 현황 리포트
 *
 * upstream/manifest.json 의 원문 해시와 content/ko/ 번역본 frontmatter의
 * sourceHash 를 비교해서 문서별 상태를 분류한다.
 *
 *   missing   번역본 없음
 *   outdated  번역 이후 원문이 바뀜
 *   ok        최신
 *   orphan    번역본은 있는데 원문이 사라짐 (이동/삭제)
 *
 * 사용법: npm run i18n:status [-- --json] [-- --all]
 */
import fs from 'node:fs';
import path from 'node:path';
import { CONTENT_DIR, MANIFEST_PATH, readFrontmatter, toPosix, type Manifest } from './lib.ts';

type Status = 'missing' | 'outdated' | 'ok' | 'orphan';
interface Entry {
	file: string;
	status: Status;
	reviewed?: boolean;
}

const args = new Set(process.argv.slice(2));

if (!fs.existsSync(MANIFEST_PATH)) {
	console.error('upstream/manifest.json 이 없습니다. 먼저 npm run sync 를 실행하세요.');
	process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as Manifest;

const entries: Entry[] = [];
const docKeys = Object.keys(manifest.files).filter((k) => k.endsWith('.md'));

for (const key of docKeys) {
	const koPath = path.join(CONTENT_DIR, key);
	if (!fs.existsSync(koPath)) {
		entries.push({ file: key, status: 'missing' });
		continue;
	}
	const fm = readFrontmatter(fs.readFileSync(koPath, 'utf8'));
	entries.push({
		file: key,
		status: fm.sourceHash === manifest.files[key].hash ? 'ok' : 'outdated',
		reviewed: fm.status === 'reviewed'
	});
}

if (fs.existsSync(CONTENT_DIR)) {
	for (const d of fs.readdirSync(CONTENT_DIR, { recursive: true, withFileTypes: true })) {
		if (!d.isFile() || !d.name.endsWith('.md')) continue;
		const key = toPosix(path.relative(CONTENT_DIR, path.join(d.parentPath, d.name)));
		if (!manifest.files[key]) entries.push({ file: key, status: 'orphan' });
	}
}

if (args.has('--json')) {
	console.log(JSON.stringify(entries, null, '\t'));
	process.exit(0);
}

for (const [name, src] of Object.entries(manifest.sources)) {
	const mine = entries.filter((e) => e.file.startsWith(`${name}/`));
	const count = (s: Status) => mine.filter((e) => e.status === s).length;
	const total = mine.filter((e) => e.status !== 'orphan').length;
	const translated = count('ok') + count('outdated');
	const pct = total ? ((translated / total) * 100).toFixed(1) : '0.0';
	console.log(`\n■ ${name} @ ${src.commit.slice(0, 7)} (${src.committedAt.slice(0, 10)})`);
	console.log(
		`  번역 ${translated}/${total} (${pct}%) · 최신 ${count('ok')} · 원문 변경 ${count('outdated')}` +
			` · 미번역 ${count('missing')} · 검수 완료 ${mine.filter((e) => e.reviewed).length}` +
			(count('orphan') ? ` · 원문 없음 ${count('orphan')}` : '')
	);
}

const show = (status: Status, label: string) => {
	const list = entries.filter((e) => e.status === status);
	if (!list.length) return;
	console.log(`\n[${label}]`);
	for (const e of list) console.log(`  ${e.file}`);
};
show('outdated', '원문이 바뀌어 재번역 필요');
show('orphan', '원문이 사라진 번역본');
if (args.has('--all')) show('missing', '미번역');
