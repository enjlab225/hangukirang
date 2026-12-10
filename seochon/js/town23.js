/* 한국이랑 · 서촌이랑 동네 기능 23: 오늘의 미션(data.js daily)
   2026-12-10 대표: "사이트에 들어오면 오늘의 미션을 랜덤으로 3개, 다 하면 100냥. 모든 길을 구석구석 가 보게, 끝없이 재미있게"
   - 한국 시간 날짜마다 pool에서 세 개를 고른다. 사람마다(저장 씨앗 S.mseed) 다르고, 같은 날에는 그대로. 서로 다른 동네(area) 셋
   - 미션 하나하나는 기존 체험이 끝날 때 나는 신호를 듣고 저절로 체크된다(아래 check). 새 체험은 missionplay.js
   - 셋을 다 하면 reward냥 한 번. 엽전 장부 id 'daily-날짜-all' 이라 새로고침 · 재시도에도 한 번만 들어간다. 광고를 보지 않아도 받는다
   - 오른쪽 위 쿠폰 단추 아래 미션 단추(남은 개수 숫자). 하단 엽전 지갑에도 요약이 남는다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const D = G.D, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn, DM = D.daily;
if (!DM || !DM.pool) return;
const RM = !!(D.realMap && D.realMap.on);
const day = () => X.kstNow().toISOString().slice(0, 10);
const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h; };
const usable = m => !(m.need === 'realMap' && !RM) && guideOk(m);
function guideOk(m) { if (!m.guide || !api.place) return true; return !!api.place(m.guide); }   // 길 안내할 장소가 지도에 없으면 고르지 않는다
if (!S.mseed) S.mseed = Math.floor(Math.random() * 1e9).toString(36);
/* ---------- 매일 새로 만드는 미션(2026-12-11 대표: "내가 만든 것만 돌리지 말고 매일 재미있는 요소 중 무작위 생성") ----------
   게임 안에 있는 것을 모아 미션 후보를 만든다(게임 파일이 모두 올라온 뒤 한 번).
   - 걸어가기: 지도 장소(D.places)까지 가면 끝          kind 'near'
   - 들어가기: 문이 있는 가게 · 전시관 · 절 안으로       kind 'enter'
   - 구경하기: 가게 · 전시관 안 진열(look:*)            kind 'tap'
   - 둘러보기: 바깥 안내판 · 동상 · 그림 · 덕수궁 건물 등  kind 'tap'
   누르는 물건은 원래 하던 일을 그대로 하고, 눌렸다는 신호(thingTap)만 하나 더 낸다(기존 체험을 바꾸지 않는다).
   하루 세 개 = 대표가 고른 미션(pool) 하나 + 새로 만든 미션 둘. 세 개는 서로 다른 동네에서 */
const SKIP_PLACE = { plaza: 1, palace: 1, pexit: 1, table: 1, runcrew: 1, hikecrew: 1, yamcart: 1, bikes: 1, station: 1 };   // 시작 자리 근처 · 대표 미션과 겹치는 곳
const TAP = /^(look|ds|site|art|statue|spot|haechi|kiosk|sal|goods|ghrail|real|post):|^kb:(shelf|today|new):?/;
const AREA_MAP = { market: 'seochon', kyobo: 'plaza', ride: 'ride' };
function areaOf(x, z) {
  if (z > 1000) return z > 1400 ? 'plaza' : 'palace';   // 떨어진 자리에 지은 안쪽 공간: 교보문고(1500) · 흥례문 앞마당(1200)
  if (z > 160) return 'south'; if (x > 55) return 'east'; if (x < -170) return 'inwang';
  if (x < -50) return z < -140 ? 'north' : 'seochon'; if (z < -170) return 'north'; if (z < -8) return 'palace'; return 'plaza';
}
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 ? a : b; };
let GEN = [], genReady = false;
function placeLabel(p) { return (p.name || (p.real && p.real.name) || (api.place && api.place(p.id) && api.place(p.id).name) || '').replace(/\s*·.*$/, ''); }
function nearName(x, z) {
  let best = null, bd = 1e9; D.places.forEach(p => { if (!p.at || p.hidden) return; const n = placeLabel(p); if (!n) return; const d = Math.hypot(p.at.x - x, p.at.z - z); if (d < bd) { bd = d; best = n; } });
  return best && bd < 60 ? best + ' 근처' : '';
}
function buildGen() {
  const out = [], T = G.things, IN = G.IN || {};
  D.places.forEach(p => { if (!p.at || p.hidden || SKIP_PLACE[p.id] || !api.place || !api.place(p.id)) return; const n = placeLabel(p); if (!n) return;
    out.push({ id: 'g-go:' + p.id, gen: 'go', kind: 'near', x: p.at.x, z: p.at.z, area: areaOf(p.at.x, p.at.z), name: n + '까지 걸어가기', how: '길 안내를 누르면 ' + n + '까지 걸어가요. 가까이 가면 끝', guide: p.id }); });
  T.forEach(t => {
    if (t.culled || !t.enabled || !t.enabled()) return;
    if (/^shopdoor:/.test(t.id)) { const room = t.id.slice(9), I = IN[room]; if (!I) return; const n = (I.name || t.label.replace(/^문 · /, '')).replace(/ 들어가기$/, '');
      out.push({ id: 'g-in:' + room, gen: 'in', kind: 'enter', room, area: areaOf(t.x, t.z), name: n + ' 안에 들어가 보기', how: (nearName(t.x, t.z) || n) + ' · 문을 눌러 들어가요', at: t.id }); return; }
    if (!TAP.test(t.id)) return;
    let name, how, area, at;
    if (t.room) { const I = IN[t.room], door = T.find(d => d.id === 'shopdoor:' + t.room); if (!I || !door || !door.enabled()) return;
      const rn = I.name || ''; name = rn + '에서 ' + t.label + ' 구경하기'; how = rn + '에 들어가 ' + t.label + josa(t.label, '을', '를') + ' 눌러요'; area = areaOf(door.x, door.z); at = door.id; }
    else { const a = (t.aria || t.label).replace(/ 보기$/, ' 보기'); const pp = /^post:/.test(t.id) && api.place && api.place(t.id.slice(5)); name = /^post:/.test(t.id) ? ((pp && placeLabel(pp)) || nearName(t.x, t.z).replace(' 근처', '') || '동네') + ' 이정표 읽기' : a; how = (nearName(t.x, t.z) ? nearName(t.x, t.z) + '에 있어요. ' : '') + '가까이 가서 눌러요'; area = areaOf(t.x, t.z); at = t.id; }
    out.push({ id: 'g:' + t.id, gen: t.room ? 'look' : 'see', kind: 'tap', thing: t.id, area, name, how, at });
    if (!t._msnWrap) { t._msnWrap = 1; const a0 = t.act; t.act = function () { const r = a0.apply(this, arguments); G.emit('thingTap', t.id); return r; }; }
  });
  const seen = {}; GEN = out.filter(m => seen[m.id] ? false : (seen[m.id] = 1));
}
/* 오늘의 세 개: 날짜 + 저장 씨앗으로 섞는다. 대표 미션 하나 + 새로 만든 미션 둘, 동네(area)가 겹치지 않게 */
let cacheDay = '', cache = [];
function today() {
  const d = day(); if (d === cacheDay && cache.length) return cache;
  let seed = hash(d + '|' + S.mseed) || 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const pool = shuf(DM.pool.filter(usable).slice()), out = [], areas = {}, ar = m => AREA_MAP[m.area] || m.area;
  if (pool.length) { out.push(pool[0]); areas[ar(pool[0])] = 1; }
  if (genReady && GEN.length) {
    const kinds = shuf(['go', 'in', 'look', 'see']);   // 종류를 먼저 고른다(구경거리가 많아도 한쪽으로 쏠리지 않게)
    for (let k = 0; k < 12 && out.length < DM.pick; k++) {
      const g = shuf(GEN.filter(m => m.gen === kinds[k % 4] && !areas[m.area] && out.indexOf(m) < 0));
      if (g.length) { out.push(g[0]); areas[g[0].area] = 1; }
    }
    shuf(GEN.slice()).forEach(m => { if (out.length < DM.pick && out.indexOf(m) < 0) out.push(m); });
  }
  pool.forEach(m => { if (out.length < DM.pick && !areas[ar(m)] && out.indexOf(m) < 0) { areas[ar(m)] = 1; out.push(m); } });
  pool.forEach(m => { if (out.length < DM.pick && out.indexOf(m) < 0) out.push(m); });
  if (!genReady) return out;   // 게임 파일이 다 올라오기 전에는 저장하지 않는다
  cacheDay = d; cache = out; return out;
}
function st() { const d = day(); if (!S.daily || S.daily.day !== d || !S.daily.v2) { S.daily = { day: d, v2: 1, done: {}, paid: false }; } return S.daily; }
const allId = () => 'daily-' + st().day + '-all';
const isDone = m => !!st().done[m.id];
const count = () => today().filter(isDone).length;
const paid = () => !!st().paid || S.ledger.some(l => l.id === allId());

function complete(m) {
  const s = st(); if (s.done[m.id] || today().indexOf(m) < 0) return false;
  s.done[m.id] = Date.now();
  G.tone(880, .08, 'sine', .06); G.tone(1320, .12, 'sine', .06, .1);
  const n = count(), L = today().length;
  if (n >= L && !paid()) {
    s.paid = true; const got = G.grant(allId(), DM.reward);
    setTimeout(() => { if (got) { G.coinDelta('+' + DM.reward); G.sfx.coin(); } G.hint('오늘의 미션 ' + L + '개를 모두 끝냈어요! 보상 ' + DM.reward + '냥을 받았어요. 내일 새 미션이 나와요', 6800); celebrate(); }, 900);
  } else setTimeout(() => G.hint('오늘의 미션 완료 · ' + m.name + ' (' + n + '/' + L + ')' + (n < L ? ' · ' + (L - n) + '개 더 하면 ' + DM.reward + '냥' : ''), 5600), 900);
  G.saveNow(); syncBadge(); redraw(); return true;
}
/* ---------- 기존 체험의 성공 신호 ---------- */
const oldShop = id => RM && D.realMap.shops.some(s => s.id === id && s.since);
function check(m, name, a) {
  switch (m.kind) {
    case 'arrive': return name === 'arrive' && a && a.id === m.place;
    case 'bagBite': return name === 'bagBite' && (!m.shop || (a && a.shop === m.shop));
    case 'lunchBite': return name === 'lunchBite' && a && a.kind === 'table';
    case 'pouch': return name === 'pouch' && a === m.pouch;
    case 'realShop': return name === 'realShop' && oldShop(a);
    case 'stamp': return name === 'stamp' && a === m.stamp;
    case 'tap': return name === 'thingTap' && a === m.thing;
    case 'enter': return name === 'indoor' && a === m.room;
    case 'near': return false;   // 아래 update에서 거리로 잰다
    default: return name === m.kind;   // bikeDone, camelDone, palaceTicket, spot, bookRead, ringMade, napDone, photoDone, exhibitDone, notebook, pilsa, skate
  }
}
hooks.on.push((name, a) => { today().forEach(m => { if (!isDone(m) && check(m, name, a)) complete(m); }); });
/* 월간 도장(town3 api.stamp)을 부르는 체험(인왕산 등산 · 강아지런)도 듣는다. 이미 이달 도장이 찍혀 있어도 오늘 미션은 체크된다 */
if (api.stamp) { const st0 = api.stamp; api.stamp = function (id) { G.emit('stamp', id); return st0.apply(this, arguments); }; }
/* 신호가 따로 없는 체험: 상태를 살핀다(조계사 필사 완료 · 스케이트 신고 얼음 위 10초) */
let skateT = 0, pilsaSeen = !!(S.temple && S.temple.done && S.temple.day === day());
let skateLast = 0, lastIn = null, nearT = 0;
hooks.update.push(() => {
  const ind = G.indoor(); if (ind !== lastIn) { lastIn = ind; if (ind) G.emit('indoor', ind); }
  const now0 = performance.now(); if (now0 - nearT > 400 && !ind) { nearT = now0; today().forEach(m => { if (m.kind === 'near' && !isDone(m) && Math.hypot(P.x - m.x, P.z - m.z) < 4) complete(m); }); }
  if (!pilsaSeen && S.temple && S.temple.done && S.temple.day === day()) { pilsaSeen = true; G.emit('pilsa'); }
  if (api.skate && api.skate() && ((api.onIce && api.onIce(P.x, P.z)) || (api.showOn && api.showOn()))) { const now = performance.now(); skateT += skateLast ? Math.min(.5, (now - skateLast) / 1000) : 0; skateLast = now; if (skateT >= 10) { skateT = -1e9; G.emit('skate'); } } else skateLast = 0;   // 실제 시간으로 잰다(느린 기기에서 프레임이 적어도 10초)
});

/* ---------- 길 안내 ---------- */
function guide(m) {
  G.closeSheet();
  if (m.kind === 'pouch') {
    const t = G.things.find(t => t.id === 'pouch:' + m.pouch);
    if (t && !G.indoor()) { G.setDestination(t.ax, t.az); G.hint(m.name + ' · 도착하면 바닥 가까이 복주머니를 눌러요', 5200); return; }
  }
  if (G.indoor()) { G.hint('먼저 문으로 나간 뒤 다시 눌러요', 4000); return; }
  const t = m.at && G.things.find(t => t.id === m.at && t.enabled());
  if (t && typeof t.ax === 'number') { G.setDestination(t.ax, t.az); G.hint(m.name + ' · 그 자리까지 걸어가요. ' + m.how, 6200); return; }
  if (typeof m.guide === 'string' && api.follow) { api.follow(m.guide); setTimeout(() => { if (!G.sheetOpen()) G.hint(m.how, 5600); }, 2600); return; }
  if (m.guide && typeof m.guide === 'object') { G.setDestination(m.guide.x, m.guide.z); G.hint(m.name + ' · 그 자리까지 걸어가요', 4200); }
}

/* ---------- 미션 창(쿠폰 창과 같은 한지 카드) ---------- */
let sheetRef = null;
function redraw() { if (G.sheetOpen() === 'mission' && sheetRef) { sheetRef.textContent = ''; draw(sheetRef); } }
function draw(sheet) {
  sheetRef = sheet; const list = today(), n = count(), d = st().day, L = list.length;
  const head = el('header'); const t = el('h2', '', '오늘의 미션'); t.id = 'sheet-t'; head.appendChild(t);
  const x = btn('x round', '×', G.closeSheet); x.setAttribute('aria-label', '미션 창 닫기'); x.title = '닫기'; head.appendChild(x); sheet.appendChild(head);
  sheet.appendChild(el('p', 'lead', Number(d.slice(5, 7)) + '월 ' + Number(d.slice(8)) + '일 · 셋 다 하면 ' + DM.reward + '냥'));
  const bar = el('div', 'mbar'); const fill = el('i'); fill.style.width = Math.round(n / L * 100) + '%'; bar.appendChild(fill);
  bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', String(L)); bar.setAttribute('aria-valuenow', String(n)); bar.setAttribute('aria-label', '오늘의 미션 ' + n + '/' + L);
  sheet.appendChild(bar);
  const pr = el('div', 'mprize' + (paid() ? ' got' : ''));
  pr.appendChild(el('b', '', paid() ? '보상 ' + DM.reward + '냥 받았어요' : n + '/' + L + ' · 셋 다 하면 ' + DM.reward + '냥'));
  sheet.appendChild(pr);
  list.forEach((m, i) => {
    const done = isDone(m), card = el('div', 'tk' + (done ? ' got' : ''));
    const l = el('div', 'tl'); l.appendChild(el('b', 'amt', done ? '✓' : String(i + 1))); l.appendChild(el('span', 'kd', done ? '완료' : '미션')); card.appendChild(l);
    const mm = el('div', 'tm'); mm.appendChild(el('p', 'tn', m.name)); mm.appendChild(el('p', 'td', m.how)); card.appendChild(mm);
    const go = btn('tb', done ? '했어요' : '길 안내', () => guide(m)); go.disabled = done; go.setAttribute('aria-label', m.name + ' · ' + (done ? '완료' : '길 안내')); card.appendChild(go);
    sheet.appendChild(card);
  });
  sheet.appendChild(el('p', 'use', '한국 시간 자정에 새 미션 세 개로 바뀌어요. 미션은 사람마다 달라요. 게임 속 엽전(냥)이라 실제 돈과 관계없어요.'));
}
hooks.sheets = hooks.sheets || {};
hooks.sheets.mission = draw;
const bt = document.getElementById('mission');
function openMission() { G.openSheet('mission'); G.sheetEl.classList.add('coupon', 'mission'); if (bt) bt.setAttribute('aria-expanded', 'true'); }
if (bt) bt.addEventListener('click', () => { if (G.sheetOpen() === 'mission') G.closeSheet(); else openMission(); });
hooks.on.push(name => { if (name === 'sheetClosed') { G.sheetEl.classList.remove('mission'); if (bt) bt.setAttribute('aria-expanded', 'false'); } });
function celebrate() { if (!bt) return; bt.classList.remove('pop'); void bt.offsetWidth; bt.classList.add('pop'); }

/* 하단 엽전 지갑: 오늘의 미션 요약 */
function board() {
  const list = today(), n = count(), b = el('div', 'daily'), d = st().day;
  b.appendChild(el('h3', '', '오늘의 미션 · ' + Number(d.slice(5, 7)) + '월 ' + Number(d.slice(8)) + '일 · ' + n + '/' + list.length));
  list.forEach(m => { const done = isDone(m), r = el('p', done ? 'done' : ''); r.appendChild(el('span', 'st', done ? '●' : '○')); r.appendChild(document.createTextNode(' ' + m.name + (done ? ' · 완료' : ''))); b.appendChild(r); });
  b.appendChild(el('p', 'small', paid() ? '오늘 보상 ' + DM.reward + '냥을 받았어요.' : '셋 다 하면 ' + DM.reward + '냥. 오른쪽 위 미션 단추에서 길 안내를 받을 수 있어요.'));
  return b;
}
const prevWallet = hooks.wallet;
hooks.wallet = sheet => { sheet.appendChild(board()); if (prevWallet) prevWallet(sheet); };

/* 미션 단추 숫자(남은 미션) */
function syncBadge() {
  if (!bt) return; const left = today().length - count(), b = bt.querySelector('b');
  if (b) { b.textContent = left > 0 ? String(left) : '✓'; }
  bt.classList.toggle('clear', left <= 0);
  bt.setAttribute('aria-label', '오늘의 미션' + (left > 0 ? ' · ' + left + '개 남음' : ' · 모두 완료'));
}
let lastDay = day();
setTimeout(() => { try { buildGen(); } catch (e) { GEN = []; } genReady = true; cache = []; cacheDay = ''; syncBadge(); redraw(); }, 0);   // 다른 동네 기능 파일이 물건을 다 올린 뒤
hooks.update.push(() => { const d = day(); if (d !== lastDay) { lastDay = d; skateT = 0; pilsaSeen = false; syncBadge(); redraw(); } });   // 자정이 지나면 새 미션
/* 오늘 처음 들어왔을 때 한 번: 미션 창을 열어 세 개를 보여 준다(다른 창이 열려 있으면 안내만) */
if (S.dailyTold !== day()) {
  S.dailyTold = day(); G.saveNow();
  setTimeout(() => { if (!G.sheetOpen() && !G.firstVisit) openMission(); else G.hint('오늘의 미션 ' + today().length + '개가 나왔어요 · 오른쪽 위 미션 단추', 5600); celebrate(); }, G.firstVisit ? 9000 : 3600);
}

api.daily = { today: () => today().map(m => ({ id: m.id, name: m.name, kind: m.kind, done: isDone(m) })), count, day, paid, open: openMission,
  complete: id => { const m = today().find(x => x.id === id); return m ? complete(m) : false; }, state: st, sync: syncBadge,
  gen: () => GEN.map(m => m.id + ' | ' + m.area + ' | ' + m.name), force: ids => { cache = ids.map(id => DM.pool.find(m => m.id === id) || GEN.find(m => m.id === id)).filter(Boolean); cacheDay = day(); syncBadge(); redraw(); } };   // force: 검수용(정해진 미션 세 개로)
});
})();
