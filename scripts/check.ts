/**
 * 번역본 구조 검증
 *
 * content/ko/ 의 번역본을 원문과 비교해 코드 블록·제목 앵커·링크·콜아웃이
 * 그대로인지 확인한다. 에러가 있으면 종료 코드 1.
 *
 * 사용법: npm run i18n:check [-- 파일 또는 폴더 (upstream/ 기준 경로)...]
 */
import fs from 'node:fs';
import path from 'node:path';
import { readManifest, validateFile } from './i18n.ts';
import { CONTENT_DIR, toPosix } from './lib.ts';

const manifest = readManifest();
const filters = process.argv.slice(2).map((a) => a.replace(/^(content\/ko|upstream)\//, ''));

const files = fs.existsSync(CONTENT_DIR)
	? fs
			.readdirSync(CONTENT_DIR, { recursive: true, withFileTypes: true })
			.filter((d) => d.isFile() && d.name.endsWith('.md'))
			.map((d) => toPosix(path.relative(CONTENT_DIR, path.join(d.parentPath, d.name))))
			.filter(
				(f) =>
					!filters.length || filters.some((p) => f === p || f.startsWith(p.replace(/\/?$/, '/')))
			)
			.sort()
	: [];

let errors = 0;
let warnings = 0;
for (const file of files) {
	const issues = validateFile(file, manifest);
	if (!issues.length) continue;
	console.log(`\n${file}`);
	for (const issue of issues) {
		if (issue.level === 'error') errors++;
		else warnings++;
		console.log(`  ${issue.level === 'error' ? '✗' : '!'} ${issue.message}`);
	}
}

console.log(`\n검사 ${files.length}개 · 에러 ${errors} · 경고 ${warnings}`);
if (errors) process.exit(1);
