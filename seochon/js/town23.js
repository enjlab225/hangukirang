/* 한국이랑 · 서촌이랑 동네 기능 23: 오늘의 미션 세 개(data.js daily)
   - 한국 시간 날짜마다 바뀐다(검수용 날짜 넘기기 setTestDate도 따른다). 칸마다 하나: 빨리 끝나는 장소 찾기 → 기존 체험 한 번 → 동네 물건 찾기
   - 이미 있는 체험의 성공 기록(도착, 봉투 간식 한입, 따릉이 두 바퀴, 도시락 한입, 복주머니, 실제 가게 간판)을 듣는다
   - 보상은 기존 엽전 지갑(grant). 장부 id가 'daily-날짜-미션'이라 새로고침·재시도에도 한 번만 들어간다
   - 진행은 하단 엽전 버튼(지갑)에서 본다. 광고를 보거나 눌러야 받는 보상은 없다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const D = G.D, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn, DM = D.daily;
if (!DM) return;
const RM = !!(D.realMap && D.realMap.on);
const day = () => X.kstNow().toISOString().slice(0, 10);
const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; };
const usable = m => !(m.need === 'realMap' && !RM);
function today() {
  const d = day(), h = hash(d);
  return DM.slots.map((pool, i) => { const ok = pool.filter(usable); return ok[(h + i * 7) % ok.length]; });
}
function st() { const d = day(); if (!S.daily || S.daily.day !== d) { S.daily = { day: d, done: {} }; } return S.daily; }
const ledgerId = m => 'daily-' + st().day + '-' + m.id;
const isDone = m => !!st().done[m.id] || S.ledger.some(l => l.id === ledgerId(m));
const count = () => today().filter(isDone).length;
const oldShop = id => RM && D.realMap.shops.some(s => s.id === id && s.since);

function complete(m) {
  const s = st(); if (s.done[m.id]) return false;
  s.done[m.id] = Date.now();
  const got = G.grant(ledgerId(m), DM.reward);
  if (got) { G.coinDelta('+' + DM.reward); G.sfx.coin(); }
  G.tone(880, .08, 'sine', .06); G.tone(1320, .12, 'sine', .06, .1);
  const n = count(), all = n >= today().length;
  setTimeout(() => G.hint('오늘의 미션 완료 · ' + m.name + (got ? ' · +' + DM.reward + '냥' : '') + ' (' + n + '/' + today().length + ')' + (all ? ' · 오늘 미션을 모두 끝냈어요' : ' · 남은 미션은 아래 엽전 버튼에서'), 5600), 900);
  G.saveNow(); syncBadge(); return true;
}
/* 기존 체험의 성공 기록을 듣는다 */
hooks.on.push((name, a, b) => {
  const list = today();
  list.forEach(m => {
    if (isDone(m)) return;
    if (m.kind === 'arrive' && name === 'arrive' && a && a.id === m.place) complete(m);
    else if (m.kind === 'bagBite' && name === 'bagBite') complete(m);
    else if (m.kind === 'bikeDone' && name === 'bikeDone') complete(m);
    else if (m.kind === 'lunchBite' && name === 'lunchBite' && a && a.kind === 'table') complete(m);
    else if (m.kind === 'pouch' && name === 'pouch' && a === m.pouch) complete(m);
    else if (m.kind === 'realShop' && name === 'realShop' && oldShop(a)) complete(m);
  });
});

/* 길 안내: 장소 id면 길 따라가기, 좌표면 그 자리까지 걷는다 */
function guide(m) {
  G.closeSheet();
  if (m.kind === 'pouch') {   // 복주머니는 그 앞자리까지(시장 안 자리는 실측 지도 여부에 따라 달라서 실제 물건 자리를 쓴다)
    const t = G.things.find(t => t.id === 'pouch:' + m.pouch);
    if (t && !G.indoor()) { G.setDestination(t.ax, t.az); G.hint(m.name + ' · 도착하면 바닥 가까이 복주머니를 눌러요', 5200); return; }
  }
  if (typeof m.guide === 'string') { if (api.follow) api.follow(m.guide); return; }
  if (G.indoor()) { G.hint('먼저 문으로 나간 뒤 다시 눌러요', 4000); return; }
  G.setDestination(m.guide.x, m.guide.z); G.hint(m.name + ' · 그 자리까지 걸어가요', 4200);
}
/* 하단 엽전 버튼(지갑) 맨 위에 오늘의 미션 */
function board() {
  const list = today(), n = count(), b = el('div', 'daily');
  const d = st().day;
  b.appendChild(el('h3', '', '오늘의 미션 · ' + Number(d.slice(5, 7)) + '월 ' + Number(d.slice(8)) + '일 · ' + n + '/' + list.length));
  list.forEach(m => {
    const done = isDone(m), r = el('p', done ? 'done' : '');
    r.appendChild(el('span', 'st', done ? '●' : '○'));
    r.appendChild(document.createTextNode(' ' + m.name + ' · ' + (done ? '완료 · ' + DM.reward + '냥 받음' : m.how + ' · ' + DM.reward + '냥')));
    if (!done && m.guide) { const g = btn('sub', '길 안내', () => guide(m)); g.classList.add('mini'); r.appendChild(g); }
    b.appendChild(r);
  });
  b.appendChild(el('p', 'small', '한국 시간 자정에 새 미션으로 바뀌어요. 같은 미션 보상은 하루에 한 번이에요. 광고를 보지 않아도 받아요.'));
  return b;
}
const prevWallet = hooks.wallet;
hooks.wallet = sheet => { sheet.appendChild(board()); if (prevWallet) prevWallet(sheet); };

/* 엽전 버튼에 오늘 남은 미션 수 */
const bCoin = document.querySelector('#b-coin');
let badge = null;
if (bCoin) { badge = document.createElement('b'); badge.className = 'mbadge'; badge.setAttribute('aria-hidden', 'true'); bCoin.appendChild(badge); }
function syncBadge() {
  if (!badge) return; const left = today().length - count();
  badge.textContent = left > 0 ? String(left) : ''; badge.hidden = left <= 0;
  bCoin.setAttribute('aria-label', '엽전 지갑 열기' + (left > 0 ? ' · 오늘의 미션 ' + left + '개 남음' : ' · 오늘의 미션 완료'));
}
let lastDay = day(); syncBadge();
hooks.update.push(() => { const d = day(); if (d !== lastDay) { lastDay = d; syncBadge(); } });   // 자정이 지나면 새 미션
/* 오늘 처음 들어왔을 때 한 번만 알려 준다 */
if (S.dailyTold !== day()) { S.dailyTold = day(); setTimeout(() => { if (!G.sheetOpen()) G.hint('오늘의 미션 ' + today().length + '개 · 첫 미션: ' + today()[0].name + '. 아래 엽전 버튼에서 볼 수 있어요', 6400); }, 4200); G.saveNow(); }

api.daily = { today: () => today().map(m => ({ id: m.id, name: m.name, done: isDone(m) })), count, day, complete: id => { const m = today().find(x => x.id === id); return m ? complete(m) : false; }, state: st, sync: syncBadge };
});
})();
