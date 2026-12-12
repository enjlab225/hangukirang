// Issue #64: 익명 이용 집계 사건 목록(docs/launch/events.json) 자동 점검.
// 개인 식별 칸·자유 글자 칸이 끼어들지 않았는지, 문서(measurement-plan.md) 표와 목록이 맞는지 본다.
import { readFileSync } from 'node:fs';
const root = new URL('..', import.meta.url);
const S = JSON.parse(readFileSync(new URL('docs/launch/events.json', root), 'utf8'));
const doc = readFileSync(new URL('docs/launch/measurement-plan.md', root), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ok  ', m); } else { fail++; console.log('  FAIL', m); } };

const forbidden = new Set(S.forbidden);
const named = new Set(Object.keys(S.types));
const reserved = new Set(['iso-week', 'filename']);
ok(['uid', 'ip', 'email', 'query', 'lat', 'birth', 'cookie'].every(k => forbidden.has(k)), '금지 칸 기본 목록(uid·ip·email·query·lat·birth·cookie)이 있음');
for (const k of Object.keys(S.common)) ok(!forbidden.has(k), `공통 칸 '${k}'는 금지 칸이 아님`);

for (const [name, e] of Object.entries(S.events)) {
  ok(/^[a-z][a-z0-9_]*$/.test(name), `${name}: 이름 형식`);
  ok(typeof e.when === 'string' && e.when.length > 0, `${name}: 언제 보내는지 적혀 있음`);
  ok(e.once_per_day !== undefined || e.once_per_device === true, `${name}: 중복 세기 규칙이 있음`);
  for (const [f, t] of Object.entries(e.fields || {})) {
    ok(!forbidden.has(f.toLowerCase()), `${name}.${f}: 금지 칸 아님`);
    ok(!(f in S.common), `${name}.${f}: 공통 칸과 이름 겹치지 않음`);
    const closed = Array.isArray(t) ? t.length > 0 && t.every(v => typeof v === 'string' && v.length <= 24)
      : (named.has(t) || reserved.has(t));
    ok(closed, `${name}.${f}: 정해진 값 목록 또는 정의된 형식(자유 글자 아님)`);
  }
  ok(doc.includes('`' + name + '`'), `${name}: 설계 문서 표에 나옴`);
}
ok(S.events.out_click.fields.kind.includes('affiliate') && S.events.out_click.fields.partner === 'partner', '제휴 클릭은 승인 업체 코드로만 구분');
ok(S.respect.includes('doNotTrack') && S.respect.includes('globalPrivacyControl'), '추적 안 함 설정 존중');
ok(S.retention.raw_days <= 90, '개별 사건 보관 90일 이하');
ok(S.status === 'design-only', '상태: 설계만(측정 코드 미연결)');

// 측정 코드가 대표 승인 전에 앱에 연결되지 않았는지(설계 단계 보호)
import { readdirSync } from 'node:fs';
const js = ['seochon/js', 'shared'].flatMap(d => readdirSync(new URL(d + '/', root)).filter(f => f.endsWith('.js')).map(f => d + '/' + f));
const wired = js.filter(f => /sendBeacon\s*\(/.test(readFileSync(new URL(f, root), 'utf8')));
ok(wired.length === 0, `앱 코드에 측정 전송(sendBeacon) 없음${wired.length ? ': ' + wired.join(', ') : ''}`);

console.log(`\n측정 설계 점검: 통과 ${pass} · 실패 ${fail}`);
process.exit(fail ? 1 : 0);
