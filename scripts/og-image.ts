/**
 * 공유 미리보기 이미지(static/og.png, 1200×630)를 만든다.
 * 문구를 바꿨을 때만 다시 실행한다: node scripts/og-image.ts
 */
import path from 'node:path';
import { chromium } from 'playwright';

const font = path.resolve(
	'node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2'
);

const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><style>
@font-face { font-family: Pretendard; src: url('file://${font}') format('woff2'); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
body {
	width: 1200px; height: 630px; padding: 88px 96px;
	font-family: Pretendard, sans-serif; color: #18181b;
	background: #fff; display: flex; flex-direction: column; justify-content: space-between;
	border-top: 16px solid #ff3e00;
}
h1 { font-size: 88px; font-weight: 800; letter-spacing: -0.02em; }
p { margin-top: 28px; font-size: 38px; line-height: 1.45; color: #52525b; font-weight: 500; }
footer { display: flex; justify-content: space-between; font-size: 30px; color: #71717a; font-weight: 600; }
footer span:first-child { color: #ff3e00; }
</style></head><body>
<div>
	<h1>Svelte 한국어 문서</h1>
	<p>Svelte · SvelteKit 공식 문서와<br>브라우저에서 바로 실행하는 인터랙티브 튜토리얼</p>
</div>
<footer><span>sveltekorea.dev</span><span>비공식 커뮤니티 번역</span></footer>
</body></html>`;

const browser = await chromium.launch({ channel: 'chrome' }); // 설치된 Chrome 사용
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'static/og.png' });
await browser.close();
console.log('static/og.png 를 만들었습니다');
