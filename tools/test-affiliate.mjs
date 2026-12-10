// 제휴 설정(seochon/js/affiliate.js) 규칙 시험: node tools/test-affiliate.mjs
// 승인 + 켜짐 + 업체 도메인 + 기간 + 상태가 모두 맞을 때만 수수료 링크가 보이는지 확인한다.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../seochon/js/affiliate.js', import.meta.url), 'utf8');
function load(host = 'hangukirang.com', search = '') {
  const ctx = { window: {}, location: { hostname: host, search }, URL, Date };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
  return ctx.HG.affiliate;
}
let n = 0; const t = (name, f) => { f(); n++; console.log('ok', name); };

t('기본값: 추천 없음, 켜진 업체는 승인된 것뿐, 키 같은 비밀값 없음', () => {
  const A = load();
  for (const k of Object.keys(A.programs)) if (A.isOn(k)) assert.equal(A.programs[k].status, 'approved', k);
  assert.equal(A.offersFor({ place: 'station' }).length, 0);
  assert.ok(!/\b(secret|secretKey|accessKey|apiKey|token|password)\s*:\s*['"][^'"]+['"]/i.test(src), '키처럼 보이는 값이 파일에 있음');
});
t('모든 업체에 이름 · 상태 · 가입 주소 · 고지 문구', () => {
  const A = load();
  for (const [k, p] of Object.entries(A.programs)) {
    assert.ok(p.name && p.notice && p.join, k);
    assert.ok(['none', 'applied', 'approved', 'rejected', 'paused'].includes(p.status), k + ' status');
  }
  assert.ok(Object.keys(A.programs).length >= 13);
});
t('승인 + 켜짐 + 맞는 도메인이면 보임', () => {
  const A = load(); A.programs.klook.status = 'approved'; A.programs.klook.on = true;
  A.offers.push({ id: 'k1', program: 'klook', kind: 'tour', title: '경복궁 투어', url: 'https://www.klook.com/ko/activity/1', regions: ['seochon'] });
  assert.equal(A.offersFor({ place: 'palace', region: 'seochon' }).length, 1);
  assert.equal(A.offersFor({ place: 'station' }).length, 0, '역에는 tour가 안 붙음');
  assert.equal(A.offersFor({ place: 'palace', region: 'daejeon' }).length, 0, '다른 지역');
  assert.equal(A.anyOn(), true);
});
t('심사 중이면 on=true여도 안 보임', () => {
  const A = load(); A.programs.oliveyoung.on = true;   // status applied
  A.offers.push({ id: 'o1', program: 'oliveyoung', kind: 'beauty', title: 'x', url: 'https://www.oliveyoung.co.kr/x' });
  assert.equal(A.offersFor({ place: 'oliveyoung' }).length, 0);
  A.links['oy-x'] = { program: 'oliveyoung', url: 'https://www.oliveyoung.co.kr/x' };
  assert.equal(A.linkFor({ key: 'oy-x', url: 'https://www.oliveyoung.co.kr' }).kind, 'official');
});
t('다른 도메인 · http · 기간 지남 · 오류 · 판매 종료는 안 보임', () => {
  const A = load(); A.programs.agoda.status = 'approved'; A.programs.agoda.on = true;
  const base = { program: 'agoda', kind: 'stay', title: 's' };
  A.offers.push({ ...base, id: 'a', url: 'https://evil.example.com/agoda.com' },
    { ...base, id: 'b', url: 'http://www.agoda.com/x' },
    { ...base, id: 'c', url: 'https://www.agoda.com/x', until: '2000-01-01' },
    { ...base, id: 'd', url: 'https://www.agoda.com/x', state: 'broken' },
    { ...base, id: 'e', url: 'https://www.agoda.com/x', state: 'ended' },
    { ...base, id: 'f', url: 'https://www.agoda.com/ok' });
  assert.equal(A.offersFor({ kind: 'stay', limit: 9 }).map(o => o.id).join(), 'f');
});
t('쿠팡 상품 링크: 켜면 aff, 끄면 공식 링크', () => {
  const A = load(); A.links['g1'] = { program: 'coupang', url: 'https://link.coupang.com/a/abc' };
  const item = { key: 'g1', url: 'https://www.daiso.co.kr' }; A.programs.coupang.on = false;
  assert.equal(A.linkFor(item).kind, 'official');
  A.programs.coupang.on = true; assert.equal(A.linkFor(item).kind, 'aff');
  A.programs.coupang.status = 'paused'; assert.equal(A.linkFor(item).kind, 'official');
});
t('시험 칸은 운영 주소에서 절대 안 켜짐', () => {
  assert.equal(load('hangukirang.com', '?affdemo=1').demo(), false);
  assert.equal(load('preview-integrated-ancient-bush-0790.enjlab225.workers.dev', '?affdemo=1').demo(), true);
  assert.equal(load('localhost', '').demo(), false);
});
t('표(table)에 비밀값 칸 없음', () => {
  const row = load().table()[0];
  assert.equal(Object.keys(row).sort().join(), ['api', 'auto', 'group', 'key', 'links', 'memo', 'name', 'offers', 'on', 'status'].join());
});
console.log(`\n${n}개 통과`);
