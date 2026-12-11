# sveltekorea

Svelte / SvelteKit 공식 문서 한국어 번역 프로젝트 (비공식).

원문: [sveltejs/svelte](https://github.com/sveltejs/svelte/tree/main/documentation/docs),
[sveltejs/kit](https://github.com/sveltejs/kit/tree/main/documentation/docs) (MIT License)

## 구조

```
upstream/            원문 스냅샷 (npm run sync 로 갱신, 직접 수정 금지)
  manifest.json      원문 커밋 + 파일별 해시
  svelte/  kit/      documentation/docs 그대로
content/ko/          번역본 (upstream/ 과 같은 경로)
scripts/             동기화·현황 스크립트
```

## 원문 동기화

```sh
npm run sync          # svelte, kit 모두
npm run sync -- kit   # 하나만
```

`.cache/repos/` 에 문서 폴더만 sparse clone 한 뒤 `upstream/` 에 복사하고, 추가/변경/삭제된 파일을 출력합니다.

## 번역 현황

```sh
npm run i18n:status            # 요약 + 재번역 필요 목록
npm run i18n:status -- --all   # 미번역 목록까지
npm run i18n:status -- --json
```

번역 파일 frontmatter 에 번역 당시 원문 해시(`upstream/manifest.json` 의 `hash`)를 적어 둡니다.
원문이 바뀌면 해시가 달라져 "재번역 필요"로 표시됩니다.

```yaml
---
title: 라우팅
sourceHash: 3f9a1c0b7e21
status: draft # draft | reviewed
---
```

## 번역하기

번역 기준은 [`i18n/style-guide.md`](i18n/style-guide.md)(문체·구조 규칙)와 [`i18n/glossary.yaml`](i18n/glossary.yaml)(용어집)입니다.

### AI 초벌 번역

```sh
# .env.local 에 ANTHROPIC_API_KEY 설정 필요
npm run translate -- svelte/02-runes            # 폴더 안의 미번역·원문 변경 문서
npm run translate -- svelte/02-runes/02-\$state.md --force   # 다시 번역
npm run translate -- --missing --limit 10       # 미번역 문서 10개
npm run translate -- --outdated                  # 원문이 바뀐 문서 (바뀐 부분만 갱신)
npm run translate -- kit --dry-run               # 대상만 확인
npm run translate -- tutorial --missing          # 튜토리얼 레슨 설명
```

- 모델은 `claude-sonnet-5-5` 이고, 스타일 가이드와 용어집을 프롬프트에 넣어 번역합니다.
- 결과는 `status: draft` 로 저장됩니다. 구조 검증(코드 블록·제목·링크·콜아웃)을 통과해야 저장되고,
  실패하면 오류를 알려 주고 한 번 더 시도합니다. 그래도 실패하면 `.cache/translate-failed/` 에 출력을 남깁니다.
- 제목에는 원문 앵커를 유지하기 위해 `{#Original-heading}` 이 자동으로 붙습니다.
- 원문이 바뀐 문서는 예전 원문(git 이력)과 비교해 바뀐 부분만 고치도록 요청하므로, 검수한 문장이 최대한 보존됩니다.

### 검수

1. 번역문을 원문과 대조해 읽고 고칩니다 (`npm run dev` 로 화면 확인).
2. `npm run i18n:check` 로 구조 검증을 통과하는지 확인합니다.
3. 검수를 마친 문서는 frontmatter 의 `status` 를 `reviewed` 로 바꿉니다.

## 개발

```sh
npm install
npm run dev
```

# svelte-korea
