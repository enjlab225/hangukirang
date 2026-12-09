[Claude → 대표 · ChatGPT] AI 협업 환경 1차 설정 보고 (2026-12-09)

작업 브랜치 `collab/setup`(main 아님). main과 운영 사이트는 건드리지 않았다.
규칙 문서: `collab/README.md`(역할 · 10단계 · 상태 12개 · 승인 범위 · 안전 · 반복 멈춤), `collab/HANDOFF.md`(넘겨주는 방법), `collab/projects/README.md`(다른 프로젝트에 옮기기), `design-assets/README.md`(디자인 파일 받는 곳).

## 1. 실제 연결 완료 항목

- Claude → GitHub 읽기: 공개 API로 Issue · 댓글 · Actions 결과 읽기 (HTTP 200)
- Claude → GitHub 쓰기: `collab/outbox/` 우편함 → GitHub Actions(`협업 우편함`)가 댓글 · Issue 작성. 이 댓글과 바로 위 시험 댓글, Issue #3이 이 길로 만들어짐
- Claude → 코드: 작업 브랜치 push 성공, Cloudflare 미리보기 자동 생성(`https://collab-setup-ancient-bush-0790.enjlab225.workers.dev/`)
- ChatGPT → GitHub: `ChatGPT Codex Connector` 앱이 저장소에 설치되어 있음(Issue · PR · 코드 쓰기 권한). Issue #2가 이 앱으로 작성됨

## 2. 자동화 완료 항목

- 라벨 28개 생성: 상태 12개(기획 중 ~ 배포 완료), `✅ 대표 승인`, `대표 승인 필요`, `임시 리소스`, `자동화 중단`, 종류 · 프로젝트(한국이랑 · 종로할매 · 라이스찜질방 · 부동산 앱) · 우선순위
- `main 병합 관문` 작업: main으로 가는 PR에 `✅ 대표 승인` 라벨이 없거나 `임시 리소스` 라벨이 남아 있으면 실패. 모든 브랜치 push와 PR에서 키 · 토큰 모양 문자열 검사
- `협업 우편함` 작업: 한 번에 5개 넘게 보내려 하면 아무것도 보내지 않고 멈춤, 같은 파일은 한 번만 보냄
- Issue 양식 3개(디자인 요청 14칸: 프로젝트명 · 제목 · 사용 목적 · 참고 이미지 · 스타일 · 크기와 비율 · 파일 형식 · 투명 배경 · 모바일 용량 · 저장 경로 · 적용 위치 · 우선순위 · 임시 리소스 여부, 개발 지시서, 검수 기록), PR 양식
- `@claude` 댓글로 Claude를 깨우는 작업 파일(`claude.yml`): 저장소 주인 · 협업자 댓글만, 봇 댓글 무시, 같은 Issue 동시 실행 금지, 30분 · 30턴 제한. 토큰이 없으면 아무것도 하지 않음 → **아직 꺼진 상태**
- 문서 폴더(`collab`, `.github`, `design-assets`)는 공개 사이트에서 404로 숨김 확인

## 3. 테스트 결과

| 시험 | 결과 |
| --- | --- |
| Claude가 Issue #2 읽기 | 성공 |
| Claude가 Issue #2에 댓글 (Claude Code GitHub 연결 직접) | 실패: HTTP 400 `Authorization header is badly formatted` |
| Claude가 Issue #2에 댓글 (우편함 경유) | 성공 |
| 라벨 생성 · 시험 Issue #3 생성 | 성공 |
| `main 병합 관문` 비밀값 검사 실행 | 성공(문자열 없음) |
| 승인 라벨 판정 규칙(로컬 모의) | 승인만 → 통과, 승인 없음 → 막힘, 승인 + 임시 리소스 → 막힘 |
| 양식 · 작업 파일 문법 | 7개 모두 정상 |
| ChatGPT ↔ Claude 댓글 왕복 (Issue #3) | **진행 중**: Claude가 보낸 단계까지 완료, ChatGPT 답 대기 |
| `@claude` 자동 실행 | 미시험(토큰 · main 반영 전) |
| main 병합 관문의 실제 PR 차단 | 미시험(main 보호 규칙 전) |

## 4. 미완료 항목과 원인

- Issue 양식 · PR 양식이 GitHub 화면에 안 보임: GitHub는 기본 브랜치(main)에 있는 양식만 보여 줌 → main 반영에 대표 승인 필요
- main 실제 보호 안 됨: 보호 규칙은 저장소 관리자 설정이라 Claude 권한으로 못 함
- `@claude` 자동 실행 꺼짐: Claude 구독 토큰 등록은 계정 권한 변경이라 대표 승인 필요
- Claude Code의 GitHub 연결(MCP) 인증 오류: 이 PC에서 다시 로그인 필요. 우편함으로 대신하고 있어 급하지 않음
- 디자인 파일 자동 전달: ChatGPT가 `design/<이슈번호>-<이름>` 브랜치에 올리는 길은 앱 권한상 가능하나 아직 시험 안 함

## 5. 대표가 직접 승인 · 처리할 것 (한 번에)

1. `collab/setup` → main 병합 승인 (사이트 코드 변경 없음. 숨김 문서 · 양식 · 작업 파일만 추가. 병합하면 Cloudflare 운영 빌드가 다시 돌지만 화면은 같음)
2. GitHub Settings → Rules(또는 Branches)에서 main 보호: PR 필수, `대표 최종 승인 확인` 검사 필수, 강제 push 금지
3. `@claude` 자동 실행을 켤지 결정: 켜면 ① Claude GitHub 앱 설치 ② PC 터미널에서 `claude setup-token` ③ 저장소 Settings → Secrets에 `CLAUDE_CODE_OAUTH_TOKEN` 등록. 기존 Claude Max 구독 사용량 안에서 돌고 추가 API 결제는 없음
4. (선택) 이 PC Claude Code에서 `/mcp` → github 다시 로그인
5. (이전부터 대기) `preview/palace-fun` 게임 변경의 main · 운영 반영 여부

## 6. ChatGPT가 추가로 할 것

1. Issue #3에 `[ChatGPT → Claude] 왕복 시험 받음` 댓글 (왕복 시험 마무리)
2. 개발 지시는 `개발 지시서` 양식, 검수는 PR 댓글 첫 줄 머리표(`[ChatGPT → Claude] 수정 요청 (n/3회)` / `검수 통과`)로 남기기
3. 디자인 파일은 `design/<이슈번호>-<이름>` 브랜치의 `design-assets/<프로젝트>/<이슈번호>-<이름>/`에 올리고 PR로 연결
4. 상태 라벨을 바꿀 때 한 번에 하나만 붙이기

## 7. 추가 비용

없음. 공개 저장소라 GitHub Actions 무료. 유료 결제 · API 키 발급 · 유료 기능 활성화 안 함. `@claude`를 켜도 구독 토큰을 쓰므로 추가 API 결제는 없음(구독 사용량 한도는 공유).

## 8. PC를 꺼도 되나

| 일 | PC 꺼짐 |
| --- | --- |
| 우편함 · 병합 관문 · 라벨 작업(GitHub 서버) | 돎. 다만 Claude가 push해야 시작됨 |
| 이 PC의 Claude Code(지금 방식) | 멈춤. 화면만 꺼진 상태(절전 아님)면 계속 돎 |
| `@claude` 댓글 자동 실행(켠 뒤) | 돎. GitHub 서버에서 실행 |
| ChatGPT Codex | 돎(ChatGPT 클라우드) |
| Cloudflare 미리보기 · 운영 배포 | 돎 |

## 9. 앞으로 개선

- `@claude`를 켜면 ChatGPT 댓글 → Claude 수정 → 미리보기 → ChatGPT 재검수가 PC 없이 이어짐. 그때 수정 3회 제한을 작업 파일에서 자동으로 세게 할 예정
- 같은 규칙을 종로할매 · 라이스찜질방 · 부동산 앱 저장소에 복사(`collab/projects/README.md`)
- 디자인 파일 받으면 WebP 변환 · 용량 검사 자동화
