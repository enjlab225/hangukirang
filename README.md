# 한국이랑

동네를 걸어 다니는 3D 웹 게임 모음입니다. 빌드 없이 정적 파일만으로 동작합니다.
첫 도시 **서촌이랑**은 실제 지도(OpenStreetMap)에 맞춘 서촌·경복궁·광화문·덕수궁·안국·북촌을 걸으며 한국을 체험하는 관광 안내 게임입니다. 기획 개요는 [docs/plan.md](docs/plan.md).

## 주소

| 구분 | 주소 | 배포 방식 |
| --- | --- | --- |
| 운영 | https://hangukirang.com/ | 대표 최종 컨펌 뒤 수동 배포(`wrangler deploy`) |
| 고정 테스트 주소 | https://preview-integrated-ancient-bush-0790.enjlab225.workers.dev/seochon/ | `preview/integrated` 푸시 → Cloudflare Workers Builds 자동 배포 |

## 처음 읽을 문서

새 대화창이나 다른 컴퓨터에서 이어 갈 때 이 순서로 읽습니다.

1. [PROJECT_STATUS.md](PROJECT_STATUS.md) 현재 상황
2. [TASKS.md](TASKS.md) 완료·진행·보류 업무
3. [DECISIONS.md](DECISIONS.md) 대표 결정과 작업 규칙
4. [CLAUDE.md](CLAUDE.md) 개발 지침, [collab/README.md](collab/README.md) AI 협업 규칙
5. [CHANGELOG.md](CHANGELOG.md) 변경 내역, [TEST_REPORT.md](TEST_REPORT.md) 검증 결과
6. [docs/](docs/README.md) 기획·디자인 기준·제휴·저장소 설정 문서, [ops/](ops/) 작업 기록·대기열·보류

## 폴더 구조

```
index.html     도시 선택 화면
seochon/       서촌이랑 (index.html, js/, vendor/, ads/, benefits.html, licenses.html)
daejeon/       대전이랑 (준비 중, Issue #4 보류)
gangneung/     강릉이랑 (준비 중)
shared/        도시 공용 스크립트
worker/        Cloudflare Worker (/audio/* 음원, /api/* 쿠팡)
privacy.html   개인정보처리방침
ad-disclosure.html  광고·제휴 고지
tools/         점검 스크립트(qa/), 지도 생성(osm/), 소품·음악 도구
captures/      PR 검토용 화면 캡처 (사이트에는 나가지 않음)
design-assets/ 디자인 원본·색표·글꼴 라이선스 (사이트에는 나가지 않음)
docs/          기획·디자인 기준·제휴·저장소 설정 문서
ops/           작업 기록(LOG)·대기열(QUEUE)·보류(HOLD)
collab/        대표·ChatGPT·Claude 협업 규칙
```

사이트로 나가지 않는 폴더는 `.assetsignore`에 적혀 있습니다.

## 실행

```
python3 -m http.server 8000
```

http://localhost:8000 을 열고 도시를 고릅니다.

- 검수용 창구(`window.__hg`)는 주소에 `?qa=1`을 붙였을 때만 열립니다.
- 음원(`/audio/*`)과 쿠팡 상자(`/api/*`)는 Worker가 필요합니다. 로컬에서 보려면 `npx wrangler dev`. 키는 `wrangler secret`으로만 넣고 저장소에 쓰지 않습니다([docs/coupang-partners.md](docs/coupang-partners.md)).

## 시험

```
node tools/test-affiliate.mjs         # 제휴 스위치
node tools/test-coupang.mjs           # 쿠팡 모듈(견본 응답)
node tools/qa/load-check.js           # 고정 테스트 주소 로딩·콘솔 오류 (Playwright 필요)
node tools/qa/things-sweep.js         # 눌러 볼 수 있는 물건 전수 점검
```

결과는 [TEST_REPORT.md](TEST_REPORT.md)에 적습니다. GitHub Actions(`check`, `main 병합 관문`)가 푸시마다 JS 문법과 비밀값 노출을 검사합니다.

## 배포와 승인

- 작업은 작업 브랜치에서 하고 PR로 `preview/integrated`에 합칩니다(고정 테스트 주소에 자동 반영).
- `main` 병합과 운영 배포는 대표가 PR에 `✅ 대표 승인` 라벨을 붙인 뒤에만 합니다.
- API 키·비밀번호·토큰·개인정보는 저장소에 올리지 않습니다.

## 새 도시 추가

1. `seochon/`을 복사해 새 폴더(예: `daejeon/`)를 만듭니다.
2. 새 폴더의 `js/data.js`에서 `storageKey`를 도시별로 바꿉니다(예: `hangukirang.daejeon.v1`). 같은 주소 아래에서는 브라우저 저장소를 함께 쓰므로, 키가 같으면 저장 데이터가 섞입니다.
3. 루트 `index.html`의 "준비 중" 칸을 링크로 바꿉니다.

`game.js`, `world.js`, `interior.js`에는 아직 서촌 전용 내용이 섞여 있습니다. 두 번째 도시를 만들 때 겹치는 부분을 공통 폴더로 떼어낼 예정입니다.
