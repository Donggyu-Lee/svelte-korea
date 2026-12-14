/**
 * Vivari(브라우저 안 Node 런타임) 정적 파일을 static/ 에 복사한다.
 *
 * Vivari 는 워커 스크립트를 `/assets/*.js`, 미리보기 서비스 워커를 `/sw.js` 라는
 * 고정 경로에서 불러온다. 패키지 안의 파일을 그대로 쓰도록 dev/build 전에 복사한다.
 * (static/vendor/npm-pack.bin 은 Vivari 저장소의 scripts/vendor-npm.mjs 로 만든 파일을 커밋해 둔다)
 */
import fs from 'node:fs';
import path from 'node:path';

const from = path.resolve('node_modules/@vivari/core/dist/assets');
const assets = path.resolve('static/assets');

fs.rmSync(assets, { recursive: true, force: true });
fs.mkdirSync(assets, { recursive: true });
for (const name of fs.readdirSync(from)) {
	if (name === 'sw.js') fs.copyFileSync(path.join(from, name), path.resolve('static/sw.js'));
	else fs.copyFileSync(path.join(from, name), path.join(assets, name));
}
console.log(
	`vivari: ${fs.readdirSync(assets).length}개 워커 파일과 sw.js 를 static/ 에 복사했습니다`
);
