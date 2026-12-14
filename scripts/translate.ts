/**
 * AI 초벌 번역 (Claude API)
 *
 * upstream/ 원문을 i18n/style-guide.md + i18n/glossary.yaml 기준으로 번역해 content/ko/ 에 쓴다.
 * - 원문이 바뀐 번역본은 예전 원문(git 이력)과 비교해 바뀐 부분만 고치도록 요청한다.
 * - 결과는 status: draft 로 저장되고, 구조 검증(npm run i18n:check 와 같은 규칙)을 통과해야 저장된다.
 *   실패한 결과는 .cache/translate-failed/ 에 남긴다.
 *
 * 사용법:
 *   npm run translate -- svelte/02-runes            # 폴더 안의 미번역·원문 변경 문서
 *   npm run translate -- svelte/02-runes/02-$state.md --force
 *   npm run translate -- --missing --limit 10       # 미번역 문서 10개
 *   npm run translate -- --outdated                  # 원문이 바뀐 문서 전부
 *   npm run translate -- svelte --dry-run            # 대상만 출력
 *
 * 인증: .env.local 의 ANTHROPIC_API_KEY (또는 ant auth login)
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import Anthropic from '@anthropic-ai/sdk';
import { parse as parseYaml } from 'yaml';
import { parseFrontmatter } from '../src/lib/server/frontmatter.ts';
import { attachHeadingIds, compareStructure, findSourceByHash, readManifest } from './i18n.ts';
import { CONTENT_DIR, isDoc, ROOT, UPSTREAM_DIR } from './lib.ts';

const MODEL = 'claude-sonnet-5-5';
// Sonnet 5.5 요금 ($/1M 토큰) — 비용 추정 표시용
const PRICE = { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 };

const { values: opts, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		missing: { type: 'boolean', default: false },
		outdated: { type: 'boolean', default: false },
		force: { type: 'boolean', default: false },
		'dry-run': { type: 'boolean', default: false },
		limit: { type: 'string' },
		concurrency: { type: 'string', default: '4' }
	}
});

// ---------------------------------------------------------------------------
// 대상 선택

const manifest = readManifest();
const allDocs = Object.keys(manifest.files).filter(isDoc);

type Kind = 'missing' | 'outdated' | 'ok';
function kindOf(key: string): Kind {
	const koPath = path.join(CONTENT_DIR, key);
	if (!fs.existsSync(koPath)) return 'missing';
	const { data } = parseFrontmatter(fs.readFileSync(koPath, 'utf8'));
	return data.sourceHash === manifest.files[key].hash ? 'ok' : 'outdated';
}

const prefixes = positionals.map((p) => p.replace(/^(upstream|content\/ko)\//, ''));
let targets = allDocs
	.filter(
		(k) => !prefixes.length || prefixes.some((p) => k === p || k.startsWith(p.replace(/\/?$/, '/')))
	)
	.filter((k) => {
		const kind = kindOf(k);
		if (opts.force) return true;
		if (opts.missing || opts.outdated) {
			return (opts.missing && kind === 'missing') || (opts.outdated && kind === 'outdated');
		}
		return kind !== 'ok';
	})
	.sort();

if (!prefixes.length && !opts.missing && !opts.outdated) {
	console.error('번역할 파일/폴더를 지정하거나 --missing / --outdated 를 쓰세요.');
	process.exit(1);
}
if (opts.limit) targets = targets.slice(0, Number(opts.limit));

if (!targets.length) {
	console.log('번역할 문서가 없습니다.');
	process.exit(0);
}

console.log(`대상 ${targets.length}개 (모델 ${MODEL})`);
for (const t of targets) console.log(`  ${kindOf(t) === 'missing' ? '+' : '~'} ${t}`);
if (opts['dry-run']) process.exit(0);

// ---------------------------------------------------------------------------
// 프롬프트

const styleGuide = fs.readFileSync(path.join(ROOT, 'i18n/style-guide.md'), 'utf8');
const glossary = parseYaml(fs.readFileSync(path.join(ROOT, 'i18n/glossary.yaml'), 'utf8')) as {
	keep: string[];
	translate: Record<string, string>;
};

const SYSTEM = `당신은 Svelte와 SvelteKit 공식 문서를 한국어로 옮기는 전문 기술 번역가입니다.
한국 개발자가 자연스럽게 읽을 수 있는 정확한 번역을 만듭니다.

아래 스타일 가이드와 용어집을 반드시 따릅니다.

<style_guide>
${styleGuide}
</style_guide>

<glossary>
번역하지 않고 원어 그대로 쓰는 용어:
${glossary.keep.join(', ')}

정해진 번역어 (영어 → 한국어):
${Object.entries(glossary.translate)
	.map(([en, ko]) => `- ${en} → ${ko}`)
	.join('\n')}
</glossary>

출력 규칙:
- 번역된 문서만 출력합니다. 설명, 인사말, 문서를 감싸는 코드 펜스(\`\`\`markdown)를 붙이지 않습니다.
- 원문에 frontmatter(--- 로 둘러싼 머리말)가 있으면, 출력 맨 앞에 \`title:\` 한 줄만 담은 frontmatter를 --- 구분선까지 포함해 쓰고 그 아래에 본문을 씁니다. 예:
  ---
  title: 번역한 제목
  ---

  본문…
  title 은 번역하되 API 이름 자체(예: $state, <svelte:window>)면 그대로 둡니다.
- 원문에 frontmatter가 없으면 본문만 출력합니다.
- 제목 끝에 {#...} 앵커를 붙이지 않습니다 (스크립트가 자동으로 붙입니다).
- 제목의 개수와 수준(#, ##, ###)은 원문과 정확히 같게 유지합니다. 원문의 제목 수준이 어색해 보여도 고치지 않습니다.`;

function fullPrompt(key: string, source: string) {
	return `다음은 공식 문서 \`${key}\` 의 원문입니다. 한국어로 번역하세요.

<source>
${source}
</source>`;
}

function updatePrompt(key: string, oldSource: string, newSource: string, translation: string) {
	return `공식 문서 \`${key}\` 의 원문이 수정되었습니다. 기존 번역본을 새 원문에 맞게 고치세요.

- 원문에서 바뀐 부분만 번역본에 반영합니다.
- 바뀌지 않은 부분은 기존 번역 문장을 한 글자도 바꾸지 말고 그대로 둡니다 (사람이 검수한 문장일 수 있습니다).
- 결과는 새 원문 전체에 대응하는 완전한 번역본이어야 합니다.

<old_source>
${oldSource}
</old_source>

<new_source>
${newSource}
</new_source>

<current_translation>
${translation}
</current_translation>`;
}

// ---------------------------------------------------------------------------
// 번역

// 로컬은 .env.local, CI 는 환경 변수(시크릿)로 키를 받는다
const envFile = path.join(ROOT, '.env.local');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
const client = new Anthropic();

const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };

async function callModel(messages: Anthropic.Beta.BetaMessageParam[]) {
	const stream = client.beta.messages.stream({
		model: MODEL,
		max_tokens: 64000,
		// 정책상 거절되면 서버가 다른 모델로 이어서 처리
		betas: ['server-side-fallback-2026-07-01'],
		fallbacks: 'default',
		system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
		messages
	});
	const message = await stream.finalMessage();

	usage.input += message.usage.input_tokens;
	usage.output += message.usage.output_tokens;
	usage.cacheRead += message.usage.cache_read_input_tokens ?? 0;
	usage.cacheWrite += message.usage.cache_creation_input_tokens ?? 0;

	if (message.stop_reason === 'refusal') {
		throw new Error(
			`모델이 번역을 거절했습니다 (${message.stop_details?.category ?? '사유 없음'})`
		);
	}
	if (message.stop_reason === 'max_tokens') {
		throw new Error('출력이 max_tokens 에서 잘렸습니다');
	}

	let text = message.content
		.filter((b) => b.type === 'text')
		.map((b) => b.text)
		.join('')
		.trim();
	// 혹시 문서 전체를 코드 펜스로 감쌌으면 벗긴다
	const wrapped = /^```(?:markdown|md)?\n([\s\S]*)\n```$/.exec(text);
	if (wrapped) text = wrapped[1];
	return { text: text + '\n', content: message.content };
}

/** 모델 출력에서 제목과 본문 분리 (--- 구분선을 빼먹고 `title:` 줄만 쓴 경우도 처리) */
function parseOutput(output: string) {
	const parsed = parseFrontmatter(output);
	if (parsed.data.title) return parsed;
	const m = /^\s*title:[ \t]*(.+)\n/.exec(output);
	if (!m) return parsed;
	return {
		data: { title: m[1].trim().replace(/^(['"])(.*)\1$/, '$2') },
		body: output.slice(m[0].length)
	};
}

function buildFrontmatter(entries: Record<string, string>) {
	// YAML 에서 특별한 의미가 없는 값은 따옴표 없이 쓴다 (한글 포함)
	const quote = (v: string) =>
		/^[\p{L}\p{N}$@._-][^:#{}[\],&*!|>'"%`]*$/u.test(v) && !/\s$/.test(v) ? v : JSON.stringify(v);
	return (
		'---\n' +
		Object.entries(entries)
			.filter(([, v]) => v !== undefined && v !== '')
			.map(([k, v]) => `${k}: ${quote(v)}`)
			.join('\n') +
		'\n---\n'
	);
}

async function translate(key: string) {
	const sourceRaw = fs.readFileSync(path.join(UPSTREAM_DIR, key), 'utf8');
	const source = parseFrontmatter(sourceRaw);
	const hasFrontmatter = sourceRaw.startsWith('---');
	const koPath = path.join(CONTENT_DIR, key);

	let prompt = fullPrompt(key, sourceRaw);
	let mode = '번역';
	if (fs.existsSync(koPath)) {
		const current = fs.readFileSync(koPath, 'utf8');
		const { data } = parseFrontmatter(current);
		const oldSource = data.sourceHash ? findSourceByHash(key, data.sourceHash) : null;
		if (oldSource && !opts.force) {
			// 우리 frontmatter(sourceHash 등)는 빼고 넘긴다
			const currentForModel =
				(hasFrontmatter ? buildFrontmatter({ title: data.title }) : '') +
				parseFrontmatter(current).body;
			prompt = updatePrompt(key, oldSource, sourceRaw, currentForModel);
			mode = '갱신';
		}
	}

	const save = (content: string) => {
		fs.mkdirSync(path.dirname(koPath), { recursive: true });
		fs.writeFileSync(koPath, content);
	};

	/** 모델 출력에 제목 앵커를 붙이고 구조를 검증 */
	const inspect = (output: string) => {
		const translated = parseOutput(output);
		try {
			const body = attachHeadingIds(source.body, translated.body);
			const errors = compareStructure(source.body, body).filter((i) => i.level === 'error');
			return { translated, body, errors: errors.map((e) => e.message) };
		} catch (e) {
			return { translated, body: translated.body, errors: [(e as Error).message] };
		}
	};

	const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: 'user', content: prompt }];
	let response = await callModel(messages);
	let result = inspect(response.text);

	// 구조 검증에 실패하면 문제를 알려 주고 한 번 더 시도
	if (result.errors.length) {
		messages.push(
			{ role: 'assistant', content: response.content },
			{
				role: 'user',
				content: `구조 검증에서 다음 문제가 발견되었습니다.\n\n${result.errors.map((e) => `- ${e}`).join('\n')}\n\n문제를 고친 전체 번역본을 처음부터 다시 출력하세요. 출력 규칙은 같습니다.`
			}
		);
		response = await callModel(messages);
		result = inspect(response.text);
		if (!result.errors.length) mode += '(재시도)';
	}

	if (result.errors.length) {
		const failedPath = path.join(ROOT, '.cache/translate-failed', key);
		fs.mkdirSync(path.dirname(failedPath), { recursive: true });
		fs.writeFileSync(failedPath, response.text);
		throw new Error(
			`${result.errors.join('\n    ')}\n    모델 출력: ${path.relative(ROOT, failedPath)}`
		);
	}

	const { translated, body } = result;

	// 원문 frontmatter(tags 등)는 유지하고 title 만 번역본 값으로
	const frontmatter = buildFrontmatter({
		...source.data,
		title: translated.data.title ?? source.data.title,
		sourceHash: manifest.files[key].hash,
		status: 'draft'
	});
	save(frontmatter + (body.startsWith('\n') ? body : '\n' + body));
	return mode;
}

// ---------------------------------------------------------------------------

const concurrency = Math.max(1, Number(opts.concurrency));
const queue = [...targets];
const failed: string[] = [];
let done = 0;

async function worker() {
	for (let key = queue.shift(); key; key = queue.shift()) {
		const started = Date.now();
		try {
			const mode = await translate(key);
			done++;
			console.log(
				`✓ [${done + failed.length}/${targets.length}] ${mode} ${key} (${((Date.now() - started) / 1000).toFixed(0)}s)`
			);
		} catch (e) {
			failed.push(key);
			const message =
				e instanceof Anthropic.APIError ? `API ${e.status}: ${e.message}` : (e as Error).message;
			console.log(`✗ [${done + failed.length}/${targets.length}] ${key}\n    ${message}`);
		}
	}
}

await Promise.all(Array.from({ length: concurrency }, worker));

const cost =
	(usage.input * PRICE.input +
		usage.output * PRICE.output +
		usage.cacheRead * PRICE.cacheRead +
		usage.cacheWrite * PRICE.cacheWrite) /
	1_000_000;
console.log(
	`\n완료 ${done} · 실패 ${failed.length}\n` +
		`토큰: 입력 ${usage.input.toLocaleString()} · 캐시 읽기 ${usage.cacheRead.toLocaleString()} · ` +
		`캐시 쓰기 ${usage.cacheWrite.toLocaleString()} · 출력 ${usage.output.toLocaleString()} (약 $${cost.toFixed(2)})`
);
if (failed.length) process.exit(1);
