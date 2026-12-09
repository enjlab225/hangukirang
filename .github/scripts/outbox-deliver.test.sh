#!/usr/bin/env bash
# 우편함 중복 방지 시험(진짜 GitHub에 쓰지 않는다). 가짜 gh가 댓글 · Issue를 파일에 적고, 같은 작업을 두 번 돌려 본다.
# 실행: bash .github/scripts/outbox-deliver.test.sh   (python3 대신 다른 이름이면 PY=python)
set -uo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
SCRIPT="$HERE/outbox-deliver.sh"
export PY="${PY:-python3}"
T=$(mktemp -d); FX="$T/fx"; mkdir -p "$FX" "$T/bin" "$T/repo"
export FX GH_REPO=test/repo GITHUB_REF_NAME=collab/setup
cat > "$T/bin/gh" <<'GH'
#!/usr/bin/env bash
# 가짜 gh: 필요한 명령만 흉내 낸다
add() { "$PY" -c 'import json,sys
p,k,v=sys.argv[1],sys.argv[2],sys.argv[3]
try: a=json.load(open(p,encoding="utf-8"))
except Exception: a=[]
o=json.loads(v); a.append(o); json.dump(a,open(p,"w",encoding="utf-8"),ensure_ascii=False)' "$1" "$2" "$3"; }
body_of() { local f=""; while [ $# -gt 0 ]; do [ "$1" = "--body-file" ] && f="$2"; shift; done; cat "$f"; }
title_of() { while [ $# -gt 0 ]; do [ "$1" = "--title" ] && { echo "$2"; return; }; shift; done; }
case "$1 $2" in
  "api repos/"*) n=$(echo "$2" | sed -E 's#.*/issues/([0-9]+)/comments.*#\1#'); cat "$FX/comments-$n.json" 2>/dev/null || echo '[]' ;;
  "issue list") cat "$FX/issues.json" 2>/dev/null || echo '[]' ;;
  "issue view") cat "$FX/state-$3" 2>/dev/null || echo OPEN ;;
  "issue comment"|"pr comment") n=$3; b=$(body_of "$@"); echo "$1 $n" >> "$FX/log"
    add "$FX/comments-$n.json" body "$("$PY" -c 'import json,sys; print(json.dumps({"body": sys.stdin.read()}, ensure_ascii=False))' <<<"$b")" ;;
  "issue create") t=$(title_of "$@"); b=$(body_of "$@"); echo "create $t" >> "$FX/log"
    add "$FX/issues.json" x "$("$PY" -c 'import json,sys; print(json.dumps({"title": sys.argv[1], "body": sys.stdin.read()}, ensure_ascii=False))' "$t" <<<"$b")" ;;
  "issue close") echo "close $3" >> "$FX/log" ;;
  *) echo "가짜 gh: 모르는 명령 $*" >&2; exit 9 ;;
esac
GH
chmod +x "$T/bin/gh"; export PATH="$T/bin:$PATH"

cd "$T/repo"; git init -q; git config user.email t@t; git config user.name t; git config core.autocrlf false
mkdir -p collab/outbox; echo base > collab/outbox/README.md; git add -A; git commit -qm base; BASE=$(git rev-parse HEAD)
printf '[Claude] 시험 댓글\n본문\n' > collab/outbox/issue-9-hello.md
printf '[Claude] PR 댓글\n' > collab/outbox/pr-5-hello.md
printf '# [시험] 새 Issue\n<!-- labels: 시험 -->\n본문\n' > collab/outbox/new-hello.md
printf '[Claude] 닫기 시험\n<!-- close -->\n' > collab/outbox/issue-7-done.md
git add -A; git commit -qm mail; export GITHUB_SHA=$(git rev-parse HEAD)
echo CLOSED > "$FX/state-7"

PASS=0; FAIL=0
ok() { if [ "$1" = "$2" ]; then echo "PASS | $3"; PASS=$((PASS + 1)); else echo "FAIL | $3 | 기대 $2 · 실제 $1"; FAIL=$((FAIL + 1)); fi; }
lines() { if [ -f "$FX/log" ]; then grep -c "$1" "$FX/log" || true; else echo 0; fi; }

bash "$SCRIPT" "$BASE" > "$T/run1.txt" 2>&1; ok $? 0 "첫 실행 성공"
ok "$(lines '^issue 9$')" 1 "Issue #9 댓글 한 번"
ok "$(lines '^pr 5$')" 1 "PR #5 댓글 한 번"
ok "$(lines '^create ')" 1 "새 Issue 한 번"
ok "$(lines '^close ')" 0 "이미 닫힌 Issue는 다시 닫지 않음"
ok "$(grep -c 'collab-outbox: collab/outbox/issue-9-hello.md' "$FX/comments-9.json")" 1 "보낸 글에 보낸 표시가 들어감"

bash "$SCRIPT" "$BASE" > "$T/run2.txt" 2>&1; ok $? 0 "같은 작업 재실행 성공"
ok "$(lines '^issue 9$')" 1 "재실행: Issue #9 댓글 그대로 한 번"
ok "$(lines '^pr 5$')" 1 "재실행: PR #5 댓글 그대로 한 번"
ok "$(lines '^create ')" 1 "재실행: 새 Issue 그대로 한 번"
ok "$(grep -c '^건너뜀(' "$T/run2.txt")" 4 "재실행: 네 통 모두 건너뜀으로 기록"

# 표시가 없던 예전 글(첫 줄 + '커밋 짧은번호' 꼬리말, 같은 제목 Issue)도 이미 보낸 것으로 본다
rm -f "$FX/log"; S=${GITHUB_SHA:0:7}
echo "[{\"body\": \"[Claude] 시험 댓글\\n본문\\n\\n---\\n<sub>Claude 개발팀장 · collab/outbox 경유 · 커밋 $S · 브랜치 collab/setup</sub>\\n\"}]" > "$FX/comments-9.json"
echo '[]' > "$FX/comments-5.json"; echo '[{"title": "[시험] 새 Issue", "body": "예전 본문"}]' > "$FX/issues.json"
bash "$SCRIPT" "$BASE" > "$T/run3.txt" 2>&1; ok $? 0 "예전 방식 글이 있을 때 실행 성공"
ok "$(lines '^issue 9$')" 0 "예전 꼬리말 댓글이 있으면 건너뜀"
ok "$(lines '^create ')" 0 "같은 제목 Issue가 있으면 건너뜀"
ok "$(lines '^pr 5$')" 1 "보낸 적 없는 PR 댓글은 보냄"

# 열린 Issue는 닫는다
rm -f "$FX/log"; echo OPEN > "$FX/state-7"; bash "$SCRIPT" "$BASE" > "$T/run4.txt" 2>&1
ok "$(lines '^close 7$')" 1 "열린 Issue는 닫기 표시대로 닫음"

# 5통 넘으면 아무것도 안 보내고 멈춤
rm -f "$FX/log"; for i in 1 2 3 4 5 6; do echo "x$i" > "collab/outbox/issue-1$i-m.md"; done; git add -A; git commit -qm many; export GITHUB_SHA=$(git rev-parse HEAD)
bash "$SCRIPT" "$GITHUB_SHA~1" > "$T/run5.txt" 2>&1; ok $? 1 "6통이면 오류로 멈춤"
ok "$(lines '.')" 0 "6통이면 하나도 안 보냄"

echo "결과: 통과 $PASS · 실패 $FAIL"
rm -rf "$T"
[ "$FAIL" -eq 0 ]
