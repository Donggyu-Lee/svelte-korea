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

## 개발

```sh
npm install
npm run dev
```
# svelte-korea
