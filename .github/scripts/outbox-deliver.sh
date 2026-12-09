#!/usr/bin/env bash
# 협업 우편함 보내기(.github/workflows/collab-outbox.yml이 부른다)
# collab/outbox/에 새로 추가된 파일만 Issue · PR 댓글이나 새 Issue로 보낸다.
# 같은 작업을 다시 돌려도(재실행, 파일을 지웠다 다시 넣기) 두 번 보내지 않는다:
#   - 보내는 글 끝에 <!-- collab-outbox: 파일경로 --> 표시를 넣는다
#   - 보내기 전에 그 Issue · PR 댓글(새 Issue는 저장소 전체 Issue)에 같은 표시가 있으면 건너뛴다
#   - 표시가 없던 예전 글: 댓글은 첫 줄과 '커밋 <짧은 번호>' 꼬리말이 같으면, 새 Issue는 제목이 같으면 이미 보낸 것으로 본다
# 사용: outbox-deliver.sh <비교 기준 커밋>   (GH_REPO, GITHUB_SHA, GITHUB_REF_NAME은 Actions가 넣어 준다)
# 토큰은 gh가 GH_TOKEN 환경 변수에서 직접 읽는다. 이 스크립트는 토큰을 출력하지 않는다.
set -euo pipefail
BASE="$1"
PY="${PY:-python3}"
HEAD_SHA="${GITHUB_SHA:-$(git rev-parse HEAD)}"
SHORT="${HEAD_SHA:0:7}"
REF="${GITHUB_REF_NAME:-local}"

mapfile -t FILES < <(git diff --name-only --diff-filter=A "$BASE" "$HEAD_SHA" -- collab/outbox \
  | grep -E '^collab/outbox/(issue|pr|new)-[^/]+\.md$' || true)
echo "보낼 편지 ${#FILES[@]}개"
if [ "${#FILES[@]}" -gt 5 ]; then
  echo "::error::한 번에 5개를 넘게 보내려 해서 멈춤(무한 반복 방지). 아무것도 보내지 않았음."
  exit 1
fi

# 표준 입력의 JSON(배열 여러 개가 이어져 와도 됨)에서 이미 보낸 흔적을 센다
count_sent() {   # $1 종류(comment|issue) $2 표시 $3 첫 줄 $4 꼬리말 조각 $5 제목
  "$PY" -c '
import sys, json
kind, mark, first, tail, title = sys.argv[1:6]
raw = sys.stdin.read()
items, dec, i = [], json.JSONDecoder(), 0
while i < len(raw):
    while i < len(raw) and raw[i].isspace(): i += 1
    if i >= len(raw): break
    v, i = dec.raw_decode(raw, i); items += v if isinstance(v, list) else [v]
n = 0
for it in items:
    body = it.get("body") or ""
    if mark in body: n += 1
    elif kind == "comment" and body.startswith(first) and tail in body: n += 1
    elif kind == "issue" and (it.get("title") or "") == title: n += 1
print(n)' "$1" "$2" "$3" "$4" "$5"
}

SENT=0; SKIP=0
for f in "${FILES[@]}"; do
  name=$(basename "$f" .md)
  mark="<!-- collab-outbox: $f -->"
  first=$(head -1 "$f")
  body=$(mktemp)
  cat "$f" > "$body"
  printf '\n\n---\n<sub>Claude 개발팀장 · collab/outbox 경유 · 커밋 %s · 브랜치 %s</sub>\n%s\n' "$SHORT" "$REF" "$mark" >> "$body"
  case "$name" in
    issue-*|pr-*)
      n=$(cut -d- -f2 <<<"$name")
      had=$(gh api "repos/$GH_REPO/issues/$n/comments?per_page=100" --paginate | count_sent comment "$mark" "$first" "collab/outbox 경유 · 커밋 $SHORT" "")
      if [ "$had" -gt 0 ]; then echo "건너뜀(이미 보냄): #$n ← $f"; SKIP=$((SKIP + 1))
      else
        if [ "${name%%-*}" = "pr" ]; then gh pr comment "$n" --body-file "$body"; else gh issue comment "$n" --body-file "$body"; fi
        echo "보냄: #$n ← $f"; SENT=$((SENT + 1))
      fi
      if [ "${name%%-*}" = "issue" ] && grep -q '<!-- close -->' "$f"; then
        st=$(gh issue view "$n" --json state --jq .state)
        if [ "$st" = "OPEN" ]; then gh issue close "$n" --reason completed; echo "Issue #$n 닫음"; else echo "Issue #$n 이미 닫혀 있음"; fi
      fi ;;
    new-*)
      title=$(head -1 "$f" | sed 's/^# *//')
      had=$(gh issue list --state all --limit 1000 --json title,body | count_sent issue "$mark" "" "" "$title")
      if [ "$had" -gt 0 ]; then echo "건너뜀(같은 Issue 있음): $title ← $f"; SKIP=$((SKIP + 1)); continue; fi
      labels=$(grep -oP '<!-- labels: \K[^>]*(?= -->)' "$f" | head -1 || true)
      args=(--title "$title" --body-file "$body")
      if [ -n "$labels" ]; then
        IFS=',' read -ra L <<<"$labels"
        for x in "${L[@]}"; do args+=(--label "$(echo "$x" | xargs)"); done
      fi
      gh issue create "${args[@]}"
      echo "새 Issue: $title ← $f"; SENT=$((SENT + 1)) ;;
  esac
done
echo "보냄 $SENT · 건너뜀 $SKIP"
