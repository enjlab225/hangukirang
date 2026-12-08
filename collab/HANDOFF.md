# AI끼리 넘겨주는 방법

복사 · 붙여넣기를 줄이려고 모든 전달은 GitHub Issue와 PR 댓글로 한다. 대표는 GitHub 알림만 보면 된다.

## 댓글 머리표

댓글 첫 줄에 누가 누구에게 무엇을 넘기는지 쓴다. 사람과 AI 모두 이 줄로 다음 차례를 안다.

```
[Claude → ChatGPT] 검수 요청
[ChatGPT → Claude] 수정 요청 (2/3회)
[ChatGPT → Claude] 검수 통과
[Claude → ChatGPT] 디자인 요청
[ChatGPT → Claude] 디자인 전달
[Claude → 대표] 최종 승인 요청
[대표 → 모두] 승인 / 보류 / 반려
```

## 지금 연결된 길 (2026-12-09 기준)

| 방향 | 방법 | 상태 |
| --- | --- | --- |
| Claude가 Issue · PR 읽기 | 공개 GitHub API | 연결됨 |
| Claude가 Issue · PR에 쓰기 | `collab/outbox/` 우편함 → GitHub Actions가 댓글 · Issue 작성 | 연결됨(이 브랜치에서 시험) |
| Claude가 코드 올리기 | 작업 브랜치 push → Cloudflare 미리보기 자동 배포 | 연결됨 |
| ChatGPT가 Issue · PR 읽기 | ChatGPT GitHub 연결(대표 계정) | ChatGPT 쪽 설정 필요 |
| ChatGPT가 댓글 쓰기 | ChatGPT 쪽 GitHub 쓰기 권한(Codex 등) | ChatGPT 쪽 설정 필요. 그 전에는 대표가 ChatGPT 답을 댓글로 붙여 넣음 |
| 댓글로 Claude 깨우기 | `@claude` 댓글 → Claude GitHub Actions | 파일만 준비. 대표 승인과 토큰 등록 필요 |

## Claude 우편함 (`collab/outbox/`)

Claude가 쓰기 권한 토큰 없이 GitHub에 글을 남기는 방법이다. Claude가 파일을 만들어 main이 아닌 브랜치에 push하면 `협업 우편함` 작업이 새로 추가된 파일만 한 번씩 보낸다.

| 파일 이름 | 하는 일 |
| --- | --- |
| `issue-<번호>-<이름>.md` | 그 Issue에 댓글 |
| `pr-<번호>-<이름>.md` | 그 PR에 댓글 |
| `new-<이름>.md` | 새 Issue. 첫 줄 `# 제목`, 라벨은 `<!-- labels: 라벨1, 라벨2 -->` |

- 한 번에 5개까지만 보낸다. 넘으면 아무것도 보내지 않고 멈춘다.
- 이미 보낸 파일을 고쳐도 다시 보내지 않는다(새로 추가된 파일만).
- 작성자는 `github-actions[bot]`으로 보이고, 끝에 보낸 커밋이 적힌다.
