# 회귀 시험 실행 문서 (한국이랑)

수정할 때마다 기존 정상 기능이 깨지는 일을 막기 위한 자동 시험이다. Issue #51.
앱 구동과는 무관한 시험 전용 폴더이며, 사이트로 내보내지 않는다(`.assetsignore`에 `tests`).

## 무엇을 시험하나

| 파일 | 범위 | 화면 |
| --- | --- | --- |
| `e2e/specs/01-load.spec.js` | 도시 선택 화면, 서촌이랑 로딩·게임 준비, 아래 띠 단추 4개가 화면 안에 보임, WebGL이 실제로 그림, 가로 넘침 없음, 눌러 볼 물건 기준선(사라지면 실패), 밤 화면 | PC·모바일 |
| `e2e/specs/02-move.spec.js` | 실제 터치(모바일)·클릭(PC)으로 바닥을 누르면 걸어감, 여러 곳을 걸어도 걷는 구역 안 | PC·모바일 |
| `e2e/specs/03-save.spec.js` | 첫 방문 300냥 한 번만, 산 기록이 새로고침 뒤 유지, 깨진 저장값·막힌 저장소에서도 게임이 뜸 | PC·모바일 |
| `e2e/specs/04-shop.spec.js` | 포장마차 붕어빵 20냥 한 번만 빠짐, 엽전 모자라면 못 삼, 교보문고 들어가 노트 사고 나오기, 카멜커피 드나들기 | PC·모바일 |
| `e2e/specs/05-missions.spec.js` | 오늘의 미션 3개, 세 개 실제로 끝내면 100냥 한 번만·새로고침 뒤 유지, 미션 창 열고 닫기 | PC·모바일 |
| `e2e/specs/06-ui-audio.spec.js` | 소리 끄기·켜기와 저장, 지도·엽전 지갑 창 열고 닫기, 이동 방법 펼치기 | PC·모바일 |
| `e2e/specs/90-full.spec.js` | **전수 점검(FULL=1)**: 대표 미션 20개 끝까지, 모든 문 드나들기, 대표 미션 표와 시험 표 일치 | 모바일 |

모든 시험은 끝날 때 아래 세 가지를 **자동으로** 검사한다(`e2e/specs/fixtures.js`). 끄는 옵션은 없다.

- 페이지 오류(잡히지 않은 예외) 0건
- 콘솔 오류 0건
- 실패한 요청(4xx·5xx·끊김) 0건. 예외는 정적 서버로 시험할 때의 `/audio/`·`/api/`(운영에서는 Worker가 내주는 경로)뿐

화면 크기: 모바일 384×832(터치, 갤럭시 크기), PC 1366×768(마우스). 브라우저는 Chromium, GPU 없는 곳에서도 돌도록 소프트웨어 WebGL(SwiftShader)을 쓴다.

## 실행

```
cd tests/e2e
npm ci                                  # 처음 한 번(무료 Playwright)
npx playwright install chromium         # 처음 한 번(브라우저)
npm test                                # 빠른 시험(약 3분)
npm run test:full                       # 전수 점검까지(약 7분)
npx playwright show-report              # 결과 보고서(화면 캡처 포함)
```

- 시험이 저장소 루트를 정적 서버(`e2e/serve.js`, 포트 8799)로 직접 띄운다. 따로 서버를 켤 필요 없다.
- 고정 테스트 주소를 시험하려면: `BASE_URL=https://preview-integrated-ancient-bush-0790.enjlab225.workers.dev npm test` (이때는 `/audio/` 실패도 허용하지 않는다)
- 외부 CDN(글꼴)이 막힌 작업 환경에서만 `ALLOW_EXTERNAL_FAIL=1`을 붙인다. 외부 요청 실패를 실패 대신 '기록'으로 남긴다. **CI에서는 켜지 않는다.**
- 한 파일만: `npx playwright test specs/04-shop.spec.js`, 한 화면만: `--project=mobile`

## CI (GitHub Actions `회귀 시험`)

`.github/workflows/regression.yml`

- 모든 PR, `claude/**`·`preview/**`·`work/**` 푸시: 빠른 시험
- 매일 한국 시간 03:00, 수동 실행: 전수 점검까지
- 결과: Actions 요약 표(한국어) + `regression-report-<번호>` 결과물(보고서·실패 캡처, 14일 보관)
- 실패하면 병합하지 않는다. 병합 버튼을 실제로 막는 설정은 `docs/release-gate.md` 참고(대표 승인 필요)

## 규칙 (시험을 바꿀 때)

1. **시험을 통과시키려고 검증을 지우거나 느슨하게 하지 않는다.** 기대값을 바꿔야 하면(예: 가격이 바뀜) PR 본문에 '무엇이 왜 바뀌었는지'를 적고 대표·총괄 GPT 검수를 받는다.
2. **버그를 고치면 그 버그를 다시 만드는 시험을 먼저 더한다.** 고치기 전 코드에서 실패하고, 고친 뒤 통과하는 것을 PR에 적는다(아래 '재발 방지 시험 목록'에 한 줄 추가).
3. 물건을 일부러 없앴다면 `npm run baseline`으로 `e2e/baseline/things.json`을 다시 만들고, PR에 없앤 물건과 이유를 적는다. 몰래 사라지면 시험이 실패한다.
4. 새 대표 미션을 더하면 `90-full.spec.js`의 `MISSIONS` 표에 끝까지 하는 단계를 더한다(안 더하면 전수 점검이 실패한다).
5. `retries: 0`. 불안정한 시험은 재시도로 덮지 않고 원인을 고친다.

## 재발 방지 시험 목록

| 날짜 | 버그 | 시험 | 고친 PR |
| --- | --- | --- | --- |
| (아직 없음) | 이 작업(Issue #51)에서 기준 코드 `1685c1d`를 시험했을 때 새로 확인된 기능 오류는 없었다. 자세한 내용은 `tests/BASELINE.md` | | |
