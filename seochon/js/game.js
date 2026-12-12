/* 한국이랑 · 서촌이랑 첫 구간: 이동, 주문, 착석, 지갑, 화면 조작 */
(function () {
'use strict';
const $ = s => document.querySelector(s);
if (!window.THREE || !HG.world) { $('#fail').hidden = false; return; }
const D = HG.data, T = D.tune, TX = D.text, W = HG.world;
/* 아래 띠(지도·엽전·소리) 색: 컬러표(data.js palette.ui)에서 가져와 CSS 변수로 넣는다 */
(function barColors() {
  const U = (D.palette && D.palette.ui) || null, PAL = W.PAL || {}; if (!U) return;
  const rgba = (k, a) => { const c = new THREE.Color(PAL[k] !== undefined ? PAL[k] : k); return 'rgba(' + Math.round(c.r * 255) + ',' + Math.round(c.g * 255) + ',' + Math.round(c.b * 255) + ',' + a + ')'; };
  const st = document.documentElement.style;
  st.setProperty('--bar-band', rgba(U.band, U.bandA)); st.setProperty('--bar-text', rgba(U.text, 1)); st.setProperty('--bar-line', rgba(U.line, U.lineA));
  st.setProperty('--coin', rgba(U.coin, 1)); st.setProperty('--bar-map', rgba(U.map, 1));
  /* 안내 말풍선·이름표·버튼·지도 카드도 같은 컬러표: 바탕은 먹빛, 글자와 테두리는 한지, 엽전은 호박빛 */
  st.setProperty('--ivory', rgba(U.text, 1)); st.setProperty('--ink', rgba('ink', 1)); st.setProperty('--line', rgba(U.line, U.lineA));
  st.setProperty('--band', rgba(U.band, U.hintA || .5)); st.setProperty('--band-strong', rgba(U.band, U.bandStrongA));
})();
const reduceMotion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const sstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };

/* ================= 저장(게스트: 이 브라우저에만) ================= */
const kstDay = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
let storageOK = true;
function readSave() {
  try { localStorage.setItem('__hg_t', '1'); localStorage.removeItem('__hg_t'); let raw = localStorage.getItem(D.storageKey); if (!raw) raw = (D.oldStorageKeys || []).map(k => localStorage.getItem(k)).find(Boolean) || null; return raw ? JSON.parse(raw) : null; }   // 예전 저장 이름(운영 첫 판)의 기록을 이어 읽는다. 다음 저장부터는 새 이름
  catch (e) { storageOK = false; return null; }
}
function writeSave() { if (!storageOK) return; try { localStorage.setItem(D.storageKey, JSON.stringify(S)); } catch (e) { storageOK = false; } }
let S = readSave(), firstVisit = false, dailyGift = 0;
const today = kstDay();
function grant(id, amt) { if (S.ledger.some(l => l.id === id)) return false; S.coins += amt; S.ledger.push({ id, amt, t: Date.now() }); return true; }
/* 한 주문(id)에는 엽전을 한 번만 뺀다 */
function charge(id, amt) {
  if (S.ledger.some(l => l.id === id)) return 'dup';
  if (S.coins < amt) return 'short';
  S.coins -= amt; S.ledger.push({ id, amt: -amt, t: Date.now() });
  if (hooks.charged) try { hooks.charged(id, amt); } catch (e) { /* 쿠폰(coupons.js)이 결제를 막지 않게 */ }
  if (S.ledger.length > 80) S.ledger = S.ledger.filter((l, i) => l.id === 'welcome' || i >= S.ledger.length - 60);
  return 'ok';
}
if (!S || typeof S.coins !== 'number' || !Array.isArray(S.ledger)) {
  S = { v: 1, coins: 0, ledger: [], lastVisit: today, order: null, pos: null, walked: [] };
  firstVisit = true; grant('welcome', D.grants.welcome);
} else if (S.lastVisit !== today) { if (grant('daily-' + today, D.grants.daily)) dailyGift = D.grants.daily; S.lastVisit = today; }
if (!Array.isArray(S.walked)) S.walked = [];
if (!Array.isArray(S.bags)) S.bags = [];
if (!S.outfit) S.outfit = D.startOutfit;   // 저장된 옷이 없으면 첫 옷(색동 한복). 나중에 고른 옷이 저장돼 있으면 그것이 먼저다
/* 다른 파일(town.js)이 끼어드는 자리 */
const hooks = { update: [], ctx: [], sat: [], stand: [], place: [], sheet: null, cam: null, tap: [], on: [], manual: [], leftHold: [], camGates: [], camSolids: [] };   // camGates: 걸어서 지나는 궁문(카메라가 문 아래로 낮게 지나간다, updateCamera)   // leftHold: 왼손에 봉투 · 컵을 들고 있으면 true(그때는 오른손으로 먹는다)   // manual: 내가 직접 바닥을 누르거나 멈췄을 때(동행·길 따라가기를 푼다)
const emit = (name, a, b) => { for (let i = 0; i < hooks.on.length; i++) hooks.on[i](name, a, b); };
const posFresh = S.pos && (Date.now() - S.pos.t < 30 * 60e3);
if (S.order && (S.order.done || (!S.order.paid && !posFresh))) S.order = null;
writeSave();

/* 가게 실내의 걷는 구역과 의자를 바깥과 같은 목록에 올린다(길찾기·착석 함수를 그대로 쓰려고) */
const IN = D.interiors || {};
Object.keys(IN).forEach(id => {
  const I = IN[id], ox = I.origin.x, oz = I.origin.z; I.id = id; I.name = D.partners[I.partner].signName; I.kind = I.kind || 'shop';
  I.walk.forEach((r, i) => D.walk.push({ id: id + i, name: I.name, indoor: id, x1: r.x1 + ox, x2: r.x2 + ox, z1: r.z1 + oz, z2: r.z2 + oz }));
  I.seats.forEach(s => D.seats.push({ id: id + '-' + s.id, key: s.id, kind: s.kind || 'shop', indoor: id, label: s.label || '빈 의자', x: s.x + ox, z: s.z + oz, h: s.h, ax: (s.ax === undefined ? s.x : s.ax) + ox, az: (s.az === undefined ? s.z : s.az) + oz }));
});
if (S.meal && S.meal.state === 'done') S.meal = null;
if (S.meal && (!IN[S.meal.shop] || IN[S.meal.shop].selfServe)) S.meal = null;   // 앉아서 주문하던 예전 판의 기록은 지운다(그 가게는 이제 포장만 한다). 2026-12-12 #61: 지운 가게의 기록도

/* ================= 걷는 구역과 길찾기 ================= */
const R = D.walk;
/* 걷는 구역은 두 가지: 직사각형(x1..x2, z1..z2)과 실측 지도 길 선분(seg: 양 끝 ax,az → bx,bz, 반폭 hw. 대각선·굽은 길).
   선분도 x1..z2(반폭만큼 넓힌 바깥 상자)를 같이 가져서 상자만 보는 예전 코드가 그대로 돈다 */
R.forEach(r => { if (r.seg) { r.x1 = Math.min(r.ax, r.bx) - r.hw; r.x2 = Math.max(r.ax, r.bx) + r.hw; r.z1 = Math.min(r.az, r.bz) - r.hw; r.z2 = Math.max(r.az, r.bz) + r.hw; } });
const segT = (r, x, z) => { const dx = r.bx - r.ax, dz = r.bz - r.az, L = dx * dx + dz * dz; return L ? clamp(((x - r.ax) * dx + (z - r.az) * dz) / L, 0, 1) : 0; };
const inRect = (r, x, z) => {
  if (!(x >= r.x1 - 1e-6 && x <= r.x2 + 1e-6 && z >= r.z1 - 1e-6 && z <= r.z2 + 1e-6)) return false;
  if (!r.seg) return true;
  const t = segT(r, x, z), qx = r.ax + (r.bx - r.ax) * t - x, qz = r.az + (r.bz - r.az) * t - z; return qx * qx + qz * qz <= r.hw * r.hw + 1e-6;
};
/* 빠른 찾기: 6칸 격자에 구역 번호를 넣어 둔다(구역이 수백 개라 매번 다 훑지 않게) */
const GC = 6, GRID = new Map(), gkey = (i, j) => i * 100003 + j;
R.forEach((r, n) => { for (let i = Math.floor(r.x1 / GC); i <= Math.floor(r.x2 / GC); i++) for (let j = Math.floor(r.z1 / GC); j <= Math.floor(r.z2 / GC); j++) { const k = gkey(i, j); let a = GRID.get(k); if (!a) GRID.set(k, a = []); a.push(n); } });
const NONE = [];
const near = (x, z) => GRID.get(gkey(Math.floor(x / GC), Math.floor(z / GC))) || NONE;
/* 걷는 구역 안의 막힌 자리(동상 받침대 같은 것). D.blocks: [{ x1, x2, z1, z2 }] */
const BL = D.blocks || [];
const blockAt = (x, z, m) => { m = m || 0; for (let i = 0; i < BL.length; i++) { const b = BL[i]; if (x > b.x1 - m && x < b.x2 + m && z > b.z1 - m && z < b.z2 + m) return b; } return null; };
const inAny = (x, z) => { const a = near(x, z); for (let i = 0; i < a.length; i++) if (inRect(R[a[i]], x, z)) return true; return false; };
const inWalk = (x, z) => inAny(x, z) && !blockAt(x, z);
/* 땅 높이(산길): 걷는 구역에 y(평평한 높이)나 gy(한 방향으로 오르는 비탈)가 있으면 그 값을 쓴다 */
function groundY(x, z) {
  const a = near(x, z);
  for (let k = 0; k < a.length; k++) { const r = R[a[k]]; if ((r.y === undefined && !r.gy) || !inRect(r, x, z)) continue; if (r.gy) { const g = r.gy, v = g.axis === 'x' ? x : z, t = Math.max(0, Math.min(1, (v - g.from) / (g.to - g.from))); return g.a + (g.b - g.a) * t; } return r.y; }
  return 0;
}
const faceOf = (x, z) => { const a = near(x, z); for (let k = 0; k < a.length; k++) { const r = R[a[k]]; if (r.f !== undefined && inRect(r, x, z)) return r.f; } return null; };
const rectsOf = (x, z) => { const a = near(x, z), o = []; for (let k = 0; k < a.length; k++) if (inRect(R[a[k]], x, z)) o.push(a[k]); return o.sort((p, q) => p - q); };
const clampRect = (r, x, z) => {
  if (!r.seg) return { x: clamp(x, r.x1, r.x2), z: clamp(z, r.z1, r.z2) };
  const t = segT(r, x, z), cx = r.ax + (r.bx - r.ax) * t, cz = r.az + (r.bz - r.az) * t, dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz), k = d > r.hw * .98 ? r.hw * .98 / d : 1;
  return { x: cx + dx * k, z: cz + dz * k };
};
/* 두 구역이 만나는 곳(지나는 문). 직사각형끼리는 겹친 상자, 선분이 끼면 둘 다에 드는 한 점 */
function overlap(a, b) {
  const x1 = Math.max(a.x1, b.x1), x2 = Math.min(a.x2, b.x2), z1 = Math.max(a.z1, b.z1), z2 = Math.min(a.z2, b.z2);
  if (!(x1 <= x2 && z1 <= z2)) return null;
  if (!a.seg && !b.seg) return { x1, x2, z1, z2 };
  const pt = p => p && inRect(a, p.x, p.z) && inRect(b, p.x, p.z) ? { x1: p.x, x2: p.x, z1: p.z, z2: p.z } : null;
  if (a.seg && b.seg) {   // 끝점을 같이 쓰면 그 점, 아니면 서로 가장 가까운 점 사이
    const ends = [[a.ax, a.az], [a.bx, a.bz]];
    for (const e of ends) { const q = clampRect(b, e[0], e[1]); const r = pt(q); if (r && Math.hypot(q.x - e[0], q.z - e[1]) < a.hw) return r; }
    let best = null, bd = 1e9; for (let i = 0; i <= 16; i++) { const t = i / 16, x = a.ax + (a.bx - a.ax) * t, z = a.az + (a.bz - a.az) * t, q = clampRect(b, x, z), d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; best = { x: (q.x + x) / 2, z: (q.z + z) / 2 }; } }
    return pt(best) || pt(clampRect(a, best.x, best.z));
  }
  const sg = a.seg ? a : b, rc = a.seg ? b : a;
  let best = null, bd = 1e9; const n = Math.max(4, Math.ceil(Math.hypot(sg.bx - sg.ax, sg.bz - sg.az) / .4));
  for (let i = 0; i <= n; i++) { const t = i / n, x = sg.ax + (sg.bx - sg.ax) * t, z = sg.az + (sg.bz - sg.az) * t, q = { x: clamp(x, rc.x1, rc.x2), z: clamp(z, rc.z1, rc.z2) }, d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; best = q; } }
  return bd <= sg.hw ? pt(best) : null;
}
/* 이웃 구역 목록: ADJ[i]는 Map(이웃 번호 → 지나는 문) */
const ADJ = R.map(() => new Map());
R.forEach((a, i) => { const cand = new Set(); for (let gi = Math.floor(a.x1 / GC); gi <= Math.floor(a.x2 / GC); gi++) for (let gj = Math.floor(a.z1 / GC); gj <= Math.floor(a.z2 / GC); gj++) (GRID.get(gkey(gi, gj)) || NONE).forEach(j => { if (j > i) cand.add(j); });
  cand.forEach(j => { const o = overlap(a, R[j]); if (o) { ADJ[i].set(j, o); ADJ[j].set(i, o); } }); });
function segInWalk(ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(d / .3));
  for (let i = 0; i <= n; i++) { const t = i / n; if (!inWalk(ax + (bx - ax) * t, az + (bz - az) * t)) return false; }
  return true;
}
function nearestIn(list, x, z) { let best = null, bd = 1e9; list.forEach(r => { const c = clampRect(r, x, z), d = Math.hypot(c.x - x, c.z - z); if (d < bd) { bd = d; best = c; } }); return best ? { x: best.x, z: best.z, d: bd } : null; }
/* 가까운 구역만 보고 가장 가까운 길바닥(먼 곳은 격자 범위를 넓혀 가며) */
function nearestAll(x, z, only) {
  for (let rr = 1; rr <= 40; rr *= 2) { const seen = new Set(), list = []; for (let i = Math.floor(x / GC) - rr; i <= Math.floor(x / GC) + rr; i++) for (let j = Math.floor(z / GC) - rr; j <= Math.floor(z / GC) + rr; j++) (GRID.get(gkey(i, j)) || NONE).forEach(n => { if (!seen.has(n) && (!only || only.has(n))) { seen.add(n); list.push(R[n]); } });
    if (list.length) return nearestIn(list, x, z); }
  return nearestIn(only ? [...only].map(n => R[n]) : R, x, z);
}
/* 누른 곳을 갈 수 있는 지점으로 옮긴다. 길 밖 먼 곳을 눌러도 다른 구역으로 돌아가지 않는다 */
function island(x, z) {   // 지금 서 있는 곳에서 걸어서 닿는 구역들
  const seen = rectsOf(x, z), q = seen.slice();
  const has = new Set(seen); while (q.length) { const i = q.shift(); ADJ[i].forEach((o, j) => { if (!has.has(j)) { has.add(j); seen.push(j); q.push(j); } }); }
  return seen;
}
function clampToWalk(x, z, fx, fz) {
  const hitB = blockAt(x, z, .3);
  if (hitB) { const cx = clamp(fx === undefined ? x : fx, hitB.x1 - .45, hitB.x2 + .45), cz = clamp(fz === undefined ? z : fz, hitB.z1 - .45, hitB.z2 + .45), inside = cx > hitB.x1 - .45 && cx < hitB.x2 + .45 && cz > hitB.z1 - .45 && cz < hitB.z2 + .45;
    if (!inside || fx === undefined) { const dl = x - (hitB.x1 - .45), dr = (hitB.x2 + .45) - x, dn = z - (hitB.z1 - .45), ds = (hitB.z2 + .45) - z, mn = Math.min(dl, dr, dn, ds); if (fx !== undefined) { x = cx; z = cz; } else if (mn === dl) x = hitB.x1 - .45; else if (mn === dr) x = hitB.x2 + .45; else if (mn === dn) z = hitB.z1 - .45; else z = hitB.z2 + .45; }
    else { x = fx; z = fz; } }
  if (fx === undefined) return inWalk(x, z) ? { x, z } : nearestAll(x, z);
  const isl = island(fx, fz);
  const islS = new Set(isl); if (rectsOf(x, z).some(i => islS.has(i))) return { x, z };
  /* 길 밖(잔디·건물·먼 하늘 쪽)을 눌렀다: 누른 방향을 따라 먼 쪽부터 살펴, 크게 돌아가지 않고 걸어서 닿는 가장 먼 길바닥을 목적지로 삼는다.
     예전에는 곧은 선으로 못 가면 지금 서 있는 칸의 끝까지만 가서, 좁은 다리·문이 있는 궁 안과 광장에서 몇 걸음만 가고 멈췄다 */
  const D0 = Math.hypot(x - fx, z - fz), n = Math.max(1, Math.ceil(D0 / 1.5));
  for (let i = n; i >= 1; i--) {
    const t = i / n, sx = fx + (x - fx) * t, sz = fz + (z - fz) * t, c = nearestAll(sx, sz, islS); if (!c || c.d > 2.6) continue;
    const dd = Math.hypot(c.x - fx, c.z - fz); if (dd < .4) continue;
    if (segInWalk(fx, fz, c.x, c.z)) return c;
    const p = findPath(fx, fz, c.x, c.z); if (p.length && pathLen(fx, fz, p) <= dd * 1.6 + 6) return c;
  }
  const all = nearestAll(x, z, islS);
  if (all && (all.d <= 2.5 || segInWalk(fx, fz, all.x, all.z))) return all;
  return nearestIn(rectsOf(fx, fz).map(i => R[i]), x, z) || all || { x: fx, z: fz };
}
/* 막힌 자리를 돌아가는 길: 곧은 선이 받침대를 지나면 가까운 모서리를 거쳐 간다 */
function segHits(ax, az, bx, bz, b, m) {   /* 선분이 받침대(여유 m) 안을 2cm 넘게 지나는가 */
  let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az, clip = (p, q) => { if (Math.abs(p) < 1e-9) return q > 0; const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true; };
  return clip(-dx, ax - (b.x1 - m)) && clip(dx, (b.x2 + m) - ax) && clip(-dz, az - (b.z1 - m)) && clip(dz, (b.z2 + m) - az) && (t1 - t0) * Math.hypot(dx, dz) > .02;
}
function around(ax, az, bx, bz, skip) {
  let B = null; for (let i = 0; i < BL.length; i++) if (skip.indexOf(BL[i]) < 0 && segHits(ax, az, bx, bz, BL[i], 0)) { B = BL[i]; break; }
  if (!B) return [];
  const m = .6, cs = [[B.x1 - m, B.z1 - m], [B.x2 + m, B.z1 - m], [B.x2 + m, B.z2 + m], [B.x1 - m, B.z2 + m]].map(c => ({ x: c[0], z: c[1] })).filter(c => inWalk(c.x, c.z));
  const inR = inAny, segR = (p, q) => { const d = Math.hypot(q.x - p.x, q.z - p.z), n = Math.max(1, Math.ceil(d / .3)); for (let i = 0; i <= n; i++) { const t = i / n; if (!inR(p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t)) return false; } return true; };
  const A = { x: ax, z: az }, Z = { x: bx, z: bz }, len = (p, q) => Math.hypot(p.x - q.x, p.z - q.z); let best = null, bl = 1e9, mg = .02;
  const free = (p, q) => !segHits(p.x, p.z, q.x, q.z, B, mg) && segR(p, q);
  const tryP = list => { let prev = A, l = 0; for (let i = 0; i < list.length; i++) { if (i ? !free(prev, list[i]) : (!segR(prev, list[i]) || segHits(prev.x, prev.z, list[i].x, list[i].z, B, 0))) return; l += len(prev, list[i]); prev = list[i]; } if (!segR(prev, Z) || segHits(prev.x, prev.z, Z.x, Z.z, B, 0)) return; l += len(prev, Z); if (l < bl) { bl = l; best = list; } };
  cs.forEach(c => tryP([c])); cs.forEach(c => cs.forEach(d => { if (c !== d) tryP([c, d]); })); if (!best) cs.forEach(c => cs.forEach(d => cs.forEach(e => { if (c !== d && d !== e && c !== e) tryP([c, d, e]); })));
  if (!best) return [];
  /* 돌아가는 길이 다른 받침대를 지나면 그것도 돌아간다 */
  const out = [], sk = skip.concat([B]); let px = ax, pz = az; best.concat([Z]).forEach((c, i) => { around(px, pz, c.x, c.z, sk).forEach(e => out.push(e)); if (i < best.length) out.push(c); px = c.x; pz = c.z; });
  return out;
}
function findPath(sx, sz, tx, tz) { return wallRoute(sx, sz, detour(sx, sz, findPath0(sx, sz, tx, tz))); }
function detour(sx, sz, pts) {   /* 경유점 사이 곧은 선이 받침대(포장마차·동상)를 지나면 모서리로 돌아간다 */
  if (!BL.length || !pts.length) return pts;
  const out = []; let ax = sx, az = sz; pts.forEach(b => { around(ax, az, b.x, b.z, []).forEach(c => out.push(c)); out.push(b); ax = b.x; az = b.z; }); return out;
}
function findPath0(sx, sz, tx, tz) {
  if (segInWalk(sx, sz, tx, tz)) return [{ x: tx, z: tz }];
  const S0 = rectsOf(sx, sz), T0 = new Set(rectsOf(tx, tz)); if (!S0.length || !T0.size) return [];
  /* 가장 짧은 길(다익스트라): 구역마다 들어온 문 위치를 기억해 다음 문까지 거리를 더한다 */
  const N = R.length, dist = new Float64Array(N).fill(Infinity), EX = new Float64Array(N), EZ = new Float64Array(N), prev = new Int32Array(N).fill(-2), done = new Uint8Array(N);
  const H = []; const push = (d, i) => { H.push([d, i]); let k = H.length - 1; while (k) { const p = (k - 1) >> 1; if (H[p][0] <= H[k][0]) break; [H[p], H[k]] = [H[k], H[p]]; k = p; } };
  const pop = () => { const top = H[0], last = H.pop(); if (H.length) { H[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === k) break; [H[m], H[k]] = [H[k], H[m]]; k = m; } } return top; };
  S0.forEach(i => { dist[i] = 0; EX[i] = sx; EZ[i] = sz; prev[i] = -1; push(0, i); });
  let end = -1, best = Infinity;
  while (H.length) {
    const [d, i] = pop(); if (done[i]) continue; done[i] = 1; if (d >= best) break;
    if (T0.has(i)) { const f = d + Math.hypot(tx - EX[i], tz - EZ[i]); if (f < best) { best = f; end = i; } continue; }
    ADJ[i].forEach((o, j) => { if (done[j]) return; const qx = clamp(EX[i], o.x1, o.x2), qz = clamp(EZ[i], o.z1, o.z2), nd = d + Math.hypot(qx - EX[i], qz - EZ[i]) + .01; if (nd < dist[j]) { dist[j] = nd; EX[j] = qx; EZ[j] = qz; prev[j] = i; push(nd, j); } });
  }
  if (end < 0) return [];
  const chain = []; for (let i = end; i !== -1; i = prev[i]) chain.unshift(i);
  const pts = []; let cx = sx, cz = sz;
  for (let k = 0; k < chain.length - 1; k++) {
    const o = ADJ[chain[k]].get(chain[k + 1]), m = Math.min(.3, (o.x2 - o.x1) / 2, (o.z2 - o.z1) / 2);
    let bx = 0, bz = 0, bd = 1e9;
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, px = cx + (tx - cx) * t, pz = cz + (tz - cz) * t, qx = clamp(px, o.x1 + m, o.x2 - m), qz = clamp(pz, o.z1 + m, o.z2 - m), d = Math.hypot(px - qx, pz - qz);
      if (d < bd) { bd = d; bx = qx; bz = qz; }
    }
    pts.push({ x: bx, z: bz }); cx = bx; cz = bz;
  }
  pts.push({ x: tx, z: tz });
  let px = sx, pz = sz;
  for (let i = 0; i < pts.length - 1;) { if (segInWalk(px, pz, pts[i + 1].x, pts[i + 1].z)) pts.splice(i, 1); else { px = pts[i].x; pz = pts[i].z; i++; } }
  return pts;
}
const pathLen = (x, z, pts) => pts.reduce((a, p) => { const d = Math.hypot(p.x - x, p.z - z); x = p.x; z = p.z; return a + d; }, 0);
const inPalace = (x, z) => rectsOf(x, z).some(i => R[i].palace);
function zoneName(x, z) { const i = rectsOf(x, z)[0]; return i === undefined ? '' : R[i].name; }
const indoorAt = (x, z) => { const i = rectsOf(x, z)[0]; return i === undefined ? null : (R[i].indoor || null); };

/* ================= 화면 ================= */
const canvas = $('#world');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('#fail').hidden = false; return; }
let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(pixelRatio);
const scene = new THREE.Scene();
(function sky() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  const hz = (D.palette && D.palette.day && D.palette.day.fog) || '#ece5d2';   // 지평선은 안개색과 같게 해 먼 산·건물이 하늘에 자연스럽게 묻히게
  g.addColorStop(0, '#6fa9d6'); g.addColorStop(.12, '#9fc8e3'); g.addColorStop(.24, '#d3e2e6'); g.addColorStop(.34, hz); g.addColorStop(1, hz);
  x.fillStyle = g; x.fillRect(0, 0, 4, 256); scene.background = new THREE.CanvasTexture(c);
})();
const skyTex = scene.background, roomBg = new THREE.Color(0x2e241d);
const DAYL = (D.palette && D.palette.day) || {}, hexOf = (v, d) => v ? new THREE.Color(v).getHex() : d;   // 낮 빛·안개도 컬러표(data.js palette.day)에서
const FOG_DAY = hexOf(DAYL.fog, 0xece5d2);
scene.fog = new THREE.Fog(FOG_DAY, DAYL.fogNear || 40, DAYL.fogFar || 180);
const hemi = new THREE.HemisphereLight(hexOf(DAYL.sky, 0xf2f6ff), hexOf(DAYL.ground, 0xb5a78c), DAYL.skyI || .64); scene.add(hemi);
const sun = new THREE.DirectionalLight(hexOf(DAYL.sun, 0xfff0d2), DAYL.sunI || .5); sun.position.set(40, 70, 50); scene.add(sun);
const camera = new THREE.PerspectiveCamera(60, 1, .3, 460);
/* 바깥 장면은 outG, 가게 실내는 가게마다 한 묶음. 실내에 있을 때는 바깥을, 바깥에 있을 때는 실내를 그리지 않는다 */
const outG = new THREE.Group(); scene.add(outG);
const mkG = new THREE.Group(); outG.add(mkG);   // 시장의 잔 소품과 상인: 시장이 가까울 때만 그린다
const world = W.build(outG);
const rooms = {};
Object.keys(IN).forEach(id => { rooms[id] = HG.interior.build(id); scene.add(rooms[id].g); });
if (document.fonts && document.fonts.load) {
  const all = world.signs.map(s => s.text + (s.o.lines ? s.o.lines.join('') : '')).join('');
  Promise.all([document.fonts.load('40px Jua', all), document.fonts.load('40px Gaegu', all)]).then(() => world.redrawSigns()).catch(() => {});
}

/* ================= 아바타 ================= */
if (!D.outfits[S.outfit] || S.outfit === 'basic' || S.outfit === 'hwangto' || (S.outfit === 'saekdong' && !(S.owned || []).includes('saekdong'))) S.outfit = D.startOutfit;   // 예전 첫 옷(황토·색동)은 고른 옷이 아니었다 → 지금 첫 옷으로. 색동은 한복집에서 산 경우만 유지   // 옛 기본 옷(basic·황토 한복)은 고른 옷이 아니라 그때의 첫 옷이었다 → 지금 첫 옷으로
/* 갈아입는 아바타는 치마 없이 뼈대를 만들고(치마·스란단·색동은 표를 단 부품으로 숨겨 둔다) 바로 지금 옷을 입힌다 */
const avatar = W.buildAvatar(Object.assign({}, D.outfits[D.startOutfit], { wardrobe: true, skirt: 0, hem: 0, saek: null, bun: false }))   /* 머리는 남녀 구분 없는 짧은 머리(정수리 묶음 없음) */; W.dressAvatar(avatar, D.outfits[S.outfit]);
/* 한복집에서 고른 머리·신발·장신구(S.look). 없거나 모르는 값이면 처음 것(짧은 머리·흰 고무신·없음) */
{ const WD = D.wardrobe, ok = (c, v) => WD[c].items.some(it => it.id === v); S.look = S.look || {}; ['hair', 'shoe', 'acc'].forEach(c => { if (!ok(c, S.look[c])) S.look[c] = WD[c].items[0].id; }); }
const lookStyle = l => ({ hair: l.hair, acc: l.acc, shoe: D.wardrobe.shoe.items.find(it => it.id === l.shoe).col });
W.styleAvatar(avatar, lookStyle(S.look), D.outfits[S.outfit]);
scene.add(avatar.root);
const P = {
  x: D.spawn.x, z: D.spawn.z, h: D.spawn.h, speed: 0, phase: 0, gait: 0, time: 0,
  mx: 0, mz: -1, path: [], pathRun: false, pending: null, mode: 'free', seat: null, tw: null, after: null, keyT: 0,
  carry: 0, sit: 0, atTable: false, pick: 0, eat: 0, eatHit: false, eatFn: null, eatKind: '', wave: 0, stir: 0, stirA: 0, lastSafe: { x: D.spawn.x, z: D.spawn.z }
};
const busyCourse = S.courses && Object.keys(S.courses).some(k => S.courses[k].on || S.courses[k].food);   // 크루와 가던 길이거나 따릉이로 가던 중이면 그 자리에서 잇는다
if ((S.order || S.meal || S.bags.length || busyCourse || S.bikeTrip) && S.pos && inWalk(S.pos.x, S.pos.z)) {
  P.x = S.pos.x; P.z = S.pos.z; P.h = S.pos.h || 0;
  const rid = indoorAt(P.x, P.z); if (rid) { P.x = IN[rid].origin.x + IN[rid].doorX; P.z = IN[rid].origin.z - .75; P.h = Math.PI; }   // 실내에서 새로고침하면 문 안쪽에 선다
  P.lastSafe = { x: P.x, z: P.z };
}
/* 젓가락: 면을 먹을 때만 손에 보인다 */
const handSticks = new THREE.Group(); handSticks.position.set(0, -.25, .03); handSticks.visible = false; avatar.armR.add(handSticks);
[-1, 1].forEach(k => { const m = W.part(handSticks, W.uCyl, 0x7a5236, k * .012, -.09, .02, .0045, .24, .0045); m.rotation.x = .25; });
/* 젓가락 끝에 붙는 음식: 면은 가닥이 아래로 늘어져 입까지 따라 올라가고, 입에 닿으면 빨려 들어가듯 짧아진다. 탕수육·단무지는 한 점 */
const stickFood = new THREE.Group(); stickFood.position.set(0, -.2, -.008); handSticks.add(stickFood);
const foodMat = new THREE.MeshLambertMaterial({ color: 0xf0dca0 }), _fq = new THREE.Quaternion();
const strands = [0, 1, 2, 3, 4].map(i => { const m = new THREE.Mesh(W.uCyl, foodMat); m.userData.o = [(i - 2) * .009, (i % 2 ? .006 : -.006)]; stickFood.add(m); return m; });
const foodKnot = new THREE.Mesh(W.uSphLo, foodMat); stickFood.add(foodKnot);
const stickState = { len: 0, lump: false };
/* 손으로 집어 먹는 가게 음식(빵 한 조각): 접시로 손이 간 뒤 입까지 손에 붙어 간다 */
const handBite = new THREE.Mesh(W.uSphLo, new THREE.MeshLambertMaterial({ color: 0xb5762f })); handBite.position.set(0, -.3, .05); handBite.scale.set(.065, .05, .058); handBite.visible = false; avatar.armR.add(handBite);
function updateHandBite() {
  const f = P.eatFood, w = 1 - P.eat, on = P.eat > 0 && P.eatKind === 'hand' && !!f && !!f.hand && w > .24 && !P.eatHit; handBite.visible = on; if (dishOn && dishOn.pick) dishOn.pick(on); if (!on) return;
  const arm = P.eatLeft ? avatar.armL : avatar.armR; if (handBite.parent !== arm) arm.add(handBite); if (handBite.material.color.getHex() !== f.col) handBite.material.color.setHex(f.col);
  handBite.position.set(0, -.3, .05); const k = sstep(.3, .4, w) * (1 - sstep(.5, .55, w)); if (k > .01) { avatar.mouth.getWorldPosition(_mb); arm.worldToLocal(_mb); handBite.position.lerp(_mb, .9 * k); }   // 한 입이 입 앞에서 멈추지 않고 입까지 닿는다
}
function updateStickFood() {
  const f = P.eatFood, w = 1 - P.eat;
  if (!f) { stickFood.visible = false; stickState.len = 0; return; }
  const on = sstep(.24, .34, w) * (1 - sstep(.52, .68, w)); stickFood.visible = on > .02; stickState.len = f.lump ? 0 : .15 * on; stickState.lump = !!f.lump && on > .02; if (!stickFood.visible) return;
  if (foodMat.color.getHex() !== f.col) foodMat.color.setHex(f.col);
  if (!stickFood.userData.base) stickFood.userData.base = stickFood.position.clone(); stickFood.position.copy(stickFood.userData.base); { const k = sstep(.4, .48, w) * (1 - sstep(.54, .6, w)); if (k > .01 && stickFood.parent) { avatar.mouth.getWorldPosition(_mb); stickFood.parent.worldToLocal(_mb); stickFood.position.lerp(_mb, .85 * k); } }   // 젓가락 끝 음식이 입 앞에서 멈추지 않고 입까지 닿는다
  handSticks.getWorldQuaternion(_fq); stickFood.quaternion.copy(_fq).invert();   // 가닥은 팔이 어떻게 움직여도 바닥을 향해 늘어진다
  if (f.lump) { strands.forEach(m => { m.visible = false; }); foodKnot.visible = true; foodKnot.position.set(0, -.012, 0); foodKnot.scale.set(f.flat ? .03 : .028, f.flat ? .01 : .022, .026); return; }
  foodKnot.visible = true; foodKnot.position.set(0, -.004, 0); foodKnot.scale.set(.027, .016, .02);
  strands.forEach((m, i) => { const L = Math.max(.004, .15 * on * (.72 + .07 * i)), sway = reduceMotion ? 0 : Math.sin(P.time * 9 + i * 1.7) * .1 * on; m.visible = true; m.scale.set(.0055, L, .0055); m.rotation.z = sway; m.position.set(m.userData.o[0] + Math.sin(sway) * L / 2, -L / 2, m.userData.o[1]); });
}
/* 잔을 손에 들고 있는 동안(탁자의 잔은 그동안 비운다) */
const _ma = new THREE.Vector3(), _mb = new THREE.Vector3();
const mouthDist = obj => { obj.getWorldPosition(_ma); avatar.mouth.getWorldPosition(_mb); return _ma.distanceTo(_mb); };   // 검사용: 손에 든 것과 입 사이 거리
/* 가게 안 자리에서는 카메라가 남쪽에 있다. 서쪽을 보고 앉으면 오른손이 몸 뒤로 가려지므로 카메라 쪽 손(왼손)으로 먹는다 */
const eatSide = () => !!indoor && !!P.seat && P.seat.kind === 'shop' && Math.sin(P.h) < -.3 && !hooks.leftHold.some(f => f());   /* 카메라 쪽(왼손)으로 먹되, 왼손에 봉투를 들고 있으면 빈 오른손으로 */
const cupUp = () => { const w = 1 - P.eat; return P.eat > 0 && P.eatKind === 'cup' && w > .2 && w < .92; };
/* 공동 식탁의 동네 손님(연출용 인물. 실제 접속자가 아니다) */
const npcA = W.buildAvatar({ top: 0xd9a441, pants: 0x5a6672, shoe: 0x3a2a22, hair: 0x8c8782, bun: false });
npcA.root.position.set(D.npcSeat.x, 0, D.npcSeat.z); npcA.root.rotation.y = D.npcSeat.h; outG.add(npcA.root);
const npc = { speed: 0, gait: 0, phase: 0, time: 0, sit: 1, atTable: true, wave: 0, eat: 0, nextEat: 3 };
(function npcTray() { const t = W.buildTray(); ['tteok', 'jeon', 'gimbap'].forEach((id, i) => t.slots[i].add(W.banchanGroup(id))); t.g.position.set(D.npcSeat.x + .6, .635, D.npcSeat.z); t.g.rotation.y = Math.PI / 2; outG.add(t.g); })();

/* ================= 도시락판과 반찬 ================= */
const tray = W.buildTray(); tray.g.visible = false; let trayOnTable = false;
const BAN = {}; D.banchan.forEach(b => BAN[b.id] = b);
(D.marketShops || []).forEach(m => { if (!m.stall && !BAN[m.id]) BAN[m.id] = { id: m.id, x: m.x, side: m.side, name: m.item, color: m.color, shop: true }; });
function holdTray() { avatar.anchor.add(tray.g); tray.g.position.set(0, 0, 0); tray.g.rotation.set(0, 0, 0); trayOnTable = false; }
function placeTray(seat) { scene.add(tray.g); tray.g.position.set(seat.x - .62, .635, seat.z); tray.g.rotation.set(0, Math.PI / 2, 0); trayOnTable = true; myTray.x = seat.x - .62; myTray.z = seat.z; syncThing(myTray); }
function renderTray() {
  const o = S.order; tray.g.visible = !!o; if (!o) { trayOnTable = false; return; }
  tray.slots.forEach((s, i) => { while (s.children.length) s.remove(s.children[0]); if (o.items[i] && i >= (o.eaten || 0)) s.add(W.banchanGroup(o.items[i])); });
}
const flyer = new THREE.Mesh(W.uSphLo, new THREE.MeshLambertMaterial({ color: 0xffffff })); flyer.visible = false; flyer.scale.setScalar(.05); scene.add(flyer);
let fly = null;

/* ================= 누를 수 있는 물건 ================= */
const things = [], proxies = [];
const ringGeo = new THREE.RingGeometry(.86, 1, 28), proxyMat = new THREE.MeshBasicMaterial({ visible: false });
const chipsEl = $('#chips');
function addThing(t) {
  /* 실측 서촌으로 다시 깐 구역의 예전 자리 물건은 화면 · 목록에 올리지 않는다(seochon-remap.js) */
  if (!t.room && !t.keep && typeof t.x === 'number' && HG.cullOld && HG.cullOld(t.x, t.z)) { t.culled = true; t.enabled = () => false; t.ring = new THREE.Object3D(); t.proxy = new THREE.Object3D(); t.chip = document.createElement('i'); return t; }
  t.ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  t.ring.rotation.x = -Math.PI / 2; t.ring.renderOrder = 3; t.ring.visible = false; scene.add(t.ring);
  t.proxy = new THREE.Mesh(W.uBox, proxyMat); t.proxy.userData.thing = t; scene.add(t.proxy); proxies.push(t.proxy);
  t.chip = el('button', 'chip', t.label); t.chip.type = 'button'; t.chip.hidden = true; t.chip.setAttribute('aria-label', t.aria || t.label);
  t.chip.addEventListener('click', e => { e.preventDefault(); activate(t); }); t.chip._thing = t;
  chipsEl.appendChild(t.chip); t.near = false; syncThing(t); things.push(t); return t;
}
function syncThing(t) { t.gy = groundY(t.x, t.z); t.ring.position.set(t.x, t.ringY + t.gy, t.z); t.ring.scale.setScalar(t.ringR); t.proxy.position.set(t.x, t.hitY + t.gy, t.z); t.proxy.scale.set(t.hit[0], t.hit[1], t.hit[2]); t.proxy.updateMatrixWorld(); }

const MZ = D.market.dz, MKZ = 3.5 + MZ;   // 시장 통로 가운데
const MXd = D.market.dx, inMarket = (x, z) => x < -98.5 + MXd && x > -140 + MXd && z < 10.5 + MZ && z > -4 + MZ;   // 시장 바탕 좌표 기준(시장을 옮기면 같이 따라간다)
/* #72(12-12 대표 제보): 시장 좌판 앞에서 남북으로 보면 카메라가 맞은편 좌판 줄과 시장 벽 너머(밖)로 나가, 벽 전체에 큰 원형 구멍이 뚫려 보였다.
   시장 양쪽 벽(지붕까지 막힘)과 좌판 줄(차양 높이까지)을 카메라가 들어가지 않는 덩어리로 등록해, 벽을 자르지 않고 카메라가 통로 안에 머물게 한다 */
[[-2.85, -2.15, 9], [9.15, 9.85, 9], [-2.15, .95, 3.7], [6.05, 9.15, 3.7]].forEach(r => hooks.camSolids.push({ x1: -128.6 + MXd, x2: -98.4 + MXd, z1: r[0] + MZ, z2: r[1] + MZ, top: r[2] }));
[[-2.5, .65], [6.35, 9.5]].forEach(r => hooks.camSolids.push({ x1: -99.6 + MXd, x2: -98.6 + MXd, z1: r[0] + MZ, z2: r[1] + MZ, top: 9 }));   // 동쪽 입구 붉은 기둥(카메라가 기둥 뒤로 나가지 않게)
const tx0 = D.trayStand.x - .25;
for (let i = 0; i < 5; i++) { const m = W.part(mkG, W.uBox, i % 2 ? 0xefe2c4 : 0xe6d6b2, tx0, .635 + i * .028, .62 + MZ, .48, .024, .32); m.rotation.y = (i - 2) * .05; }
addThing({ id: 'trays', label: '빈 도시락판', aria: '빈 도시락판 들기', x: tx0, z: .62 + MZ, ringY: .64, ringR: .5, hitY: .9, hit: [1.3, .8, 1.1], labelY: 1.3, ax: tx0, az: 1.6 + MZ, ah: Math.PI, enabled: () => true, act: takeTray });
D.banchan.forEach(b => {
  const N = b.side === 'N', dx = b.x - .25, dz = (N ? .62 : 6.38) + MZ;
  const heap = W.banchanGroup(b.id); heap.scale.setScalar(3.2); heap.position.set(dx, .69, dz); mkG.add(heap); b.heap = heap;
  const tg = new THREE.Group(); tg.position.set(dx + .52, .7, (N ? .86 : 6.14) + MZ); tg.rotation.y = N ? .5 : -.5; mkG.add(tg); b.tongs = tg;
  [-1, 1].forEach(s => { const a = W.part(tg, W.uBox, 0xdfe2e5, 0, 0, s * .03, .36, .012, .03); a.rotation.y = s * .09; });
  W.part(tg, W.uBox, 0x9aa0a6, -.18, 0, 0, .03, .02, .07);
  b.dish = { x: dx, z: dz };
  addThing({ id: 'tongs:' + b.id, label: '집게 · ' + b.name, aria: b.name + ' 집게로 도시락판에 담기', x: dx, z: dz, ringY: .645, ringR: .62, hitY: .95, hit: [1.6, .9, 1.2], labelY: 1.12, ax: dx, az: (N ? 1.6 : 5.4) + MZ, ah: N ? Math.PI : 0, enabled: () => true, act: () => addBanchan(b.id) });
});
D.seats.forEach(s => {
  const bench = s.kind === 'bench';
  s.thing = addThing({ id: 'seat:' + s.id, room: s.indoor, label: s.label, aria: s.label + '에 앉기', x: s.x, z: s.z, ringY: .03, ringR: bench ? .95 : .36, hitY: .5, hit: bench ? (s.ns ? [1.9, 1.0, 1.0] : [1.0, 1.0, 1.9]) : [.8, 1.0, .8], labelY: 1.0, ax: s.ax, az: s.az, ah: s.h, enabled: () => P.seat !== s, act: () => startSit(s) });
});
const myTray = addThing({ id: 'mytray', label: '내 도시락', aria: '내 도시락 먹기', x: 0, z: 0, ringY: .645, ringR: .34, hitY: .75, hit: [.7, .5, .8], labelY: .95, local: true, enabled: () => trayOnTable && P.mode === 'sit' && S.order && !S.order.done, act: useTray });
D.doors.forEach(d => {
  const big = d.id === 'palace-in';
  addThing({ id: 'door:' + d.id, label: d.label, aria: d.label + (big ? ' · 경복궁 낮 산책 들어가기' : ' · 광화문 앞으로 나가기'), x: d.x, z: d.z, ringY: big ? .1 : .03, ringR: big ? 1.3 : .5, hitY: big ? 2.3 : 1.1, hit: big ? [3.6, 4.6, 1.0] : [1.5, 2.3, .7], labelY: big ? 2.4 : 2.35, ax: d.ax, az: d.az, ah: d.ah, enabled: () => true, act: () => { if (hooks.door && hooks.door(d)) return; warp(d.to); },
    walkIn: big ? (x, z) => !inPalace(P.x, P.z) && Math.hypot(P.x - d.x, P.z - d.z) < 40 && (inPalace(x, z) || (Math.abs(x - d.x) < 3.2 && z < d.z && z > d.z - 22)) : null });
});
D.walkSpots.forEach(s => addThing({ id: 'spot:' + s.id, label: '안내판 · ' + s.name, aria: s.name + ' 안내판 읽기', x: s.x, z: s.z, ringY: .03, ringR: .6, hitY: .6, hit: [1.0, 1.2, .9], labelY: 1.25, ax: s.ax, az: s.az, ah: s.ah, enabled: () => true, act: () => readSpot(s) }));

/* ================= 화면 아래 조작 ================= */
const stopEl = $('#stop'); stopEl.addEventListener('click', () => stopAuto('stop'));
function stopAuto(why) { P.path = []; P.pending = null; P.auto = false; P.pace = 0; hooks.manual.forEach(f => f(why)); }
const hintEl = $('#hint'), ctxEl = $('#ctx'), sheetEl = $('#sheet'), coinN = $('#coin-n'), coinD = $('#coin-d'), bCoin = $('#b-coin'), bSnd = $('#b-snd'), bMap = $('#b-map'), fadeEl = $('#fade');
let hintT = 0, sheetOpen = null, infoSpot = null, menuOpen = null, mixPct = null;
const mix = { on: false, pid: null, lastA: 0, tick: 0 };
function hint(text, ms) { hintEl.textContent = text; hintEl.classList.remove('off'); clearTimeout(hintT); hintT = setTimeout(() => hintEl.classList.add('off'), ms || 3400); }
function hideHint() { clearTimeout(hintT); hintEl.classList.add('off'); }
let coinShown = firstVisit ? 0 : S.coins - dailyGift;
function coinDelta(txt) { coinD.textContent = txt; coinD.classList.remove('show'); void coinD.offsetWidth; coinD.classList.add('show'); if (reduceMotion) { coinD.style.opacity = 1; setTimeout(() => { coinD.style.opacity = ''; }, 1800); } }
function coinLabel() { coinN.textContent = Math.round(coinShown); bCoin.setAttribute('aria-label', '엽전 ' + S.coins + '냥, 지갑 열기'); }
coinLabel();
if (firstVisit) setTimeout(() => coinDelta('+' + D.grants.welcome), 500); else if (dailyGift) setTimeout(() => coinDelta('+' + dailyGift), 500);

let guardUntil = 0;   // 하단 버튼을 연달아 눌렀을 때 버튼이 사라진 자리의 바닥·문이 대신 눌리지 않게 잠깐 막는다
function btn(cls, label, fn) { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', e => { guardUntil = performance.now() + 300; fn(e); }); return b; }
function renderCtx() {
  ctxEl.textContent = ''; const o = S.order; let show = false;
  if (sheetOpen) { ctxEl.hidden = true; return; }
  if (mix.on) {
    show = true; const mx = (S.meal && menuItem(S.meal).mix) || null, w = el('span', 'what wide'), b = el('b', '', (mx ? mx.verb : '비비는 중') + ' ');
    mixPct = el('span', '', Math.round((S.meal ? S.meal.mix : 0) * 100) + '%'); w.appendChild(b); w.appendChild(mixPct); w.appendChild(document.createTextNode(' · ' + (mx ? mx.tip : '그릇 위에서 손가락을 둥글게 움직여요')));
    ctxEl.appendChild(w); ctxEl.appendChild(btn('sub', '한 번 젓기', () => addMix(Math.PI * 2, Math.PI * 2))); ctxEl.appendChild(btn('sub', '그만', () => { mix.on = false; renderCtx(); }));
  } else if (menuOpen) {
    show = true; const shop = menuOpen, w = el('span', 'what wide', IN[shop].name + ' 차림표'); ctxEl.appendChild(w);
    D.partners[IN[shop].partner].menu.forEach(it => ctxEl.appendChild(btn('go', it.name + ' ' + it.price + '냥', () => orderMeal(shop, it))));
    ctxEl.appendChild(btn('sub', '닫기', () => { menuOpen = null; renderCtx(); }));
  } else if (hooks.ctx.some(f => f(ctxEl))) { show = true;
  } else if (infoSpot) {
    show = true; const w = el('span', 'what'); const b = el('b', '', infoSpot.name + ' · '); w.appendChild(b); w.appendChild(document.createTextNode(infoSpot.text + (infoSpot.suffix !== undefined ? infoSpot.suffix : ' (고궁 산책 ' + S.walked.length + '/' + D.walkSpots.length + ')')));
    ctxEl.appendChild(w);
  } else if (o && !o.paid) {
    show = true; const w = el('span', 'what'), dots = el('span', 'dots');
    for (let i = 0; i < D.lunch.slots; i++) { const d = el('i', 'dot'); if (o.items[i]) d.style.background = BAN[o.items[i]].color; dots.appendChild(d); }
    w.appendChild(dots); w.appendChild(document.createTextNode(o.items.length ? o.items.map(i => BAN[i].name).join(' · ') : '반찬 세 가지를 담아요'));
    ctxEl.appendChild(w);
    if (o.items.length >= D.lunch.slots) { w.classList.add('wide'); ctxEl.appendChild(btn('go', D.lunch.price + '냥 계산', pay)); ctxEl.appendChild(btn('sub', '비우기', cancelOrder)); }
    else ctxEl.appendChild(btn('sub', '돌려놓기', cancelOrder));
  } else if (P.mode === 'sit' && P.seat && P.seat.kind === 'table') {
    show = true; ctxEl.appendChild(btn('sub', '손인사', () => react('wave'))); ctxEl.appendChild(btn('sub', '맛있게 드세요', () => react('enjoy')));
  }
  ctxEl.hidden = !show;
}

/* ----- 지도와 지갑: 직접 열었을 때만 ----- */
function sheetHead(title) { const h = el('header'); const t = el('h2', '', title); t.id = 'sheet-t'; h.appendChild(t); h.appendChild(btn('x', '닫기', closeSheet)); return h; }
function openSheet(kind) {
  if (sheetOpen === kind) { closeSheet(); return; }
  sheetOpen = kind; sheetEl.textContent = ''; hideHint();
  if (kind === 'map' && hooks.sheet && !koreaView) hooks.sheet(sheetEl);
  else if (kind === 'map') {
    sheetEl.appendChild(sheetHead('한국이랑')); sheetEl.appendChild(el('p', 'sub', '서울 골목부터 대전 빵집까지'));
    const NS = 'http://www.w3.org/2000/svg', px = lon => (lon - 125.9) * 40, py = lat => (38.75 - lat) * 46;
    const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('class', 'kmap'); sv.setAttribute('viewBox', '0 0 185 258'); sv.setAttribute('role', 'img'); sv.setAttribute('aria-label', '한국 지도. 서촌이랑이 열려 있고 다른 여행지는 준비 중입니다.');
    const land = document.createElementNS(NS, 'polygon'); land.setAttribute('class', 'land'); land.setAttribute('points', D.mapCoast.map(p => px(p[0]).toFixed(1) + ',' + py(p[1]).toFixed(1)).join(' ')); sv.appendChild(land);
    const jeju = document.createElementNS(NS, 'ellipse'); jeju.setAttribute('class', 'land'); jeju.setAttribute('cx', px(126.55)); jeju.setAttribute('cy', py(33.38)); jeju.setAttribute('rx', 17); jeju.setAttribute('ry', 7); sv.appendChild(jeju);
    D.mapStars.forEach(s => {
      const g = document.createElementNS(NS, 'g'), x = px(s.lon), y = py(s.lat), r = s.open ? 7 : 4.5; if (!s.open) g.setAttribute('class', 'soon');
      const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; pts.push((x + Math.cos(a) * rr).toFixed(1) + ',' + (y + Math.sin(a) * rr).toFixed(1)); }
      const st = document.createElementNS(NS, 'polygon'); st.setAttribute('class', 'star'); st.setAttribute('points', pts.join(' ')); g.appendChild(st);
      const tx = document.createElementNS(NS, 'text'); const left = s.id === 'busan';
      tx.setAttribute('x', left ? x - r - 3 : x + r + 3); tx.setAttribute('y', s.id === 'gangneung' ? y - 3 : s.id === 'pyeongchang' ? y + 13 : y + 5); if (left) tx.setAttribute('text-anchor', 'end');
      tx.textContent = s.name; g.appendChild(tx); sv.appendChild(g);
    });
    const cols = el('div', 'cols'), side = el('div'); cols.appendChild(sv); cols.appendChild(side); sheetEl.appendChild(cols);
    side.appendChild(el('p', '', '지금 있는 곳'));
    side.appendChild(el('p', 'here', '서촌이랑 · ' + (P.seat ? zoneName(P.seat.ax, P.seat.az) : zoneName(P.x, P.z)).replace('경복궁 · ', '경복궁 ')));
    const row = el('div', 'row'); D.returns.forEach(r => row.appendChild(btn('', r.go, () => { closeSheet(); warp(r); }))); side.appendChild(row);
    side.appendChild(el('p', 'small', '별이 채워진 곳만 열려 있어요. 나머지는 준비 중이에요.'));
    if (hooks.sheet) side.appendChild(btn('', '서촌 동네 지도로', () => { koreaView = false; sheetOpen = null; openSheet('map'); }));
  } else if (hooks.sheets && hooks.sheets[kind]) { hooks.sheets[kind](sheetEl);
  } else if (kind === 'cheer') {
    /* 응원 안내: 유리판 느낌의 작은 판. 제목과 닫기(×), 한 줄 인사, 엽전 모양 큰 줄, 쓰임 설명.
       송금·결제는 연결하지 않았다. 큰 줄을 눌러도 "준비 중" 안내만 나오고 게임 엽전은 바뀌지 않는다 */
    const head = el('header'); const t = el('h2', '', '한국이랑 응원하기'); t.id = 'sheet-t'; head.appendChild(t);
    const x = btn('x round', '×', closeSheet); x.setAttribute('aria-label', '골목으로 돌아가기'); x.title = '골목으로 돌아가기'; head.appendChild(x); sheetEl.appendChild(head);
    sheetEl.appendChild(el('p', 'lead', '다음 골목도 함께 걸어요.'));
    const note = el('p', 'soon', '응원을 받는 방법은 아직 준비 중이에요. 지금은 결제가 연결되어 있지 않아요.'); note.hidden = true; note.setAttribute('role', 'status');
    const pill = btn('pill', '', () => { note.hidden = false; }); pill.setAttribute('aria-label', '엽전 한 닢 응원 보내기 · 준비 중');
    pill.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#6b4a12" fill-rule="evenodd" d="M16 3a13 13 0 110 26 13 13 0 010-26zM12 12v8h8v-8z"/></svg><span class="a">엽전 한 닢</span><span class="b">응원 보내기 · 준비 중</span>';
    sheetEl.appendChild(pill); sheetEl.appendChild(note);
    sheetEl.appendChild(el('p', 'use', '응원해 주신 마음은 한국이랑을 운영하고, 새로운 동네와 체험을 만드는 데 쓰여요.'));
  } else {
    sheetEl.appendChild(sheetHead('엽전 지갑'));
    const p = el('p'); p.appendChild(el('span', 'big', String(S.coins))); p.appendChild(document.createTextNode(' 냥')); sheetEl.appendChild(p);
    sheetEl.appendChild(el('p', '', (dailyGift ? '오늘 방문으로 ' + dailyGift + '냥을 받았어요. ' : '') + '내일 다시 오면 ' + D.grants.daily + '냥이 들어와요. 날짜는 한국 시간으로 바뀌어요.'));
    if (hooks.wallet) hooks.wallet(sheetEl);
    if (S.coins < D.lunch.price) sheetEl.appendChild(el('p', '', '도시락 한 판은 ' + D.lunch.price + '냥이라 지금은 ' + (D.lunch.price - S.coins) + '냥이 모자라요.'));
    sheetEl.appendChild(el('p', 'small', storageOK ? '엽전과 주문은 이 브라우저에만 저장돼요. 브라우저 데이터를 지우거나 다른 기기에서 열면 처음부터 시작해요. 카카오 계정 연결은 아직 준비 중이에요. · 미리보기 판 ' + D.build : '이 브라우저는 저장이 막혀 있어서 창을 닫으면 엽전이 처음으로 돌아가요.'));
  }
  sheetEl.classList.toggle('cheer', kind === 'cheer'); sheetEl.classList.toggle('pilsa', kind === 'pilsa'); sheetEl.classList.toggle('coupon', kind === 'coupon'); bCheer.setAttribute('aria-expanded', kind === 'cheer' ? 'true' : 'false');
  sheetEl.hidden = false; renderCtx();
  const x = sheetEl.querySelector('.x'); if (x) x.focus({ preventScroll: true });
}
function closeSheet() { if (!sheetOpen) return; const was = sheetOpen; sheetOpen = null; koreaView = false; sheetEl.hidden = true; sheetEl.classList.remove('cheer'); sheetEl.classList.remove('pilsa'); sheetEl.classList.remove('coupon'); emit('sheetClosed', was); if (hooks.sheetClosed) hooks.sheetClosed(was); bCheer.setAttribute('aria-expanded', 'false'); renderCtx(); }
let koreaView = false;
function showKorea() { koreaView = true; sheetOpen = null; openSheet('map'); }
bMap.addEventListener('click', () => openSheet('map'));
bCoin.addEventListener('click', () => openSheet('wallet'));
const bCheer = $('#cheer'); bCheer.addEventListener('click', () => { guardUntil = performance.now() + 300; openSheet('cheer'); });   /* 오른쪽 위 엽전: 응원 안내만 연다. 아래 엽전(지갑)과는 다른 것 */

/* ----- 소리: 하단 소리 버튼으로만 켠다 ----- */
let AC = null, sndOn = false, noiseBuf = null, sndWant = !S.soundOff;   // 소리는 기본으로 켠다. 브라우저는 첫 터치 전에는 소리를 막아서, 첫 터치·키 입력 때 바로 켠다
function tone(f, dur, type, vol, when, slide) {
  if (!sndOn) return; const t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, f, q, vol, when) {
  if (!sndOn) return; const t = AC.currentTime + (when || 0);
  if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate * .4, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(g); g.connect(AC.destination); s.start(t); s.stop(t + dur + .02);
}
const sfx = {
  step() { noise(.05, inMarket(P.x, P.z) ? 950 : 1500, 1.2, .09); },
  tong() { tone(2600, .03, 'square', .05); tone(3100, .03, 'square', .05, .07); },
  coin() { [2093, 2637, 3136].forEach((f, i) => tone(f, .28, 'sine', .11, i * .07)); },
  sit() { tone(130, .14, 'sine', .2, 0, 70); },
  tray() { noise(.06, 500, 2, .2); tone(320, .06, 'triangle', .1); },
  eat() { noise(.07, 2200, 3, .07); noise(.07, 1800, 3, .07, .2); },
  pop() { tone(880, .09, 'sine', .09, 0, 1320); },
  bell() { tone(1760, .5, 'sine', .08); tone(2637, .6, 'sine', .05, .04); tone(1760, .4, 'sine', .05, .22); },
  cup() { tone(3400, .05, 'sine', .04); },
  sizzle() { noise(.5, 5200, 1.2, .05); noise(.4, 4200, 1.5, .04, .5); },
  stir() { noise(.09, 700, 1.5, .06); },
  slurp() { noise(.22, 1400, 2.5, .07); noise(.07, 2200, 3, .05, .5); },
  crunch() { noise(.05, 3000, 2, .1); noise(.05, 2600, 2, .08, .16); }
};
function syncSnd() { bSnd.setAttribute('aria-pressed', String(sndWant)); bSnd.setAttribute('aria-label', sndWant ? '소리 끄기' : '소리 켜기'); const sp = bSnd.querySelector('span'); if (sp) sp.textContent = sndWant ? '소리 끄기' : '소리 켜기'; }
function startSnd() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.resume) AC.resume(); sndOn = true; return true; }
  catch (e) { return false; }
}
function unlockSnd() { if (sndWant && !sndOn) startSnd(); if (sndOn || !sndWant) ['pointerdown', 'touchend', 'keydown'].forEach(ev => window.removeEventListener(ev, unlockSnd, true)); }
['pointerdown', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, unlockSnd, true));
if (sndWant) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'running') sndOn = true; } catch (e) { AC = null; } }   // 이미 허락된 브라우저면 바로 켜진다
bSnd.addEventListener('click', () => {
  sndWant = !sndWant; S.soundOff = !sndWant;
  if (sndWant) { if (!startSnd()) { sndWant = false; S.soundOff = true; hint('이 브라우저에서는 소리를 켤 수 없어요'); } else sfx.pop(); }
  else sndOn = false;
  syncSnd(); saveNow();
});
syncSnd();

/* ================= 주문: 도시락판 → 반찬 세 가지 → 10냥 → 식탁 ================= */
function saveNow() { S.pos = { x: P.seat ? P.seat.ax : P.x, z: P.seat ? P.seat.az : P.z, h: P.h, t: Date.now() }; writeSave(); }
function takeTray() {
  if (S.order) { hint(S.order.paid ? TX.paidAlready : TX.hasTray); return; }
  S.order = { id: 'lunch-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), items: [], paid: false, eaten: 0, done: false };
  holdTray(); renderTray(); P.pick = 1; sfx.tray(); hint(TX.trayTaken, 4200); renderCtx(); saveNow();
}
function addBanchan(id) {
  const o = S.order;
  if (!o) { hint(TX.needTray); return; }
  if (o.paid) { hint(TX.paidAlready); return; }
  if (o.items.length >= D.lunch.slots) { hint(TX.full); return; }
  if (o.items.indexOf(id) >= 0) { hint(TX.dup); return; }
  o.items.push(id); P.pick = 1; sfx.tong();
  const b = BAN[id]; flyer.material.color.set(b.color); fly = { t: 0, x0: b.dish.x, y0: .8, z0: b.dish.z };
  hideHint(); renderCtx(); saveNow();
}
/* 잔액이 모자랄 때: 얼마가 모자란지 한 줄. 차감은 없고 그 자리에서 다른 것을 고를 수 있다 */
/* 잔액 부족 한 줄: "지금 10냥 · 닭강정 50냥 · 40냥 모자라요". 이때만 무료 미션 버튼을 잠깐 보인다(hooks.short) */
const shortMsg = (price, name) => { if (hooks.short) hooks.short(price, name); return '지금 ' + S.coins + '냥 · ' + (name ? name + ' ' : '') + price + '냥 · ' + (price - S.coins) + '냥 모자라요'; };
let paying = false;
function pay() {
  const o = S.order; if (!o || o.paid || paying || o.items.length < D.lunch.slots) return;
  paying = true;
  const r = charge(o.id, D.lunch.price);
  if (r === 'short') { hint(shortMsg(D.lunch.price, '도시락'), 5200); paying = false; return; }
  o.paid = true; if (r === 'ok') { coinDelta('-' + D.lunch.price); sfx.coin(); }
  paying = false; hint(P.mode === 'sit' ? TX.eatHint : TX.paid, 4600); renderCtx(); saveNow();
}
function cancelOrder() { const o = S.order; if (!o || o.paid) return; S.order = null; holdTray(); renderTray(); hint(TX.returned); renderCtx(); saveNow(); }
function useTray() {
  const o = S.order; if (!o || o.done || P.eat > 0) return;
  if (!o.paid) { hint(o.items.length < D.lunch.slots ? TX.needThree : D.lunch.price + '냥을 계산하면 먹을 수 있어요'); return; }
  P.eat = 1; P.eatHit = false; P.eatKind = 'tray'; sfx.eat(); hideHint();
  P.eatFn = () => { const o = S.order; if (!o) return; o.eaten++; emit('lunchBite', P.seat); renderTray(); if (o.eaten >= o.items.length) { o.done = true; hint(TX.done, 4600); } saveNow(); };
}
function react(kind) {
  if (P.mode !== 'sit') return;
  if (kind === 'wave') { P.wave = 1.5; setTimeout(() => { npc.wave = 1.5; }, 600); }
  else { say(() => headPos(avatar), '맛있게 드세요', 2200); setTimeout(() => { npc.wave = 1.4; say(() => headPos(npcA), '맛있게 드세요!', 2200); }, 700); }
}
function readSpot(s) { if (S.walked.indexOf(s.id) < 0) { S.walked.push(s.id); writeSave(); if (S.walked.length === D.walkSpots.length) hint('고궁 산책 다섯 곳을 모두 둘러봤어요', 4200); } infoSpot = s; renderCtx(); emit('spot', s); }   // spot: 월간 도장 대신 칸(town3)이 마지막에 도장 안내를 띄운다

/* ================= 가게 실내: 문 → 자리 → 차림표 주문 → 서빙 → 먹기 → 문 =================
   통인 도시락과 같은 부품을 쓴다: charge()로 한 주문에 한 번만 차감, startSit()/standUp()으로 착석, P.eat으로 한입.
   가게를 더 열 때는 data.js의 interiors에 한 덩어리, interior.js에 가구 함수와 음식 모양만 더하면 된다. */
let indoor = null, dishOn = null, vendorsOn = false;
const dishes = {}, staffs = {}, bowlT = {}, sideT = {};
const menuItem = m => D.partners[IN[m.shop].partner].menu.find(i => i.id === m.item);
const getDish = m => { const it = menuItem(m); return dishes[it.dish] || (dishes[it.dish] = HG.interior.dish[it.dish]()); };
/* 지금 있는 곳이 바깥인지 어느 가게 안인지에 맞춰 그릴 묶음을 바꾼다 */
function syncPlace(force) {
  const id = P.seat && P.seat.indoor ? P.seat.indoor : indoorAt(P.x, P.z);
  if (id === indoor && !force) return;
  indoor = id; outG.visible = !id; Object.keys(rooms).forEach(k => { rooms[k].g.visible = k === id; });
  const open = id && IN[id].openAir; scene.background = id && !open ? roomBg : skyTex; scene.fog.color.set(id && !open ? 0x2e241d : FOG_DAY);
  menuOpen = null; mix.on = false; ovOn = false;
  for (let i = says.length - 1; i >= 0; i--) says[i].e.remove(); says.length = 0;   // 다른 곳의 말풍선은 따라오지 않는다
  hooks.place.forEach(f => f(id));
  if (id && staffs[id]) { staffs[id].greetT = 1.6; const m = S.meal; if (m && m.shop === id && m.state !== 'ordered' && m.seat) showDish(m.seat); }
}
const enterShop = id => warp({ x: IN[id].origin.x + IN[id].doorX, z: IN[id].origin.z - .75, h: Math.PI }, 'bell');
const exitShop = id => warp({ x: IN[id].street.ax, z: IN[id].street.az, h: IN[id].street.exitH || 0 }, 'bell');   // 아까 서 있던 골목 문 앞으로

function showDish(key) {
  const m = S.meal, id = m.shop, room = rooms[id], it = menuItem(m), d = getDish(m), b = room.seats[key].bowl, s = IN[id].seats.find(k => k.id === key);
  if (dishOn && dishOn !== d) dishOn.g.visible = false;
  dishOn = d; room.g.add(d.g); d.g.position.set(b.x, b.y, b.z); d.g.rotation.set(0, s.table.x > s.x ? Math.PI : 0, 0); d.g.visible = true; d.set(m.mix, m.bites, it.bites);
  m.seat = key; const t = bowlT[id]; t.x = b.x; t.z = b.z; t.chip.textContent = it.name; t.chip.setAttribute('aria-label', it.name + (it.mixTurns && m.mix < 1 ? ' ' + (it.mix ? it.mix.aria : '비비기') : ' 먹기')); t.chip.hidden = true; syncThing(t);
  room.seats[key].slices.forEach((sl, i) => { sl.visible = i < m.side; });
}
function shopSit(seat) {
  const id = seat.indoor, m = S.meal && S.meal.shop === id ? S.meal : null, room = rooms[id], sd = room.seats[seat.key].side, t = sideT[id];
  t.x = sd.x; t.z = sd.z; syncThing(t);
  Object.keys(room.seats).forEach(k => room.seats[k].slices.forEach(sl => { sl.visible = true; }));
  if (m && m.state !== 'ordered') { showDish(seat.key); const it = menuItem(m); hint(m.state === 'done' ? TX.mealDone : (it.mixTurns && m.mix < 1 ? (it.mix ? it.mix.hint : TX.mixHint) : it.hand ? '접시의 ' + it.name + '을 누르면 한입 먹어요' : it.drink ? '잔을 누르면 한 모금 마셔요' : TX.eatBowl), 4600); }
  else hint(m ? TX.ordered : TX.shopSeat, 4600);
}
function shopStand(seat) {
  menuOpen = null; mix.on = false; const m = S.meal;
  if (m && m.shop === seat.indoor && m.state === 'done') { S.meal = null; if (dishOn) dishOn.g.visible = false; rooms[seat.indoor].seats[seat.key].slices.forEach(sl => { sl.visible = true; }); }
}
/* 차림표에서 고르는 순간 주문과 계산이 함께 끝난다. 값은 버튼에 적혀 있다 */
function orderMeal(shop, it) {
  if (!(P.mode === 'sit' && P.seat && P.seat.indoor === shop)) { hint(TX.needSeat); return; }
  if (S.meal) { hint(TX.mealBusy); return; }
  const oid = 'meal-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), r = charge(oid, it.price);
  if (r === 'short') { hint(shortMsg(it.price, it.name), 5200); return; }
  S.meal = { id: oid, shop: shop, item: it.id, state: 'ordered', mix: 0, bites: it.bites, side: 3, seat: P.seat.key };
  if (r === 'ok') { coinDelta('-' + it.price); sfx.coin(); }
  menuOpen = null; hint(TX.ordered, 4200); emit('ordered', S.meal, it); renderCtx(); saveNow();
}
/* 젓가락에 집히는 모습: 짜장면은 비빈 뒤라 갈색 면, 짬뽕은 노란 면, 탕수육은 한 점 */
const FOODLOOK = { jjajang: m => ({ col: m.mix >= 1 ? 0x5a3a22 : 0xf0dca0 }), jjamppong: () => ({ col: 0xf2d68c }), tangsuyuk: () => ({ col: 0xd9963a, lump: true }), samgyetang: () => ({ col: 0xf3e2c0, lump: true }), tteokbokki: () => ({ col: 0xe07a4a, lump: true }), redbean: () => ({ col: 0xb5762f, hand: true }), saltbread: () => ({ col: 0xd9a04e, hand: true }),
  /* 2026-12-12 실제 식당 · 카페(eatery.js) */ guksu: () => ({ col: 0xf6f0e0 }), perilla: () => ({ col: 0xf1e6c8 }), memil: () => ({ col: 0x8a7a66 }), manduguk: () => ({ col: 0xf4f1ea, lump: true }), mandu: () => ({ col: 0xf4f1ea, lump: true }), jeon: () => ({ col: 0xd9a85a, lump: true, flat: true }), katsu: () => ({ col: 0xd9963a, lump: true }),
  cornbread: () => ({ col: 0xe8b54a, hand: true }), croquette: () => ({ col: 0xc98a2e, hand: true }), financier: () => ({ col: 0xc98a4a, hand: true }), carrotcake: () => ({ col: 0xc97a3a, hand: true }) };
function useBowl() {
  const m = S.meal; if (!m || m.state !== 'served' || !dishOn) return; const it = menuItem(m);
  if (it.mixTurns && m.mix < 1) { mix.on = true; mix.pid = null; hideHint(); renderCtx(); return; }   // 비비기 전: 그릇 가까이
  if (P.eat > 0 || m.bites <= 0) return;
  P.eat = 1; P.eatHit = false; P.eatKind = it.drink ? 'cup' : it.hand ? 'hand' : 'sticks'; P.eatLeft = eatSide(); P.eatCup = it.drink ? (it.cup || it.dish) : ''; P.eatFood = it.drink ? null : (FOODLOOK[it.dish] ? FOODLOOK[it.dish](m) : null); if (it.drink) sfx.cup(); else if (it.hand) sfx.eat(); else sfx.slurp(); hideHint();
  P.eatFn = () => { m.bites--; dishOn.set(m.mix, m.bites, it.bites); emit('bite', m, it); if (m.bites <= 0) { m.state = 'done'; hint(TX.mealDone, 5200); } else hint(it.name + (it.drink ? ' 한 모금. ' + m.bites + '모금' : ' 한입. ' + m.bites + '입') + ' 남았어요', 2400); saveNow(); };
}
function useSide(id) {
  const m = S.meal && S.meal.shop === id ? S.meal : null;
  if (!m || m.state === 'ordered') { hint(TX.sideWait); return; }
  if (m.side <= 0) { hint(TX.sideGone); return; }
  if (P.eat > 0) return;
  P.eat = 1; P.eatHit = false; P.eatKind = 'sticks'; P.eatLeft = eatSide(); P.eatFood = { col: 0xf2d24a, lump: true, flat: true }; hideHint();
  P.eatFn = () => { m.side--; sfx.crunch(); rooms[id].seats[P.seat ? P.seat.key : m.seat].slices.forEach((sl, i) => { sl.visible = i < m.side; }); saveNow(); };
}
/* 비비기: 그릇 둘레로 손가락이 돈 각도만큼 면이 갈색으로 바뀐다 */
function bowlScreen() { const p = dishOn.g.position, c = project(p.x, p.y + .08, p.z), e = project(p.x + .17, p.y + .08, p.z); return { x: c.x, y: c.y, r: Math.max(24, Math.hypot(e.x - c.x, e.y - c.y)) }; }
function mixDown(e) {
  const b = bowlScreen(), d = Math.hypot(e.clientX - b.x, e.clientY - b.y);
  if (d > b.r * 2.8) { mix.on = false; renderCtx(); return; }   // 그릇 밖 먼 곳을 누르면 비비기만 닫는다(일어나지 않는다)
  mix.pid = e.pointerId; mix.lastA = Math.atan2(e.clientY - b.y, e.clientX - b.x); try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
}
function mixMove(e) {
  const b = bowlScreen(), dx = e.clientX - b.x, dy = e.clientY - b.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), da = angDiff(a, mix.lastA); mix.lastA = a;
  if (d > b.r * .2 && d < b.r * 3.2 && Math.abs(da) < 1.3) addMix(Math.abs(da), da);
}
function addMix(amount, da) {
  const m = S.meal; if (!m || !dishOn || !mix.on) return; const it = menuItem(m);
  m.mix = Math.min(1, m.mix + amount / (Math.PI * 2 * it.mixTurns)); P.stir = 1; P.stirA += da;
  dishOn.sticks.rotation.y = -P.stirA; if (dishOn.noodles) dishOn.noodles.rotation.y = -P.stirA * .35; dishOn.set(m.mix, m.bites, it.bites);
  if (mixPct) mixPct.textContent = Math.round(m.mix * 100) + '%';
  if ((mix.tick += amount) > 1.5) { mix.tick = 0; sfx.stir(); }
  if (m.mix >= 1) { mix.on = false; mix.pid = null; bowlT[m.shop].chip.setAttribute('aria-label', it.name + ' 먹기'); hint(it.mix ? it.mix.done : TX.mixDone, 4800); sfx.pop(); saveNow(); renderCtx(); }
}
function updateDish(dt) {
  if (!dishOn || !dishOn.g.visible) return; const m = S.meal, hot = !!m && m.bites > 0;
  dishOn.steam.forEach((p, i) => {
    p.visible = hot && !dishOn.up; if (!p.visible) return; const ph = reduceMotion ? .5 : (P.time * .45 + i / 3) % 1;
    p.position.set((i - 1) * .05 + Math.sin(P.time * 1.3 + i) * .015, .2 + ph * .26, 0); p.scale.setScalar(.01 + .03 * Math.sin(Math.PI * ph));
  });
}

/* ----- 사장님: 대기 중에는 물컵을 정리하고, 주문이 들어오면 주방에서 그릇을 들고 식탁으로 온다 ----- */
function makeStaff(id) {
  const I = IN[id], sd = I.staff, A = W.buildAvatar({ top: sd.top || 0xf4f1ea, pants: 0x3a3f47, shoe: 0x2a2a2a, hair: sd.top ? 0x3a2a22 : 0x8c8782, bun: false, apron: sd.apron || 0x2f4b6e, hat: sd.top ? 0 : 0xf4f1ea });
  rooms[id].g.add(A.root);
  const n = { id, A, x: I.origin.x + sd.home.x, z: I.origin.z + sd.home.z, h: sd.home.h, speed: 0, phase: 0, gait: 0, time: 0, ticks: 0, carry: 0, reachR: 0, look: 0, bow: 0, headY: 0, state: 'idle', next: '', t: 0, path: [], holding: false, target: null, told: false, sizz: false, greetT: 0, cup: 0, cupT: 1.2, mv: null };
  A.root.position.set(n.x, 0, n.z); A.root.rotation.y = n.h; W.poseAvatar(A, n); return n;
}
function npcWalk(n, dt, speed) {
  const p = n.path[0]; if (!p) return true;
  const dx = p.x - n.x, dz = p.z - n.z, d = Math.hypot(dx, dz);
  if (d < .06) { n.path.shift(); return !n.path.length; }
  const th = Math.atan2(dx, dz), err = angDiff(th, n.h); n.h += clamp(err, -8 * dt, 8 * dt);
  n.speed += (speed * (Math.abs(err) < .7 ? 1 : .15) - n.speed) * Math.min(1, dt * 8);
  const st = Math.min(d, n.speed * dt); n.x += dx / d * st; n.z += dz / d * st; n.phase += st / T.walkCycle * Math.PI * 2;
  return false;
}
function staffGo(n, pts, next) { n.path = pts.map(p => ({ x: p.x, z: p.z })); n.next = next; n.state = 'walk'; n.mv = null; }
function updateStaff(n, dt) {
  const I = IN[n.id], sd = I.staff, ox = I.origin.x, oz = I.origin.z, room = rooms[n.id], m = S.meal && S.meal.shop === n.id ? S.meal : null;
  const at = p => ({ x: ox + p.x, z: oz + p.z }), k8 = Math.min(1, dt * 8);
  n.time += dt; n.ticks++;
  let reach = 0, look = 0, bow = 0, headY = 0;
  if (n.state === 'idle') {
    n.h += clamp(angDiff(sd.home.h, n.h), -6 * dt, 6 * dt); n.speed += (0 - n.speed) * k8;
    if (m && m.state === 'ordered') staffGo(n, [at(sd.kitchen)], 'cook');
    else {   // 물컵을 하나씩 옮겨 가며 정리
      if (!n.mv && (n.cupT -= dt) < 0) { const i = n.cup % 6, toB = Math.floor(n.cup / 6) % 2 === 0; n.mv = { t: 0, c: room.cups[i], a: toB ? room.slotA[i] : room.slotB[i], b: toB ? room.slotB[i] : room.slotA[i] }; n.cup++; }
      if (n.mv) {
        const v = n.mv; v.t += dt / 1.5; const u = clamp(v.t, 0, 1), e = ease(clamp((u - .25) / .5, 0, 1));
        reach = Math.sin(Math.PI * u); look = .3 * reach;
        v.c.position.set(lerp(v.a[0], v.b[0], e), lerp(v.a[1], v.b[1], e) + Math.sin(Math.PI * e) * .12, lerp(v.a[2], v.b[2], e));
        if (v.t >= 1) { n.mv = null; n.cupT = .8; sfx.cup(); }
      }
    }
  } else if (n.state === 'walk') {
    if (npcWalk(n, dt, sd.speed)) { n.state = n.next; n.t = 0; }
  } else if (n.state === 'cook') {
    n.h += clamp(angDiff(Math.PI, n.h), -6 * dt, 6 * dt); n.speed += (0 - n.speed) * k8; n.t += dt; reach = .7; look = .25;
    if (!n.sizz) { n.sizz = true; sfx.sizzle(); }
    if (n.t > sd.cookSec) {
      n.sizz = false;
      if (m) { const d = getDish(m); if (dishOn && dishOn !== d) dishOn.g.visible = false; dishOn = d; n.A.anchor.add(d.g); d.g.position.set(0, -.03, .03); d.g.rotation.set(0, 0, 0); d.g.visible = true; d.set(m.mix, m.bites, menuItem(m).bites); n.holding = true; n.told = false; n.state = 'hold'; }
      else staffGo(n, [at(sd.home)], 'idle');
    }
  } else if (n.state === 'hold') {
    n.h += clamp(angDiff(0, n.h), -6 * dt, 6 * dt); n.speed += (0 - n.speed) * k8;
    if (P.mode === 'sit' && P.seat && P.seat.indoor === n.id) { const s = I.seats.find(k => k.id === P.seat.key); n.target = s; staffGo(n, [at(sd.aisle), { x: ox + sd.aisle.x, z: oz + s.z - .75 }], 'place'); }
    else if (!n.told) { n.told = true; hint(TX.waitSeat, 4200); }
  } else if (n.state === 'place') {
    const s = n.target; n.h += clamp(angDiff(Math.atan2(ox + s.table.x - n.x, oz + s.z - n.z), n.h), -7 * dt, 7 * dt); n.speed += (0 - n.speed) * k8;
    n.t += dt; bow = .32 * Math.sin(Math.PI * clamp(n.t / .95, 0, 1)); reach = bow * 2;
    if (n.holding && n.t > .45) {
      n.holding = false;
      if (m) { m.state = 'served'; showDish(s.id); const it = menuItem(m); say(() => headPos(n.A), it.name + ' ' + sd.serveLine, 2000); hint(it.mixTurns ? (it.mix ? it.mix.hint : TX.mixHint) : it.hand ? '접시의 ' + it.name + '을 누르면 한입 먹어요' : it.drink ? '잔을 누르면 한 모금 마셔요' : TX.eatBowl, 5200); sfx.cup(); saveNow(); renderCtx(); }
    }
    if (n.t > 1.05) staffGo(n, [at(sd.aisle), at(sd.home)], 'idle');
  }
  if (n.greetT > 0) { n.greetT -= dt; headY = clamp(angDiff(Math.atan2(P.x - n.x, P.z - n.z), n.h), -1.1, 1.1) * Math.min(1, n.greetT * 2); }   // 손님이 들어오면 말없이 고개만 돌려 본다
  n.reachR += (reach - n.reachR) * k8; n.look += (look - n.look) * k8; n.bow += (bow - n.bow) * k8; n.headY += (headY - n.headY) * k8;
  n.carry += clamp((n.holding ? 1 : 0) - n.carry, -dt * 6, dt * 6);
  n.A.root.position.set(n.x, 0, n.z); n.A.root.rotation.y = n.h; W.poseAvatar(n.A, n);
}

/* ----- 가게마다: 길 쪽 문, 안쪽 문, 차림표, 그릇, 단무지, 사장님 ----- */
Object.keys(IN).forEach(id => {
  const I = IN[id], ox = I.origin.x, oz = I.origin.z;
  addThing({ id: 'shopdoor:' + id, label: '문 · ' + I.name, aria: I.name + ' 문 열고 들어가기', x: I.street.x, z: I.street.z, ringY: .045, ringR: .48, hitY: 1.05, hit: [1.3, 2.1, 1.2], labelY: 2.1, ax: I.street.ax, az: I.street.az, ah: I.street.ah === undefined ? Math.PI : I.street.ah, enabled: () => !I.closed, act: () => enterShop(id) });   // closed: 실측 지도 미리보기에서 잠근 문(data.realMap)
  addThing({ id: 'shopexit:' + id, room: id, label: '문 · 나가기', aria: '문 열고 밖으로 나가기', x: ox + I.doorX, z: oz - .12, ringY: .03, ringR: .5, hitY: 1.05, hit: [1.25, 2.1, .6], labelY: 2.2, ax: ox + I.doorX, az: oz - .6, ah: 0, enabled: () => true, act: () => exitShop(id) });
  if (I.kind !== 'shop' || I.selfServe) return;
  addThing({ id: 'menu:' + id, room: id, label: '차림표', aria: I.name + ' 차림표 보기', x: ox + I.board.x, z: oz + I.board.z, ringY: .03, ringR: .001, hitY: 2.0, hit: [2.1, 1.2, .5], labelY: 1.26, ax: ox + I.board.ax, az: oz + I.board.az, ah: Math.PI, local: () => P.mode === 'sit', enabled: () => true, act: () => { menuOpen = id; hideHint(); renderCtx(); } });
  bowlT[id] = addThing({ id: 'bowl:' + id, room: id, label: '그릇', x: 0, z: 0, ringY: .63, ringR: .21, hitY: .72, hit: [.4, .22, .4], labelY: 1.0, local: true, enabled: () => !!S.meal && S.meal.shop === id && S.meal.state === 'served' && P.mode === 'sit' && !!P.seat && P.seat.indoor === id && !!dishOn && dishOn.g.visible, act: useBowl });
  sideT[id] = addThing({ id: 'side:' + id, room: id, label: '단무지', aria: '단무지 집어 먹기', x: 0, z: 0, ringY: .632, ringR: .1, hitY: .7, hit: [.24, .2, .24], labelY: .62, below: true, local: true, enabled: () => !I.noSide && P.mode === 'sit' && !!P.seat && P.seat.indoor === id, act: () => useSide(id) });
  staffs[id] = makeStaff(id);
});

/* ================= 통인시장 상인: 좌판마다 다른 일, 시작도 제각각 ================= */
const vendors = (D.vendors || []).map((v, i) => {
  const b = BAN[v.stall], N = b.side === 'N', back = N ? -1 : 1, zc = (N ? .5 : 6.5) + MZ;
  const A = W.buildAvatar({ top: [0xc8553d, 0x3f6aa8, 0x4f8f5b][i % 3], pants: 0x4a4f57, shoe: 0x3a2a22, hair: 0xf4ecd8, bun: false, apron: 0xe9e2cf });
  const n = { v, b, A, x: b.x + (v.act === 'fill' ? -.25 : v.act === 'tongs' ? .42 : v.act === 'serve' ? .3 : .75), z: zc + back * .7, h: N ? 0 : Math.PI, h0: N ? 0 : Math.PI, clock: -v.delay, speed: 0, phase: 0, gait: 0, time: 0, ticks: 0, carry: 0, reachL: 0, reachR: 0, sweep: 0, look: 0, bow: 0, headY: 0, wave: 0, up: 0, greeted: false, fill: 3.2, clicked: -1 };
  A.root.position.set(n.x, 0, n.z); A.root.rotation.y = n.h; mkG.add(A.root);
  if (v.act === 'fill') { n.bowl = new THREE.Group(); A.anchor.add(n.bowl); W.part(n.bowl, W.uCyl, 0xb9bcc0, 0, 0, 0, .12, .07, .12); W.part(n.bowl, W.uSphLo, parseInt(b.color.slice(1), 16), 0, .03, 0, .1, .035, .1); n.carry = 1; }
  if (v.act === 'tongs') { n.tg = b.tongs; n.baseA = N ? .5 : -.5; }
  W.poseAvatar(A, n); return n;
});
function updateVendors(dt) {
  vendorsOn = !indoor && P.z < 12.5 + MZ && P.z > -16 + MZ && P.x < -90 + MXd && P.x > -140.5 + MXd;   // 시장이 화면에 들어오는 거리에서만 움직인다
  mkG.visible = !indoor && P.z < -24 && P.x < -58 && P.x > -113; npcA.root.visible = P.x < -92;
  if (!vendorsOn) return;
  const k8 = Math.min(1, dt * 8);
  for (let i = 0; i < vendors.length; i++) {
    const n = vendors[i], v = n.v; n.time += dt; n.clock += dt; n.ticks++;
    let carry = 0, reachL = 0, reachR = 0, sweep = 0, look = 0, bow = 0, headY = 0;
    if (n.wave > 0) n.wave = Math.max(0, n.wave - dt);
    if (v.act === 'fill') {             // 그릇을 들고 있다가 반찬판에 부어 채운다
      carry = 1; const c = n.clock < 0 ? 0 : n.clock % v.cycle, p = c > 1.3 && c < 3.6 ? Math.sin(Math.PI * (c - 1.3) / 2.3) : 0;
      bow = .34 * p; look = .3 * p; n.bowl.rotation.x = p; n.bowl.position.z = .06 * p;
      n.fill = clamp(n.fill + (p > .5 ? .22 : -.03) * dt, 2.9, 3.5); n.b.heap.scale.setScalar(n.fill);
      if (!p) headY = Math.sin(n.clock * .8) * .45;
    } else if (v.act === 'tongs') {     // 집게를 들어 두어 번 딸깍하고 가지런히 돌려 놓는다
      const c = n.clock < 0 ? 99 : n.clock % v.cycle, cyc = Math.floor(Math.max(0, n.clock) / v.cycle);
      const busy = c < 3, lift = busy ? Math.sin(Math.PI * c / 3) : 0, snap = c > .8 && c < 2.2 ? Math.abs(Math.sin((c - .8) * 6.7)) : 0;
      reachL = busy ? clamp(c / .6, 0, 1) * clamp((3 - c) / .5, 0, 1) : 0; look = .28 * reachL; bow = .12 * reachL;
      n.tg.position.y = .7 + .16 * lift; n.tg.children[0].rotation.y = -.09 - .28 * snap; n.tg.children[1].rotation.y = .09 + .28 * snap;
      n.tg.rotation.y = lerp(cyc % 2 ? n.baseA * .1 : n.baseA, cyc % 2 ? n.baseA : n.baseA * .1, clamp((c - .8) / 1.6, 0, 1));
      if (busy && c > 1 && n.clicked !== cyc) { n.clicked = cyc; if (Math.abs(P.x - n.x) < 7) sfx.tong(); }
      if (!busy) headY = Math.sin(n.clock * .6 + 1) * .5;
    } else if (v.act === 'serve') {     // 포장 가게: 주문이 오면 집게로 담아 건넨다(town.js)
      if (hooks.serve) { const r = hooks.serve(n, dt); reachL = r.reachL; reachR = r.reachR; bow = r.bow; look = r.look; headY = r.headY; }
    } else {                            // 좌판을 닦다가 손님이 다가오면 고개를 들고 인사한다
      const dx = P.x - n.x, dz = P.z - n.z, d = Math.hypot(dx, dz), near = d < 6;
      if (near && !n.greeted) { n.greeted = true; n.wave = 1.4; say(() => headPos(n.A), '어서 오세요', 1900); }
      if (d > 8.5) n.greeted = false;
      n.up += ((near ? 1 : 0) - n.up) * Math.min(1, dt * 6);
      reachR = .85 * (1 - n.up); sweep = Math.sin(n.clock * 4.2) * .4; look = .32 * (1 - n.up); bow = .08 * (1 - n.up);
      headY = n.up * clamp(angDiff(Math.atan2(dx, dz), n.h0), -1.1, 1.1);
    }
    n.carry += (carry - n.carry) * k8; n.reachL += (reachL - n.reachL) * k8; n.reachR += (reachR - n.reachR) * k8; n.sweep = sweep;
    n.look += (look - n.look) * k8; n.bow += (bow - n.bow) * k8; n.headY += (headY - n.headY) * k8;
    W.poseAvatar(n.A, n);
  }
}

/* ----- 말풍선 ----- */
const says = []; const _hp = new THREE.Vector3();
function headPos(A) { A.head.getWorldPosition(_hp); _hp.y += .42; return _hp; }
function say(getPos, text, ms) { const e = el('span', 'say', text); chipsEl.appendChild(e); says.push({ e, getPos, until: performance.now() + ms }); }

/* ================= 이동 ================= */
function setDestination(x, z, pending) {
  const c = clampToWalk(x, z, P.x, P.z); let path = findPath(P.x, P.z, c.x, c.z);
  if (!path.length) { const n = nearestIn(rectsOf(P.x, P.z).map(i => R[i]), x, z); path = n ? [{ x: n.x, z: n.z }] : []; }
  if (hooks.route) { const r = hooks.route(path); if (r) path = detour(P.x, P.z, r); }   // 구역 문을 거쳐 가야 하는 길(대여 구역). 문 쪽으로 꺾는 점을 넣은 뒤에도 포장마차는 돌아간다
  const L = pathLen(P.x, P.z, path);
  P.path = path; P.pending = pending || null; P.ghost = 0; P.pplT = 0; P.replan = false; P.pathRun = S.move === 'run' ? true : S.move === 'walk' ? false : L > T.runDistance; P.runLeft = S.move === 'run' ? T.runSteps / 2 * T.runCycle : Infinity;   /* 뛰기를 고르면 한 번 누를 때 15걸음(runSteps)만 뛰고 나머지는 걷는다(2026-12-10 대표) */   /* 하단 '이동'에서 고른 걷기·뛰기(고르기 전에는 먼 길만 달린다) */ P.pace = 0; P.auto = L > 14;   // 긴 이동 중에만 작은 '멈추기'를 보인다
  if (infoSpot) { infoSpot = null; renderCtx(); }
  return path;
}
const isLocal = t => typeof t.local === 'function' ? t.local() : !!t.local;
function activate(t) {
  if (!t.enabled() || P.mode === 'warp') return;
  if (!t.snapped) { t.snapped = true; if (!isLocal(t) && !inWalk(t.ax, t.az)) { const c = clampToWalk(t.ax, t.az); if (c && Math.hypot(c.x - t.ax, c.z - t.az) < 6) { t.ax = c.x; t.az = c.z; } } }   // 서는 자리가 길 밖(잔디·담 안)이면 가장 가까운 길바닥으로: 그대로 두면 길 끝에서 멈추고 아무 일도 안 일어난다
  hideHint(); if (sheetOpen) closeSheet();
  if (isLocal(t)) { t.act(); return; }
  if (P.mode === 'sit') { standUp(() => setDestination(t.ax, t.az, t)); return; }
  if (P.mode !== 'free') { P.after = () => setDestination(t.ax, t.az, t); return; }
  setDestination(t.ax, t.az, t);
}
/* 다른 사람을 뚫고 지나가지 않는다: 앞쪽 가까운 사람(보이는 아바타)이 있으면 옆으로 비켜 간다 */
const PPL = W.people || [], _pp = new THREE.Vector3(), PR = .48;
/* 충돌(collide.js, 2026-12-12 대표 "아직도 벽 뚫고 다니고 사람끼리 통과해"): 실제로 그려진 벽 · 담 · 매대 · 기둥으로 몸과 카메라를 막고, 사람끼리는 서로 비켜 간다 */
let pplSet = null, pplN = -1;
const isPerson = m => { if (pplN !== PPL.length) { pplSet = new Set(PPL); pplSet.add(avatar.root); pplN = PPL.length; } let o = m; while (o) { if (pplSet.has(o)) return true; o = o.parent; } return false; };
var col = HG.collide ? HG.collide({ THREE, root: outG, groundY, isPerson }) : null;
/* 물건 앞 서는 자리 · 의자에서 일어서는 자리 둘레 0.45m는 막지 않는다(매대 바로 앞에서 체험이 시작되게) */
let standN = -1; const standG = new Map();
function nearStand(x, z) {
  if (standN !== things.length + D.seats.length) { standN = things.length + D.seats.length; standG.clear();
    const add = (ax, az) => { if (typeof ax !== 'number' || typeof az !== 'number') return; const k = Math.floor(ax) + ',' + Math.floor(az); let a = standG.get(k); if (!a) standG.set(k, a = []); a.push(ax, az); };
    things.forEach(t => { if (!t.room && !t.culled) add(t.ax, t.az); }); D.seats.forEach(s => { if (!s.indoor) add(s.ax, s.az); }); }
  for (let i = Math.floor(x) - 1; i <= Math.floor(x) + 1; i++) for (let j = Math.floor(z) - 1; j <= Math.floor(z) + 1; j++) { const a = standG.get(i + ',' + j); if (a) for (let k = 0; k < a.length; k += 2) if (Math.hypot(a[k] - x, a[k + 1] - z) < .45) return true; }
  return false;
}
const BODY_R = .16;
/* 걸어서 지나는 궁문(hooks.camGates) 안은 문짝 · 문턱 그림이 있어도 막지 않는다 */
function inGate(x, z) { const L = hooks.camGates; for (let i = 0; i < L.length; i++) { const g = L[i], s = Math.abs(g.ax === 'x' ? x - g.x : z - g.z), t = Math.abs(g.ax === 'x' ? z - g.z : x - g.x); if (s < g.hd + 1 && t < g.hw + .3) return true; } return false; }
const bodyBlocked = (x, z) => !!col && !indoor && col.bodyHit(x, z, BODY_R) && !nearStand(x, z) && !inGate(x, z);
function bodySegOK(ax, az, bx, bz) { if (!col || indoor) return true; const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / .12)); for (let i = 1; i <= n; i++) { const k = i / n; if (bodyBlocked(ax + (bx - ax) * k, az + (bz - az) * k)) return false; } return true; }
/* 길찾기 결과의 곧은 구간이 벽 · 매대 · 담을 지나면 0.25m 격자로 그 둘레를 돌아가는 길을 찾아 끼운다(걷는 구역 안, 막힌 칸 밖).
   돌아갈 길이 없으면(문 · 다리처럼 그 길로만 갈 수 있는 곳) 그 구간 끝점에 pass를 달아 그 구간만은 예전처럼 지나가게 한다(길에 갇히지 않게) */
function wallRoute(sx, sz, pts) {
  if (!col || indoor || !pts.length) return pts;
  /* 마지막 목적지가 벽 · 담 그림 안이면(벽에 붙은 길 끝을 눌렀을 때) 1m 안 빈 바닥으로 옮긴다 */
  const last = pts[pts.length - 1];
  if (bodyBlocked(last.x, last.z)) { const f = freeNear(last.x, last.z, 1); if (f) { last.x = f.x; last.z = f.z; } }
  const out = []; let ax = sx, az = sz;
  for (let i = 0; i < pts.length; i++) {
    const b = pts[i];
    if (bodySegOK(ax, az, b.x, b.z)) { out.push(b); ax = b.x; az = b.z; continue; }
    if (!bodyBlocked(b.x, b.z)) { const g = gridRoute(ax, az, b.x, b.z); if (g) g.forEach(q => out.push(q)); else b.pass = true; out.push(b); ax = b.x; az = b.z; continue; }
    /* 구역 사이 경유점이 벽에 박혀 있으면(길 구역이 담 그림과 겹친 곳) 그 점은 건너뛰고 다음 빈 경유점까지 격자로 돌아간다 */
    let j = i + 1; while (j < pts.length && bodyBlocked(pts[j].x, pts[j].z)) j++;
    const g = j < pts.length ? gridRoute(ax, az, pts[j].x, pts[j].z) : null;
    if (g) { g.forEach(q => out.push(q)); out.push(pts[j]); ax = pts[j].x; az = pts[j].z; i = j; continue; }
    b.pass = true; out.push(b); ax = b.x; az = b.z;
  }
  return out;
}
function freeNear(x, z, R0) { for (let r = .25; r <= R0 + 1e-6; r += .25) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, qx = x + Math.cos(a) * r, qz = z + Math.sin(a) * r; if (inWalk(qx, qz) && !bodyBlocked(qx, qz)) return { x: qx, z: qz }; } return null; }
function gridRoute(ax, az, bx, bz) {
  const C = .25, M = 8, x0 = Math.min(ax, bx) - M, z0 = Math.min(az, bz) - M, W2 = Math.ceil((Math.abs(bx - ax) + 2 * M) / C) + 1, H2 = Math.ceil((Math.abs(bz - az) + 2 * M) / C) + 1;
  if (W2 * H2 > 90000) return null;
  const free = new Int8Array(W2 * H2), gs = new Float32Array(W2 * H2).fill(1e9), from = new Int32Array(W2 * H2).fill(-1), cx = i => x0 + (i + .5) * C, cz = j => z0 + (j + .5) * C;
  /* 시작 자리가 벽 그림 안이면(지나가기만 되던 구간 끝에 섰을 때) 1.5m 안 막힌 칸은 지나가도 되게 해 가장 가까운 빈 바닥으로 빠져나온다 */
  const sBad = bodyBlocked(ax, az);
  const ok = n => { if (!free[n]) { const i = n % W2, j = (n / W2) | 0, x = cx(i), z = cz(j); free[n] = !inWalk(x, z) ? 2 : !bodyBlocked(x, z) ? 1 : sBad && Math.hypot(x - ax, z - az) < 1.5 ? 3 : 2; } return free[n] !== 2; };
  const si = Math.floor((ax - x0) / C), sj = Math.floor((az - z0) / C), ti = Math.floor((bx - x0) / C), tj = Math.floor((bz - z0) / C), S0 = sj * W2 + si, T0 = tj * W2 + ti;
  /* 시작 칸이 막혀 있으면(벽에 바짝 붙어 섰을 때) 그대로 출발을 허락한다 */
  free[S0] = 1; if (!ok(T0)) return null;
  const open = [S0]; gs[S0] = 0; const hh = n => Math.hypot(n % W2 - ti, ((n / W2) | 0) - tj);
  const D8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let found = false, it = 0;
  while (open.length && it++ < 60000) {
    let bi = 0, bf = 1e9; for (let k = 0; k < open.length; k++) { const f = gs[open[k]] + hh(open[k]); if (f < bf) { bf = f; bi = k; } }
    const n = open[bi]; open[bi] = open[open.length - 1]; open.pop();
    if (n === T0) { found = true; break; }
    const i = n % W2, j = (n / W2) | 0;
    for (const d of D8) { const ni = i + d[0], nj = j + d[1]; if (ni < 0 || nj < 0 || ni >= W2 || nj >= H2) continue; const m = nj * W2 + ni; if (!ok(m)) continue;
      if (d[2] > 1 && (!ok(j * W2 + ni) || !ok(nj * W2 + i))) continue;   // 모서리를 비스듬히 자르지 않는다
      const g = gs[n] + d[2] * (free[m] === 3 ? 4 : 1); if (g < gs[m]) { if (gs[m] === 1e9) open.push(m); gs[m] = g; from[m] = n; } }
    if (open.length > 4000) return null;
  }
  if (!found) return null;
  const cells = []; for (let n = T0; n !== -1 && n !== S0; n = from[n]) cells.push({ x: cx(n % W2), z: cz((n / W2) | 0) }); cells.reverse(); cells.pop();
  /* 줄 당기기: 곧게 갈 수 있는 곳까지 건너뛴다 */
  const res = []; let px = ax, pz = az, k = 0;
  while (k < cells.length) { let far = k; for (let q = cells.length - 1; q > k; q--) if (segInWalk(px, pz, cells[q].x, cells[q].z) && bodySegOK(px, pz, cells[q].x, cells[q].z)) { far = q; break; } res.push(cells[far]); px = cells[far].x; pz = cells[far].z; k = far + 1; }
  return res;
}
const crowd = HG.crowdAvoid ? HG.crowdAvoid({ people: PPL, ok: (x, z) => inWalk(x, z) && !(col && col.bodyHit(x, z, 0)),
  player: () => ({ root: avatar.root, x: P.mode === 'free' ? P.x : 1e9, z: P.mode === 'free' ? P.z : 1e9, vx: Math.sin(P.h) * P.speed, vz: Math.cos(P.h) * P.speed }) }) : null;
function pushPeople(nx, nz, mx, mz) {
  const near = [];
  for (let i = 0; i < PPL.length; i++) {
    const r = PPL[i]; if (r === avatar.root || !r.parent) continue;
    let v = r, vis = true; while (v) { if (!v.visible) { vis = false; break; } v = v.parent; } if (!vis) continue;
    r.getWorldPosition(_pp); const rx = _pp.x - P.x, rz = _pp.z - P.z; if (rx * rx + rz * rz > 4 || Math.abs(_pp.y - groundY(P.x, P.z)) > 1) continue;
    if (rx * mx + rz * mz < 0) continue;   // 뒤에 있는 사람(따라오는 동행)은 밀지 않는다
    near.push({ x: _pp.x, z: _pp.z, lat: rx * -mz + rz * mx, along: rx * mx + rz * mz });
  }
  if (!near.length) return { x: nx, z: nz };
  /* 앞을 막은 사람들(무리)의 반대쪽으로 비켜 간다. 그쪽이 막혔으면 다른 쪽 */
  let sum = 0; near.forEach(q => { if (q.along < 1.6 && Math.abs(q.lat) < 1.1) sum += q.lat; });
  let side = sum > 0 ? -1 : 1; const ok = sd => inWalk(P.x - mz * sd * .9 + mx * .5, P.z + mx * sd * .9 + mz * .5); if (!ok(side) && ok(-side)) side = -side;
  const px = -mz * side, pz = mx * side;
  near.forEach(q => { if (q.along < 1.6 && Math.abs(q.lat) < PR + .15) { nx += px * .035; nz += pz * .035; } });   // 다가가는 동안 미리 옆으로
  for (let it = 0; it < 2; it++) near.forEach(q => {
    const dx = nx - q.x, dz = nz - q.z, d = Math.hypot(dx, dz); if (d >= PR) return;
    let ux = dx / (d || 1), uz = dz / (d || 1); if (d < 1e-3) { ux = px; uz = pz; }
    const k = ux * px + uz * pz; if (k < .35) { ux = ux * .4 + px * .9; uz = uz * .4 + pz * .9; const l = Math.hypot(ux, uz); ux /= l; uz /= l; }
    const qx = q.x + ux * PR, qz = q.z + uz * PR; if (inWalk(qx, qz)) { nx = qx; nz = qz; }
  });
  return { x: nx, z: nz };
}
/* 바닥을 가까이 눌러도 적어도 걷기 10걸음(뛰기를 골랐으면 15걸음)만큼은 그 쪽으로 간다. 더 먼 곳을 누르면 그 자리까지(2026-12-10 대표) */
function reachOut(x, z) {
  if (indoor) return { x, z };
  const run = S.move === 'run', min = run ? T.runSteps / 2 * T.runCycle : T.walkSteps / 2 * T.walkCycle;
  const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d >= min || d < .05) return { x, z };
  const ux = dx / d, uz = dz / d; let bx = x, bz = z;
  for (let t = d; t <= min + 1e-6; t += .2) { const qx = P.x + ux * t, qz = P.z + uz * t; if (!inWalk(qx, qz)) break; bx = qx; bz = qz; }
  return { x: bx, z: bz };
}
function groundTap(x, z) {
  if (P.mode === 'warp') return;
  if (hooks.tap.some(f => f(x, z))) return;
  /* 문 너머(궁 안 · 홍예 속)를 누르면 문 앞에서 멈추지 않고 그 문으로 걸어 들어간다(thing.walkIn). 예전에는 문 앞에서 막혀 '들어가기' 단추를 한 번 더 눌러야 했다 */
  if (P.mode === 'free' && !indoor) { const t = things.find(t => t.walkIn && t.enabled() && t.walkIn(x, z)); if (t) { activate(t); return; } }
  hooks.manual.forEach(f => f('tap'));
  if (P.mode === 'sit') { standUp(() => setDestination(x, z)); return; }
  if (P.mode !== 'free') { P.after = () => setDestination(x, z); return; }
  ({ x, z } = reachOut(x, z));
  setDestination(x, z); ripple(P.path.length ? P.path[P.path.length - 1] : null);
}
function startSit(seat) {
  P.mode = 'sitIn'; P.seat = seat; P.path = []; P.pending = null; P.speed = 0;
  P.tw = { t: 0, dur: reduceMotion ? .2 : .45, x0: P.x, z0: P.z, h0: P.h, x1: seat.x, z1: seat.z, h1: seat.h }; sfx.sit();
}
function standUp(then) {
  if (P.mode !== 'sit') return; const s = P.seat;
  if (trayOnTable) { if (S.order && S.order.done) { S.order = null; renderTray(); } else holdTray(); }
  if (s.kind === 'shop') shopStand(s);
  hooks.stand.forEach(f => f(s));
  saveNow(); P.mode = 'sitOut'; P.after = then || null; P.tw = { t: 0, dur: reduceMotion ? .2 : .4, x0: P.x, z0: P.z, h0: P.h, x1: s.ax, z1: s.az, h1: P.h };
  renderCtx();
}
function warp(to, snd) {
  if (hooks.guard && hooks.guard(to)) return;   // 반납 같은 조건이 남아 있으면 지도 이동도 같은 규칙으로 막는다
  if (P.mode === 'warp') return; if (P.mode === 'sit') { standUp(() => warp(to, snd)); return; }
  const go = () => { P.x = to.x; P.z = to.z; P.h = to.h; P.path = []; P.pending = null; P.speed = 0; P.mode = 'free'; P.lastSafe = { x: P.x, z: P.z }; infoSpot = null; camHome(true); syncPlace(); if (snd) sfx[snd](); renderCtx(); saveNow(); };
  P.path = []; P.pending = null;
  if (reduceMotion || warpInstant) { go(); return; }
  P.mode = 'warp'; fadeEl.classList.add('on'); setTimeout(() => { go(); fadeEl.classList.remove('on'); }, 200);
}
let warpInstant = false;

const keys = {};
const KEYMAP = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (sheetOpen) { closeSheet(); canvas.focus({ preventScroll: true }); } return; }
  const k = KEYMAP[e.code]; if (!k || e.metaKey || e.ctrlKey || e.altKey) return;
  if (sheetOpen) return; keys[k] = true; e.preventDefault();
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
addEventListener('blur', () => { keys.u = keys.d = keys.l = keys.r = false; });

function updatePlayer(dt) {
  P.time += dt;
  if (P.pick > 0) P.pick = Math.max(0, P.pick - dt / .38);
  if (P.wave > 0) P.wave = Math.max(0, P.wave - dt);
  if (P.stir > 0) P.stir = Math.max(0, P.stir - dt * 2.2);
  if (P.eat > 0) {
    P.eat -= dt / 1.3;
    if (!P.eatHit && P.eat < .45) { P.eatHit = true; const f = P.eatFn; P.eatFn = null; if (f) f(); }   // 한입이 입에 닿는 순간: 무엇을 먹었는지는 누른 물건이 정한다
    if (P.eat <= 0) { P.eat = 0; P.eatLeft = false; if (P.eatKind === 'hand') P.eatFood = null; }
  }
  const hasTray = (!!S.order && !trayOnTable) || !!(hooks.carry && hooks.carry());
  P.carry += clamp((hasTray ? 1 : 0) - P.carry, -dt * 6, dt * 6);

  P.driven = !!(hooks.drive && P.mode === 'free' && hooks.drive(dt)); if (P.driven) return;   // 자동으로 움직이는 구간(스케이트 공연·따릉이). 끝나면 카메라가 기본으로 돌아간다
  if (P.mode === 'sitIn' || P.mode === 'sitOut') {
    const w = P.tw; w.t = Math.min(1, w.t + dt / w.dur); const e = ease(w.t);
    P.x = lerp(w.x0, w.x1, e); P.z = lerp(w.z0, w.z1, e); P.h = w.h0 + angDiff(w.h1, w.h0) * e; P.sit = P.mode === 'sitIn' ? e : 1 - e; P.speed = 0;
    if (w.t >= 1) {
      if (P.mode === 'sitIn') {
        P.mode = 'sit'; P.atTable = P.seat.kind !== 'bench' && P.seat.kind !== 'view'; const o = S.order, shared = P.seat.kind === 'table';
        if (shared && o) placeTray(P.seat);
        if (P.seat.kind === 'shop') shopSit(P.seat);
        else if (hooks.sat.some(f => f(P.seat))) { /* town.js가 안내했다 */ }
        else hint(!o ? TX.seatFree : !shared ? TX.seatFree : o.paid ? TX.eatHint : (o.items.length < D.lunch.slots ? TX.needThree : D.lunch.price + '냥을 계산하면 먹을 수 있어요'), 4200);
        renderCtx(); saveNow();
        if (P.after) { const f = P.after; P.after = null; standUp(f); }
      } else {
        P.mode = 'free'; P.seat = null; P.atTable = false; P.sit = 0; renderCtx();
        const f = P.after; P.after = null; if (f) f();
      }
    }
    return;
  }
  if (P.mode !== 'free') { P.speed = 0; return; }

  /* 가려는 방향과 속도 */
  let dirX = 0, dirZ = 0, want = 0, hasDir = false, finalD = -1;
  const kx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), ky = (keys.u ? 1 : 0) - (keys.d ? 1 : 0);
  if (kx || ky) {
    P.path = []; P.pending = null; P.keyT += dt; if (infoSpot) { infoSpot = null; renderCtx(); }
    const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), rx = -fz, rz = fx;
    dirX = fx * ky + rx * kx; dirZ = fz * ky + rz * kx; const l = Math.hypot(dirX, dirZ); dirX /= l; dirZ /= l;   // 대각선도 같은 속도
    want = S.move === 'run' || (S.move !== 'walk' && P.keyT > T.keyRunAfterMs / 1000) ? T.runSpeed : T.walkSpeed; hasDir = true;
  } else {
    P.keyT = 0;
    while (P.path.length) {
      const p = P.path[0], dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz);
      if (P.path.length > 1 && d < .35 && (d < .06 || (segInWalk(P.x, P.z, P.path[1].x, P.path[1].z) && (P.path[0].pass || P.path[1].pass || bodySegOK(P.x, P.z, P.path[1].x, P.path[1].z))))) { P.path.shift(); continue; }   /* 다음 구간이 곧게 열려 있을 때만 모퉁이를 일찍 돈다. 아니면 경유점까지 정확히 간다(좁은 문 모서리에서 비비적대지 않게) */
      if (P.path.length === 1 && d < .03) { P.x = p.x; P.z = p.z; P.path = []; P.speed = 0; break; }
      dirX = dx / d; dirZ = dz / d; hasDir = true;
      const remain = pathLen(P.x, P.z, P.path);
      want = Math.max(.3, Math.min(P.pace || (P.pathRun ? T.runSpeed : T.walkSpeed), Math.sqrt(2 * arrive * remain)));
      if (P.path.length === 1) finalD = d;
      break;
    }
  }
  let target = 0;
  if (hasDir) {
    const err = angDiff(Math.atan2(dirX, dirZ), P.h), a = Math.abs(err);
    P.h += clamp(err, -T.turnRate * dt, T.turnRate * dt);                                      // 몸이 먼저 돈다
    const align = a < .35 ? 1 : a > T.pivotAngle ? 0 : (T.pivotAngle - a) / (T.pivotAngle - .35); // 크게 꺾을 때는 속도를 줄인다
    target = want * align;
  }
  const acc = T.runSpeed / (T.accelMs / 1000), dec = T.runSpeed / (T.decelMs / 1000);
  P.speed += clamp(target - P.speed, -dec * dt, acc * dt);
  if (P.speed < .005) P.speed = 0;
  if (P.speed > 0) {
    /* 몸이 향한 쪽으로 나아간다(옆으로 미끄러지지 않게). 꺾는 중이거나 멈추는 중에는 가던 방향 그대로 줄인다 */
    if (hasDir && target > 0) { if (finalD >= 0 && finalD < .6) { P.mx = dirX; P.mz = dirZ; } else { P.mx = Math.sin(P.h); P.mz = Math.cos(P.h); } }
    let mx = P.mx, mz = P.mz, step = P.speed * dt;
    if (finalD >= 0 && finalD < .6) step = Math.min(step, finalD);
    let nx = P.x + mx * step, nz = P.z + mz * step;
    let byPpl = false;
    if (P.ghost > 0) P.ghost -= dt;
    else if (!(P.pending && finalD >= 0 && finalD < 1.2)) {   // 물건 앞 마지막 한 걸음은 비켜 가지 않는다(서가 앞에 서 있는 손님 때문에 제자리를 맴돌다 멈추던 문제 · 2026-12-11)
      const q = pushPeople(nx, nz, mx, mz), px = q.x - nx, pz = q.z - nz, pl = Math.hypot(px, pz), cap = Math.max(.04, step * 1.5);
      if (pl > cap) { q.x = nx + px / pl * cap; q.z = nz + pz / pl * cap; }   // 한 프레임에 밀리는 거리 한도: 사람 무리 속에서 0.9m씩 튀며 떨리던 문제(#57, 덕수궁 석조전 앞)
      /* 사람에게 막혀 길을 따라 나아가지 못한다(#57): 0.5초 넘게 이어지면 목적지가 1.5m 안이면 그 자리에 멈추고, 아니면 1.2초 동안 사람 사이를 지나간다(1m 좁은 골목에 서 있는 사람) */
      if (P.path.length && !(kx || ky)) {
        const w = P.path[0], prog = Math.hypot(w.x - P.x, w.z - P.z) - Math.hypot(w.x - q.x, w.z - q.z);
        if (pl > 1e-4 && prog < step * .3) { P.pplT = (P.pplT || 0) + dt; byPpl = true; } else P.pplT = 0;
        if (P.pplT > .5) { P.pplT = 0; if (!P.pending && pathLen(P.x, P.z, P.path) < 1.5) { P.path = []; P.speed = 0; q.x = P.x; q.z = P.z; } else P.ghost = 1.2; }
      }
      nx = q.x; nz = q.z;
    }
    if (!inWalk(nx, nz)) { if (inWalk(nx, P.z)) nz = P.z; else if (inWalk(P.x, nz)) nx = P.x; else { nx = P.x; nz = P.z; P.speed = 0; } }
    /* 벽 · 담 · 매대에 막히면 벽을 따라 미끄러진다(비스듬히 35 · 70도, 그다음 x · z 한쪽만). 그래도 막히면 멈춘다. 이미 걸린 자리(예전 저장 위치)에서는 빠져나가게 둔다 */
    const passing = !(kx || ky) && P.path.length && P.path[0].pass;   // 돌아갈 길이 없는 구간(wallRoute)은 예전처럼 지나간다
    if (!passing && (nx !== P.x || nz !== P.z) && bodyBlocked(nx, nz) && !bodyBlocked(P.x, P.z)) {
      const sx = nx - P.x, sz = nz - P.z, sl = Math.hypot(sx, sz); let done = false;
      for (const a of [.6, -.6, 1.2, -1.2]) { const c = Math.cos(a), sn = Math.sin(a), k = Math.cos(a), qx = P.x + (sx * c - sz * sn) * k, qz = P.z + (sx * sn + sz * c) * k; if (inWalk(qx, qz) && !bodyBlocked(qx, qz)) { nx = qx; nz = qz; done = true; break; } }
      if (!done) { if (sl > 0 && inWalk(nx, P.z) && !bodyBlocked(nx, P.z)) nz = P.z; else if (sl > 0 && inWalk(P.x, nz) && !bodyBlocked(P.x, nz)) nx = P.x; else { nx = P.x; nz = P.z; P.speed = 0; } }
    }
    const moved = Math.hypot(nx - P.x, nz - P.z); P.x = nx; P.z = nz;
    /* 막힘: 가려던 만큼의 30%도 못 나아가면 걷는 동작을 실제 움직임에 맞춰 줄이고, 0.35초 넘게 이어지면 자동 이동을 멈춘다(제자리 걸음 방지) */
    if (step > 1e-4 && moved < step * .3 && !byPpl) { P.blk = (P.blk || 0) + dt; P.speed = Math.min(P.speed, moved / Math.max(dt, 1e-3)); if (P.blk > .35) { P.blk = 0; P.speed = 0; const e = P.path[P.path.length - 1], np = P.path.length && !(kx || ky) && !P.replan ? findPath(P.x, P.z, e.x, e.z) : [];
      if (np.length) { P.path = np; P.replan = true; P.ghost = 1.2; P.stk = null; }   // 한 번은 지금 자리에서 길을 다시 찾고 사람 사이를 지나간다(#57: 좁은 골목 사람을 비켜 가다 길 가장자리 막힌 곳에 걸림)
      else if (P.path.length && !(kx || ky)) { P.stk = null; stopAuto('stuck'); stats.stucks++; hint('이쪽은 막혀 있어요. 화면을 옆으로 밀어 둘러보고 다른 곳을 눌러 주세요', 4600); } } } else P.blk = 0;
    if (P.pathRun && P.path.length && !(kx || ky) && P.runLeft !== undefined) { P.runLeft -= moved; if (P.runLeft <= 0) P.pathRun = false; }
    const before = Math.sin(P.phase); P.phase += moved / lerp(T.walkCycle, T.runCycle, P.gait) * Math.PI * 2;
    if (before * Math.sin(P.phase) < 0 && P.speed > .5) { sfx.step(); stats.steps++; }
    stats.dist += moved;
  }
  P.gait += (clamp((P.speed - T.walkSpeed) / (T.runSpeed - T.walkSpeed), 0, 1) - P.gait) * Math.min(1, dt * 8);
  if (inWalk(P.x, P.z)) { P.lastSafe.x = P.x; P.lastSafe.z = P.z; }
  else { P.x = P.lastSafe.x; P.z = P.lastSafe.z; P.speed = 0; stopAuto('stuck'); stats.rescues++; hint('길 밖이라 마지막으로 서 있던 자리로 돌아왔어요. 다른 곳을 눌러 주세요', 4200); }
  /* 막다른 곳: 갈 길이 남았는데 2.2초 동안 거의 나아가지 못하면 자동 이동을 멈추고 조작을 돌려준다. 순간이동은 하지 않는다 */
  if (P.path.length && !(kx || ky)) {
    if (!P.stk || Math.hypot(P.x - P.stk.x, P.z - P.stk.z) > .15) P.stk = { x: P.x, z: P.z, t: 0 };
    else if ((P.stk.t += dt) > 2.2) { P.stk = null; P.speed = 0; stopAuto('stuck'); stats.stucks++; hint('이쪽은 막혀 있어요. 화면을 옆으로 밀어 둘러보고 다른 곳을 눌러 주세요', 4600); }
  } else P.stk = null;

  /* 물건 앞에 도착: 멈춤 → 방향 맞춤 → 동작 */
  if (P.pending && !P.path.length && !hasDir) {
    const t = P.pending;
    if (Math.hypot(P.x - t.ax, P.z - t.az) > .3) P.pending = null;
    else {
      const err = angDiff(t.ah, P.h); P.h += clamp(err, -T.turnRate * dt, T.turnRate * dt);
      if (Math.abs(err) < .1 && P.speed < .2) { P.pending = null; if (t.enabled()) t.act(); }
    }
  }
}
const arrive = (T.runSpeed / (T.decelMs / 1000)) * .5;
const stats = { steps: 0, dist: 0, frames: 0, slow: 0, looks: 0, stucks: 0, rescues: 0 };

/* ================= 카메라: 고정 높이, 살짝 비스듬한 3인칭 ================= */
const cam = { free: Math.PI, keepFree: false, gy: 0, yaw: Math.PI, fx: P.x, fz: P.z, d: 8.2, h: 5, side: 0, ahead: 4.5, lookY: 1.1, mk: 0, user: 0, hold: false, holdYaw: Math.PI, holdD: 0, spin: 0, pull: 0, px: P.x, pz: P.z, seatView: false, cut: 0, lookT: -99, turning: false,
  uz: 1, ut: 0, z: 1, t: 0, foot: true, room: null, home: 0, gk: 0 };   /* uz·ut: 손으로 정한 확대(0.55~1.8배)·내려다보기(0~1). z·t는 화면에 쓰는 값(부드럽게 따라감). foot·room: 전환을 알아채는 데 쓴다 */
/* 걷는 구역에서 m미터 안쪽인가: 둘러볼 때 카메라가 건물 속으로 들어가지 않게 하는 데 쓴다 */
const camOpen = D.camOpen || [];
function camFree(x, z) { if (nearWalk(x, z, .3)) return true; for (let i = 0; i < camOpen.length; i++) { const r = camOpen[i]; if (x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2) return true; } return false; }
function nearWalk(x, z, m) { const a = near(x, z); for (let k = 0; k < a.length; k++) { const r = R[a[k]]; if (x >= r.x1 - m && x <= r.x2 + m && z >= r.z1 - m && z <= r.z2 + m && (!r.seg || inRect({ seg: 1, ax: r.ax, az: r.az, bx: r.bx, bz: r.bz, hw: r.hw + m, x1: r.x1 - m, x2: r.x2 + m, z1: r.z1 - m, z2: r.z2 + m }, x, z))) return true; } return m > GC ? R.some(r => x >= r.x1 - m && x <= r.x2 + m && z >= r.z1 - m && z <= r.z2 + m) : false; }
let camSnap = true, portrait = true;
/* 열 수 있는 가게 문 가까이에서는 시선을 문 쪽으로 살짝 돌린다(세로 화면에서 길가 문이 화면 밖으로 나가지 않게) */
let leanK = 1;
function doorLean(x, z) {
  let a = 0;
  for (const id in IN) { const s = IN[id].street; if (!s.lean) continue; const w = sstep(10, 5, Math.hypot(x - s.x, z - s.z)); if (w > 0) a += s.lean * 2.1 * w; }
  a = clamp(a, -.95, .95) * leanK;   // leanK: 달리는 동안 0, 걷거나 서면 1(서서히)
  const k = D.kiosk, wk = sstep(8, 4, Math.hypot(x - k.x, z - k.z)); if (wk > 0) a += k.lean * wk;
  if (hooks.lean) a += hooks.lean();
  return a;
}
/* 길마다 바라보는 쪽: 광장·월대·궁·통의동 골목은 북쪽, 사직로와 음식문화거리·시장 안은 서쪽, 자하문로는 모퉁이를 돌며 북쪽 */
function yawFor(x, z) {
  if (inPalace(x, z)) return Math.PI;
  let f = faceOf(x, z); if (f !== null) return Math.PI + f * Math.PI / 2 + doorLean(x, z);
  { const a = rectsOf(x, z); for (let k = 0; k < a.length; k++) { const r = R[a[k]]; if (r.seg) { const ew = Math.abs(r.bx - r.ax) > Math.abs(r.bz - r.az) * 1.25; return Math.PI + (ew ? (r.cam === -1 ? -1 : 1) : 0) * Math.PI / 2 + doorLean(x, z); } } }   // 실측 서촌 길: 동서로 난 길은 서쪽, 남북 길은 북쪽을 본다
  if (z > 100) return Math.PI;   // 가게 안 · 앞마당 같은 떨어진 자리. 덕수궁 쪽 길은 위에서 길마다 정한 쪽(f)을 본다
  if (z >= -1.2) f = sstep(1, -19, x) * sstep(13, 5, z);
  else if (x > -58) f = 0;
  else if (x > -70.2) f = sstep(-9, -1.5, z);
  else if (x > -112.7) f = sstep(-70.2, -74, x);
  else if (x > -119.3) f = sstep(-9, -1.5, z);                             // 필운대로: 모퉁이를 돌며 북쪽
  else f = sstep(-119.3, -123, x) * sstep(-63.2, -61, z);                  // 옥인길은 서쪽, 한옥 골목은 북쪽
  return Math.PI + f * Math.PI / 2 + doorLean(x, z);
}
let td2 = 0, th2 = 0, ta2 = 0;
/* 걸어서 지나는 궁문(대한문 · 중화문 등, hooks.camGates): 문 가까이에서는 카메라를 아바타 뒤로 낮고 가깝게 내려 문 아래로 지나가게 한다.
   예전에는 높이 5m 카메라가 문루 지붕 속을 지나가며 화면이 어두운 지붕면으로 가득 차거나, 위에서 내려다보는 것처럼 보였다(12-11 대표).
   g: {x, z, ax: 'x'|'z'(지나는 방향), hd: 문 두께의 반, hw: 문 너비의 반}. 1이면 문 아래 시점, 0이면 기본 */
/* 궁문 같은 큰 덩어리(hooks.camSolids: {x1, x2, z1, z2, top}) 안이면 카메라가 들어가지 않게 당긴다 */
const camHeld = () => touch.id !== null && (touch.mode === 'look' || touch.mode === 'pinch');   // 손가락으로 둘러보거나 확대하는 중
function camSolid(x, z, y) { const L = hooks.camSolids; for (let i = 0; i < L.length; i++) { const b = L[i]; if (y < b.top && x > b.x1 && x < b.x2 && z > b.z1 && z < b.z2) return true; } return false; }
function gateNear(x, z) {
  const L = hooks.camGates; let k = 0, gate = null;
  for (let i = 0; i < L.length; i++) { const g = L[i], s = Math.abs(g.ax === 'x' ? x - g.x : z - g.z), t = Math.abs(g.ax === 'x' ? z - g.z : x - g.x);
    if (t > g.hw + 3) continue; const v = sstep(g.hd + 14, g.hd + 8, s) * sstep(g.hw + 3, g.hw + 1.5, t); if (v > k) { k = v; gate = g; } }
  return { k, gate };
}
/* 기본 카메라로 돌아가기: 장소 이동·실내 출입·앉기와 체험 끝·따릉이 반납 뒤에는 손으로 바꾼 확대·내려다보기·당김을 지우고 길 방향 기본 시점으로 맞춘다.
   방향이 많이 어긋나 있으면 짧게 어두워졌다 밝아지며 한 번에 맞추고(돌려 넘기지 않는다), 조금이면 부드럽게 돌아간다 */
function camHome(now) {
  cam.uz = 1; cam.ut = 0; cam.userYaw = false;
  if (camSnap && !now) { cam.z = 1; cam.t = 0; cam.pull = 0; return; }   // 이미 순간이동으로 맞출 참이면 겹쳐 어두워지지 않게
  if (now || reduceMotion) { cam.z = 1; cam.t = 0; cam.pull = 0; camSnap = true; return; }
  const au = yawFor(P.x, P.z);
  if (!cam.keepFree && Math.abs(angDiff(au, cam.free)) > .9) { cam.home = .36; fadeEl.classList.add('on'); } else cam.home = -.8;   // 음수: 0.8초 동안 부드럽게 길 방향으로
}
/* 큰 방향 바꿈은 돌려 넘기지 않고 0.36초 어두워졌다 밝아지며 길 방향으로 맞춘다(camHome과 같은 방식) */
function camCut() { if (cam.home > 0 || cam.cut || fadeEl.classList.contains('on') || P.mode === 'warp') return; cam.userYaw = false; if (reduceMotion) { camSnap = true; return; } cam.home = .36; fadeEl.classList.add('on'); }
function updateCamera(dt) {
  { const foot = P.mode === 'free' && !P.driven && !(P.rideLift > .01), room = indoor || null;
    if (room !== cam.room) { cam.room = room; cam.foot = foot; camHome(true); }   // 실내 출입·장소 이동: 페이드 안에서 바로 맞춘다
    else if (foot !== cam.foot) { cam.foot = foot; if (foot) camHome(false); } }
  if (cam.home > 0) { cam.home -= dt; if (cam.home <= .18 && fadeEl.classList.contains('on') && !cam.cut) { camHome(true); fadeEl.classList.remove('on'); } if (cam.home <= 0) cam.home = 0; }
  /* 식탁에 앉으면 맞은편에서 정면으로 본다: 앞에 봉투와 의자, 가운데 아바타, 뒤에 엽전깃발과 시장 골목.
     뒤쪽 시점에서 정면 시점으로는 돌려 넘기지 않고(반 바퀴 회전은 어지럽다) 0.2초 어두워졌다 밝아지며 바뀐다. 앉아 있는 동안 카메라는 움직이지 않는다 */
  const wantSeat = (P.mode === 'sit' || P.mode === 'sitIn') && P.seat && P.seat.kind === 'table';
  if (wantSeat !== cam.seatView && !cam.cut) { cam.cut = reduceMotion ? .02 : .42; if (!reduceMotion) fadeEl.classList.add('on'); }
  if (cam.cut) { cam.cut -= dt; if (cam.cut <= .2 && cam.seatView !== wantSeat) { cam.seatView = wantSeat; camSnap = true; cam.keepFree = !wantSeat; fadeEl.classList.remove('on'); } if (cam.cut <= 0) cam.cut = 0; }
  const seatedTable = cam.seatView && !!P.seat;
  let mkP = portrait && !indoor && inMarket(P.x, P.z), td = seatedTable ? 2.55 : mkP ? 8.6 : (portrait ? 7.2 : 11), th = seatedTable ? 1.62 : mkP ? 5.6 : 5, ts = 0, ta = seatedTable ? .1 : (portrait ? 4.5 : 5), tl = seatedTable ? .88 : (portrait ? 1.1 : 1.2);   // 식탁에 앉으면 비스듬히 옆에서: 내 도시락이 몸에 가리지 않게
  /* 궁문 아래 지나기(gateNear): 문 가까이 오면 0.5초에 걸쳐 카메라가 아바타 뒤 낮은 눈높이로 내려와 문 아래로 함께 지나가고, 문을 벗어나면 다시 천천히 올라간다.
     손으로 바꾼 내려다보기 · 확대는 문 앞에서 천천히 기본으로 돌린다(드론처럼 위에서 내려다보거나 지붕 속으로 들어가지 않게) */
  const gn = (!indoor && !seatedTable && hooks.camGates.length) ? gateNear(P.x, P.z) : { k: 0, gate: null };
  const gt = gn.k;
  cam.gk += (gt - cam.gk) * (1 - Math.exp(-dt / (reduceMotion ? .08 : .5))); if (cam.gk < .002 && !gt) cam.gk = 0;
  if (cam.gk) { const g = cam.gk; td += (3.4 - td) * g; th += (2.05 - th) * g; ta += (2.8 - ta) * g; tl += (1.15 - tl) * g; }
  if (gt > .05) { const kr = 1 - Math.exp(-dt / .45); cam.ut += (0 - cam.ut) * kr; cam.uz += (1 - cam.uz) * kr; if (cam.ut < .003) cam.ut = 0; if (Math.abs(cam.uz - 1) < .003) cam.uz = 1; }
  /* 크루 동행 중의 안정 카메라(hooks.steady): 조금 멀리·높이에서 한 방향(북쪽)만 본다. 모퉁이를 돌아도 돌지 않는다.
     들어갈 때와 나올 때는 아주 천천히(초당 20도 이하) 돌고, 거리도 천천히 바뀐다. 멀미를 줄이기 위한 것 */
  /* 수평 고정 카메라(멀미 줄이기): 아바타가 걷다·뛰다 방향을 바꿔도 화면은 돌지 않는다.
     방향은 손가락으로 옆으로 밀 때만 바뀌고(lookBy), 손을 떼면 그 방향을 그대로 지킨다. 밀기 뒤 관성 회전은 없다.
     순간이동(지도·가게 출입·자리 바꾸기)은 짧은 페이드 뒤에 도착지 길 방향으로 한 번에 맞춘다(돌려 넘기지 않는다).
     속도·동행에 따른 확대·축소, 흔들림, 기울기도 없다 */
  const auto = seatedTable ? P.seat.h + Math.PI : yawFor(P.x, P.z);   // 순간이동 직후 처음 맞출 방향으로만 쓴다
  if (indoor) cam.spin = 0;
  let ty = seatedTable ? auto : cam.free;
  const tm = (!indoor && inMarket(P.x, P.z) && !seatedTable && !(hooks.lean && hooks.lean()) && Math.sin(cam.yaw) < -.7) ? 1 : 0;   // 시장 안에서 서쪽을 볼 때만 카메라를 통로 가운데로 당겨 좌판 차양이 앞을 가리지 않게 한다
  if (camSnap) {
    cam.spin = 0; cam.pull = 0; cam.gy = groundY(P.x, P.z);
    if (seatedTable) cam.yaw = auto; else { if (!cam.keepFree) cam.free = auto; cam.yaw = cam.free; }   // 식탁에서 일어나면 앉기 전에 보던 방향으로 돌아간다
    cam.keepFree = false; cam.fx = P.x; cam.fz = P.z; cam.d = td; cam.h = th; cam.side = ts; cam.ahead = ta; cam.lookY = tl; cam.mk = tm; camSnap = false;
  } else {
    /* 데드존 따라가기: 아바타가 초점에서 0.8m 안에서 움직이면 카메라는 가만히 있고, 벗어난 만큼만 같이 옮긴다(지연·튕김 없이) */
    const ex = P.x - cam.fx, ez = P.z - cam.fz, ed = Math.hypot(ex, ez), DZ = T.camDead || .8;
    if (ed > DZ) { const m = (ed - DZ) / ed; cam.fx += ex * m; cam.fz += ez * m; }
    cam.gy += (groundY(P.x, P.z) - cam.gy) * (1 - Math.exp(-dt / .45));
    /* 코너 따라 돌기: 직진 중에는 돌지 않는다. 길 방향(auto)과 20도 넘게 어긋난 채 걷고 있을 때만 새 골목 쪽으로 초당 36도 이하로 천천히 돌고,
       거의 맞으면(1도) 멈춘다. 손가락으로 민 뒤 4초 동안, 서 있을 때, 실내·식탁에서는 돌지 않는다(손을 떼면 시점 회전이 멈춘다) */
    if (cam.home < 0) { cam.home = Math.min(0, cam.home + dt); if (!seatedTable && !cam.keepFree) cam.free += angDiff(auto, cam.free) * (1 - Math.exp(-dt / .25)); }
    else if (cam.userYaw && !camHeld() && P.time - cam.lookT > 1.2 && !seatedTable && !indoor && !cam.keepFree) {   // 손으로 옆으로 돌려 둔 방향도 손을 떼고 1.2초 뒤 천천히(초당 40도 이하) 길 방향 정면으로 돌아온다
      const dy = angDiff(auto, cam.free); if (Math.abs(dy) > 1.6) camCut(); else cam.free += clamp(dy * (1 - Math.exp(-dt / .6)), -.7 * dt, .7 * dt); if (Math.abs(dy) < .03) cam.userYaw = false; cam.turning = false;
    }
    else if (gn.k > .2 && gn.gate && (P.speed > .3 || P.path.length)) {   // 문을 지나는 동안에는 문을 곧게 지나는 방향(걷는 쪽)으로 천천히 맞춘다. 옆으로 돌려 둔 채 낮게 내려오면 문 기둥 · 벽 속으로 들어간다
      const g = gn.gate, a = g.ax === 'x' ? [Math.PI / 2, -Math.PI / 2] : [0, Math.PI], go = Math.abs(angDiff(a[0], P.h)) < Math.abs(angDiff(a[1], P.h)) ? a[0] : a[1];
      const dy = angDiff(go, cam.free); cam.free += clamp(dy * (1 - Math.exp(-dt / .6)), -.7 * dt, .7 * dt); cam.turning = false;
    }
    else if (!seatedTable && !indoor && (P.speed > .3 || P.rideLift > .5) && P.time - cam.lookT > 4 && !(P.pending && Math.hypot(P.x - P.pending.ax, P.z - P.pending.az) < 8)) {   // 따릉이를 타는 동안에도 길 방향을 따라 돈다(안 돌면 내린 뒤 벽 쪽을 보고 확대된 채 남았다). 가까운 물건(정수기 등)으로 몇 걸음 가는 동안에는 돌지 않는다(12-11 대표: 물 받을 때 화면이 돌았다)
      const dy = angDiff(auto, cam.free);
      if (Math.abs(dy) > 1.6 && !cam.turning) { camCut(); cam.turning = false; }   // 90도 넘게 돌아야 하면 돌리지 않고 짧게 어두워졌다 밝아지며 맞춘다(반 바퀴 회전은 어지럽다)
      else if (Math.abs(dy) > .35) cam.turning = true; else if (Math.abs(dy) < .02) cam.turning = false;
      if (cam.turning) cam.free += clamp(dy * (1 - Math.exp(-dt / .7)), -.63 * dt, .63 * dt);
    } else cam.turning = false;
    cam.yaw = ty = cam.free;
    const ks = 1 - Math.exp(-dt / (reduceMotion ? .12 : .6));   // 시장 출입 같은 구역 바뀜에서만 거리·높이가 천천히 바뀐다
    const cx = hooks.camX ? hooks.camX() : 0; td2 = td; th2 = th; ta2 = ta;
    cam.d += (td2 + cx - cam.d) * ks; cam.h += (th2 + cx * .45 - cam.h) * ks; cam.ahead += (ta2 - cam.ahead) * ks; cam.side += (ts - cam.side) * ks; cam.lookY += (tl - cam.lookY) * ks; cam.mk += (tm - cam.mk) * ks;
  }
  const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), rx = -fz, rz = fx;
  /* 손으로 정한 확대·내려다보기: 기본 거리·높이에서 같은 각도로 멀어지거나 다가가고, 내려다보기는 아바타를 중심으로 위로 돈다 */
  /* 전역 규칙(12-11 대표, 여러 번 요청): 손으로 위에서 내려다보게 하거나 확대 · 축소해 두어도, 손을 떼고 0.8초 뒤 어디서든 천천히(약 1.5초) 아바타 뒤 정면 기본 시점으로 돌아온다.
     내려다보기 최대 각도도 57도로 낮췄다(예전 79도: 드론처럼 바로 위에서 보였다). 다른 작업에서 되돌리지 말 것(DECISIONS.md) */
  if (!camHeld() && P.time - cam.lookT > .8 && (cam.ut || cam.uz !== 1)) { const kb = 1 - Math.exp(-dt / .5); cam.ut += (0 - cam.ut) * kb; cam.uz += (1 - cam.uz) * kb; if (cam.ut < .004) cam.ut = 0; if (Math.abs(cam.uz - 1) < .004) cam.uz = 1; }
  const kz = 1 - Math.exp(-dt / (reduceMotion ? .05 : .16)); cam.z += (cam.uz - cam.z) * kz; cam.t += (cam.ut - cam.t) * kz;
  const user = !seatedTable && !indoor, uz = user ? cam.z : 1, ut = user ? cam.t : 0;
  const e0 = Math.atan2(cam.h - cam.lookY, cam.d), ev = e0 + (1.0 - e0) * ut, rad = Math.hypot(cam.d, cam.h - cam.lookY) * uz;
  const bd = rad * Math.cos(ev), bh = cam.lookY + rad * Math.sin(ev);
  /* 카메라 뒤쪽이 건물·산이면 카메라를 아바타 쪽으로 당기고 조금 낮춘다(아바타가 가려지지 않게). 길 방향과 어긋나게 보거나 멀리 뺐을 때만 살피고, 위에서 내려다볼수록 덜 당긴다 */
  let pull = 0; const off = seatedTable ? 0 : Math.max(Math.min(1, Math.abs(angDiff(cam.yaw, auto)) / .35), clamp((uz - 1) * 4, 0, 1)) * (1 - ut);
  if (!indoor && !seatedTable) {
    /* 건물(실측 서촌 · hooks.camBlock)이 카메라와 아바타 사이에 있으면 늘 당긴다. 그 밖의 길 밖(산 등)은 예전처럼 멀리 뺐거나 옆으로 볼 때만 */
    let ok = bd, hard = false; const n = Math.ceil(bd / .2), cb = hooks.camBlock;
    for (let i = 1; i <= n; i++) { const t = Math.min(bd, i * .2), x = cam.fx - fx * t + rx * cam.side * t / bd, z = cam.fz - fz * t + rz * cam.side * t / bd, y = cam.lookY + (bh - cam.lookY) * t / bd;
      if ((cb && cb(x, z, y + cam.gy)) || camSolid(x, z, y + cam.gy) || (col && col.camAt(x, z, y + cam.gy))) { ok = Math.max(1.2, t - .6); hard = true; break; }
      if (off > 0 && !camFree(x, z)) { ok = Math.max(1.6, t - .5); break; } }   /* 벽에 바짝 붙어도 아바타 바로 위로 올라가지 않는다 */
    pull = (bd - ok) * (hard ? 1 : off);
  }
  cam.pull += (pull - cam.pull) * (1 - Math.exp(-dt / .28)); if (cam.pull < .01 && !pull) cam.pull = 0;
  /* 캐릭터가 기본 크기의 3배 넘게 커 보이지 않게: 벽 때문에 당겨도 카메라는 기본 거리의 약 1/3보다 가까이 오지 않는다(12-11 대표). 더 가려지면 아래 실루엣이 보인다 */
  const cd = Math.max(seatedTable ? .8 : Math.max(2.4, (portrait ? 7.2 : 11) * .36), bd - cam.pull), ch = seatedTable ? cam.h : (ut > .02 ? bh : Math.min(bh, Math.max(2.4, bh * cd / bd))), ca = (cam.ahead - cam.pull * .6) * (1 - ut);   // 벽에 가까우면 아바타 쪽으로 당긴다(높이도 같이 낮춰 내려다보는 각도를 지킨다). 내려다볼수록 시선은 아바타로
  /* 3배 한도까지 당겨도 벽이 캐릭터를 가리면(벽에 등을 대고 섰을 때): 먼저 카메라를 조금 높이고(내려다보기 57도 안), 그래도 막히면 옆으로 조금 돌려
     벽이 없는 쪽에서 본다. 비켜 둔 만큼은 벽에서 벗어나면 부드럽게 원래대로(캐릭터 뒤 정면) 돌아온다. 이 둘로도 안 되면 예전처럼 가린 부분만 잘라 보인다 */
  let wantLift = 0, wantOrb = 0, wantIn = 0;
  const minD = seatedTable ? .8 : Math.max(2.4, (portrait ? 7.2 : 11) * .36);
  if (col && !indoor && !seatedTable && P.mode !== 'warp') {
    const g0 = groundY(P.x, P.z), hy = g0 + 1.25, fy = g0 + .3, gy0 = cam.gy;
    /* 후보 자리(당김 inn · 옆으로 돌림 orb · 높임 lift)에서 머리와 발 둘 다 보이나. 발이 가리면 화면 아래가 벽 면으로 덮인다 */
    const at = (inn, orb, lift) => { const d = Math.max(minD, cd - inn), k = d / cd, c = Math.cos(orb), sn = Math.sin(orb), ox = (-fx * cd + rx * cam.side) * k, oz = (-fz * cd + rz * cam.side) * k, px = cam.fx + ox * c - oz * sn, pz = cam.fz + ox * sn + oz * c;
      const py = Math.min(ch * (inn ? Math.max(.75, k) : 1) + lift, cam.lookY + d * 1.5) + gy0;
      const vx = px - P.x, vz = pz - P.z, vl = Math.hypot(vx, vz) || 1, qx = P.x + vx / vl * Math.min(4, vl * .6), qz = P.z + vz / vl * Math.min(4, vl * .6);   // 캐릭터 앞 바닥(화면 아래쪽)
      return !col.camAt(px, pz, py) && col.camClear(P.x, hy, P.z, px, py, pz) >= .999 && col.camClear(P.x, fy, P.z, px, py, pz) >= .999 && col.camClear(qx, groundY(qx, qz) + .15, qz, px, py, pz) >= .999; };
    if (!at(0, 0, 0)) { let found = false;
      for (let inn = .5; inn <= cd - minD + .01 && !found; inn += .5) if (at(inn, 0, 0)) { wantIn = inn; found = true; }
      if (!found) for (const lift of [.6, 1.2, 1.9, 2.7]) if (at(cd - minD, 0, lift)) { wantIn = cd - minD; wantLift = lift; found = true; break; }
      if (!found) for (const orb of [.35, -.35, .7, -.7, 1.05, -1.05]) { for (const lift of [0, 1.2, 2.4]) if (at(0, orb, lift)) { wantOrb = orb; wantLift = lift; found = true; break; } if (found) break; }
      if (!found) { wantLift = cam.lift || 0; wantOrb = cam.orb || 0; wantIn = cam.inn || 0; } }
  }
  { const kl = 1 - Math.exp(-dt / ((wantLift > (cam.lift || 0)) ? .18 : .7)), ko = 1 - Math.exp(-dt / ((Math.abs(wantOrb) > Math.abs(cam.orb || 0)) ? .25 : .9)), ki = 1 - Math.exp(-dt / ((wantIn > (cam.inn || 0)) ? .15 : .7));
    cam.lift = (cam.lift || 0) + (wantLift - (cam.lift || 0)) * kl; cam.orb = (cam.orb || 0) + (wantOrb - (cam.orb || 0)) * ko; cam.inn = (cam.inn || 0) + (wantIn - (cam.inn || 0)) * ki;
    if (Math.abs(cam.lift) < .005 && !wantLift) cam.lift = 0; if (Math.abs(cam.orb) < .002 && !wantOrb) cam.orb = 0; if (Math.abs(cam.inn) < .005 && !wantIn) cam.inn = 0; }
  { const d = Math.max(Math.min(minD, cd), cd - cam.inn), k = d / cd, c = Math.cos(cam.orb), sn = Math.sin(cam.orb), ox = (-fx * cd + rx * cam.side) * k, oz = (-fz * cd + rz * cam.side) * k;
    camera.position.set(cam.fx + ox * c - oz * sn, Math.min(ch * (cam.inn ? Math.max(.75, k) : 1) + cam.lift, cam.lookY + d * 1.5) + cam.gy, cam.fz + ox * sn + oz * c); }
  const mz = cam.mk > .001 ? (MKZ - cam.fz) * .65 * cam.mk : 0;   // 시선 방향은 그대로 두고 통로 가운데 쪽으로 나란히 옮긴다
  camera.position.z += mz;
  camera.lookAt(cam.fx + fx * ca, cam.lookY + cam.gy, cam.fz + fz * ca + mz);
  /* 실내: 방 전체가 보이는 고정 시점 → 앉으면 식탁 → 비빌 때는 그릇 가까이 */
  if (indoor) {
    const ov = roomCam();
    if (!ovOn) { ovP.copy(ov.p); ovL.copy(ov.l); ovOn = true; } else { const k = 1 - Math.exp(-dt / (reduceMotion ? .08 : .3)); ovP.lerp(ov.p, k); ovL.lerp(ov.l, k); }
    camera.position.copy(ovP); camera.lookAt(ovL);
  } else ovOn = false;
  camera.updateMatrixWorld();
}
const ovP = new THREE.Vector3(), ovL = new THREE.Vector3(), _op = new THREE.Vector3(), _ol = new THREE.Vector3(); let ovOn = false;
function roomCam() {
  const I = IN[indoor], ox = I.origin.x, oz = I.origin.z;
  if (hooks.cam && I.kind !== 'shop') { const c = hooks.cam(I, portrait); _op.copy(c.p); _ol.copy(c.l); return { p: _op, l: _ol }; }
  if (mix.on && dishOn) { const p = dishOn.g.position; _op.set(p.x, p.y + 1.0, p.z + .62); _ol.set(p.x, p.y + .02, p.z - .04); }
  else if ((P.mode === 'sit' || P.mode === 'sitIn') && P.seat && P.seat.kind === 'shop') {
    const s = I.seats.find(k => k.id === P.seat.key), bx = s.x + (s.table.x > s.x ? .55 : -.55), cx = ox + bx + clamp(I.board.x - bx, -.45, .45), tz = oz + s.table.z;   // 그릇이 화면 안에 들어오게, 차림표 쪽으로는 조금만 치우친다
    const cz = Math.min(tz + (portrait ? 3.9 : 3.4), oz - .3), dist = cz - tz;   // 문틀이 앞을 가리지 않게 방 안쪽에서 본다
    _op.set(cx, 1.7 + .41 * dist, cz); _ol.set(cx, .85, tz - .6);
  } else if (portrait) { _op.set(ox, 5.9, oz + 5.8); _ol.set(ox, .9, oz - 2.6); } else { _op.set(ox, 5, oz + 5.2); _ol.set(ox, .9, oz - 3); }
  return { p: _op, l: _ol };
}
/* 근정문: 카메라와 아바타 사이를 가릴 때만 잠깐 걷어 낸다 */
const occl = [{ meshes: [world.meshes.gjm].filter(Boolean), op: 1, test: () => inPalace(P.x, P.z) && P.z < -44.05 && camera.position.z > -51.4 }];
/* 길 위의 아치 간판도 아바타는 지났는데 카메라가 아직 못 지난 동안에는 걷어 낸다 */
world.arches.forEach(a => occl.push({ meshes: [world.meshes[a.zn], a.sign].filter(m => m && m.material), op: 1, test: () => !indoor && Math.abs(P.z - a.z) < 7 && P.x < a.x - .2 && camera.position.x > a.x - .6 }));
function updateOccluder(dt) {
  for (let i = 0; i < occl.length; i++) {
    const o = occl[i]; o.op = clamp(o.op + (o.test() ? -1 : 1) * dt / (reduceMotion ? .01 : .22), 0, 1);
    for (let j = 0; j < o.meshes.length; j++) { const m = o.meshes[j]; m.visible = o.op > .02; m.material.transparent = o.op < .99; m.material.opacity = o.op; }
  }
}
function resize() {
  const w = window.innerWidth, h = window.innerHeight; if (!w || !h) return;
  portrait = h >= w; renderer.setPixelRatio(pixelRatio); renderer.setSize(w, h, false);
  camera.aspect = w / h;
  /* 세로 화면: 좌우가 너무 좁아 길가 가게 문과 옆 사람이 화면 밖으로 나갔다. 좌우 시야가 적어도 43도가 되게 위아래 시야를 넓힌다(66~80도) */
  camera.fov = portrait ? clamp(2 * Math.atan(Math.tan(21.5 * Math.PI / 180) / (w / h)) * 180 / Math.PI, 66, 80) : 50; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 120)); resize();

/* ================= 터치·클릭 ================= */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const rip = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0, depthWrite: false })); rip.rotation.x = -Math.PI / 2; rip.visible = false; rip.renderOrder = 3; scene.add(rip);
let ripT = 0;
function ripple(p) { if (!p) return; rip.position.set(p.x, .04 + groundY(p.x, p.z), p.z); rip.visible = true; ripT = 1; }
/* 이름표끼리 겹치면 위(아래 이름표는 아래)로 비켜 띄운다. 겹친 채 두면 손가락이 엉뚱한 단추를 누른다 */
const chipBoxes = [];
/* 이름표·말풍선이 올라갈 수 있는 가장 위: 맨 위 검색창(#ysearch)·버튼 줄 아래. 화면 크기가 바뀔 때만 다시 잰다 */
let topSafeV = 0, topSafeW = 0;
function topSafe() {
  if (topSafeW !== window.innerWidth + window.innerHeight * 1e4) { const e = document.getElementById('ysearch'); if (e) topSafeW = window.innerWidth + window.innerHeight * 1e4; const r = e ? e.getBoundingClientRect() : null; topSafeV = r && r.height ? Math.round(r.bottom) + 6 : 56; if (topSafeV > 140) topSafeV = 56; }
  return topSafeV;
}
function unclash(cx, y, w, h, below) {
  y = Math.max(y, below ? topSafe() - 10 : topSafe() + h);   /* 맨 위 검색창 밑으로만 */
  const box = () => below ? [cx - w / 2, y + 10, cx + w / 2, y + 10 + h] : [cx - w / 2, y - h, cx + w / 2, y];
  for (let k = 0; k < 6; k++) {
    const b = box(), hit = chipBoxes.find(o => b[0] < o[2] + 4 && b[2] > o[0] - 4 && b[1] < o[3] + 4 && b[3] > o[1] - 4);
    if (!hit) break;
    y = below ? hit[3] + 4 - 10 + 1 : hit[1] - 4 - 1;
  }
  chipBoxes.push(box()); return y;
}
function pickAt(cx, cy) {
  const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (P.mode === 'sit') { const mine = ray.intersectObjects(proxies.filter(p => p.userData.thing.near && isLocal(p.userData.thing)), false); if (mine.length) return { thing: mine[0].object.userData.thing }; }   // 앉아 있을 때는 내 앞의 물건이 먼저
  const hits = ray.intersectObjects(proxies.filter(p => p.userData.thing.near), false);   // 손 닿는 거리의 물건이 바닥보다 먼저. 멀리 있는 문·의자는 그쪽으로 걸어갈 뿐이다
  const o = ray.ray.origin, d = ray.ray.direction; let gx, gz;
  const py = groundY(P.x, P.z);   // 바닥 누르기는 내가 서 있는 높이의 평면에서 잰다
  if (d.y < -.02) { const t = Math.min((py - o.y) / d.y, 90); gx = o.x + d.x * t; gz = o.z + d.z * t; }
  else { const l = Math.hypot(d.x, d.z) || 1; gx = o.x + d.x / l * 60; gz = o.z + d.z / l * 60; }
  if (hits.length) {
    /* 물건의 누르는 범위는 손가락에 맞춰 넉넉하다. 그 너머 먼 길바닥을 누른 것이면(물건보다 4.5m 넘게 뒤, 걸을 수 있는 바닥) 바닥을 누른 것으로 본다.
       예전에는 안내판·벤치 너머 먼 바닥을 눌러도 그 물건 앞까지만 걸어갔다 */
    const t = hits[0].object.userData.thing;   // solid: 포장마차처럼 너머가 보이지 않는 큰 물건은 천막·간판을 눌러도 그 물건이다
    if (t.solid || !(P.mode === 'free' && !indoor && !t.room && d.y < -.02 && inWalk(gx, gz) && Math.hypot(gx - t.x, gz - t.z) > 4.5)) return { thing: t };
  }
  return { x: gx, z: gz };
}
/* 누르기와 끌기를 가른다.
   - 짧게 눌렀다 떼면 '누르기': 바닥이면 걸어가고, 물건이면 그 물건을 쓴다. 손을 뗄 때 정한다
   - 손가락 하나로 옆으로 끌면 '둘러보기': 카메라만 아바타 둘레를 돈다. 걷지 않는다
   - 위아래로 끌면 내려다보기(아래로 끌수록 위에서 본다), 두 손가락을 벌리고 오므리거나 마우스 휠을 굴리면 확대·축소
   - 옆으로 끌어 도는 양에는 한계가 없다(산이나 건물 뒤도 둘러볼 수 있다). 장소를 옮기거나 체험이 끝나면 기본 카메라로 돌아간다
   버튼·지도·안내판 위에서 끄는 것은 캔버스가 받지 않으므로 화면이 돌지 않는다 */
const TAPPX = 16, ROTK = 1.7;   // 살짝 스친 손가락으로 화면이 돌지 않게 끌기 기준을 키우고 돌아가는 양을 줄였다
const touch = { id: null, sx: 0, sy: 0, lx: 0, ly: 0, lt: 0, mode: '', v: 0, id2: null, x2: 0, y2: 0, pd: 0, pz: 1 };
const TILTK = 2.2;
function tiltBy(dy) { if (dy) { cam.ut = clamp(cam.ut + dy, 0, 1); cam.lookT = P.time; } }
function zoomBy(f) { cam.uz = clamp(cam.uz * f, .55, 1.8); cam.lookT = P.time; }
/* 끌기 방향 잠금(#54): 뚜렷하게 옆으로 미는 손가락은 옆으로 돌리기만, 뚜렷하게 위아래로 미는 손가락은 내려다보기만 바꾼다.
   예전에는 옆으로 둘러보다 손가락이 조금만 아래로 흘러도 화면이 위에서 내려다보는 쪽(드론 시점)으로 기울었다. 비스듬히 밀거나, 잠긴 뒤에도 다른 방향으로 48px 넘게 밀면 둘 다 바뀐다 */
function lookAxis(dx, dy) { const ax = Math.abs(dx), ay = Math.abs(dy); touch.axis = ax > ay * 2 ? 'h' : ay > ax * 2 ? 'v' : 'b'; touch.ox = 0; }
function dragLook(e, now) { const mx = e.clientX - touch.lx, my = e.clientY - touch.ly; let da = mx / window.innerWidth * ROTK, dy = my / window.innerHeight * TILTK; const dt = Math.max(4, now - touch.lt) / 1000; touch.lx = e.clientX; touch.ly = e.clientY; touch.lt = now;
  if (touch.axis === 'h' || touch.axis === 'v') { touch.ox += Math.abs(touch.axis === 'h' ? my : mx); if (touch.ox > 48) touch.axis = 'b'; else if (touch.axis === 'h') dy = 0; else da = 0; }
  lookBy(da); tiltBy(dy); touch.v = touch.v * .45 + (da / dt) * .55; }
const canLook = () => !indoor && !mix.on;
function lookBy(da) {
  /* 예전에는 길 방향에서 52도 넘게 돌리지 못했다. 산·건물 뒤를 둘러볼 수 없다는 요청으로 한계를 없앴다(장소를 옮기면 기본 방향으로 돌아간다) */
  cam.free += da; cam.yaw = cam.free; cam.lookT = P.time; cam.turning = false; cam.userYaw = true; }   /* 옆으로 민 만큼만 돈다. 손을 떼면 그 방향 그대로(관성 없음) */
function tapAt(x, y) {
  const hit = pickAt(x, y); hideHint();
  if (menuOpen && !(hit.thing && hit.thing.id.indexOf('menu:') === 0)) { menuOpen = null; renderCtx(); if (!hit.thing) return; }
  if (hit.thing) { activate(hit.thing); return; }
  groundTap(hit.x, hit.z);
}
canvas.addEventListener('pointerdown', e => {
  if (e.button !== undefined && e.button > 0) return;
  if (touch.id !== null && touch.id !== e.pointerId) {   // 두 번째 손가락: 확대·축소(밖에서만)
    if (touch.id2 === null && canLook()) { touch.id2 = e.pointerId; touch.x2 = e.clientX; touch.y2 = e.clientY; touch.pd = Math.hypot(touch.x2 - touch.lx, touch.y2 - touch.ly) || 1; touch.pz = cam.uz; touch.mode = 'pinch'; hideHint(); try { canvas.setPointerCapture(e.pointerId); } catch (err) {} }
    else touch.mode = 'cancel';
    cam.spin = 0; return; }
  if (performance.now() < guardUntil) return;
  if (sheetOpen) { closeSheet(); return; }
  if (mix.on) { mixDown(e); return; }
  touch.id = e.pointerId; touch.sx = touch.lx = e.clientX; touch.sy = touch.ly = e.clientY; touch.lt = performance.now(); touch.mode = 'tap'; touch.chipT = null; touch.v = 0; touch.id2 = null; cam.spin = 0; touch.t0 = touch.lt; touch.f0 = cam.free; touch.u0 = cam.ut;
  try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
});
canvas.addEventListener('pointermove', e => {
  if (mix.on) { if (mix.pid === e.pointerId) mixMove(e); return; }
  if (touch.mode === 'pinch') {
    if (e.pointerId === touch.id) { touch.lx = e.clientX; touch.ly = e.clientY; } else if (e.pointerId === touch.id2) { touch.x2 = e.clientX; touch.y2 = e.clientY; } else return;
    const d = Math.hypot(touch.x2 - touch.lx, touch.y2 - touch.ly) || 1; cam.uz = clamp(touch.pz * touch.pd / d, .55, 1.8); cam.lookT = P.time; return;   // 벌리면 다가가고 오므리면 멀어진다
  }
  if (touch.id !== e.pointerId || touch.mode === 'cancel' || touch.mode === 'chip') return;   // 이름표에서 시작한 손가락은 이름표 쪽에서만 처리한다
  const now = performance.now();
  if (touch.mode === 'tap') {
    const dx = e.clientX - touch.sx, dy = e.clientY - touch.sy; if (Math.hypot(dx, dy) < TAPPX) return;
    touch.mode = canLook() ? 'look' : 'cancel'; lookAxis(dx, dy);
    touch.lx = e.clientX; touch.ly = e.clientY; touch.lt = now; if (touch.mode === 'look') { hideHint(); cam.holdD = 0; stats.looks++; }
    return;
  }
  dragLook(e, now);
});
/* 마우스 휠: 확대·축소(밖에서만) */
canvas.addEventListener('wheel', e => { if (!canLook() || sheetOpen) return; e.preventDefault(); zoomBy(Math.exp(clamp(e.deltaY, -120, 120) * .0016)); }, { passive: false });
const endTouch = (e, cancelled) => {
  if (mix.pid === e.pointerId) mix.pid = null;
  if (touch.mode === 'pinch' && (e.pointerId === touch.id || e.pointerId === touch.id2)) { touch.id = null; touch.id2 = null; touch.mode = ''; return; }   // 확대를 마치면 남은 손가락은 누르기로 치지 않는다
  if (touch.id !== e.pointerId) return;
  const mode = touch.mode; touch.id = null; touch.mode = ''; touch.chipT = null;
  if (cancelled) return;
  /* 짧고 작게 미끄러진 누르기(0.35초 안, 40px 안)는 끌기가 아니라 누르기로 친다. 조금 돌아간 화면 · 내려다보기는 누르기 전으로 되돌린다.
     예전에는 화면 위쪽(문 너머)을 누르다 손가락이 살짝 밀리면 걷지 않고 화면만 위에서 내려다보는 쪽으로 기울었다(12-11 대표) */
  if (mode === 'look' && performance.now() - touch.t0 < 350 && Math.hypot(e.clientX - touch.sx, e.clientY - touch.sy) < 40 && canLook()) { cam.free = cam.yaw = touch.f0; cam.ut = touch.u0; tapAt(touch.sx, touch.sy); return; }
  if (mode === 'look') return;   /* 손을 떼면 그 자리에서 멈춘다(관성 회전 없음) */
  if (mode === 'tap') tapAt(touch.sx, touch.sy);
};
canvas.addEventListener('pointerup', e => endTouch(e, false)); canvas.addEventListener('pointercancel', e => endTouch(e, true));
/* 이름표(물건 위의 작은 글자) 위에서 시작한 옆으로 밀기도 둘러보기로 친다. 밀었으면 그 이름표는 눌린 것으로 치지 않는다 */
let chipSwipeT = 0;
chipsEl.addEventListener('pointerdown', e => { if (touch.id !== null || (e.button !== undefined && e.button > 0) || mix.on || sheetOpen) return; touch.id = e.pointerId; touch.sx = touch.lx = e.clientX; touch.sy = touch.ly = e.clientY; touch.lt = performance.now(); touch.mode = 'chip'; touch.v = 0; cam.spin = 0; touch.t0 = touch.lt; touch.f0 = cam.free; touch.u0 = cam.ut; const cb = e.target.closest && e.target.closest('.chip'); touch.chipT = cb && cb._thing || null; });
chipsEl.addEventListener('pointermove', e => {
  if (touch.id !== e.pointerId) return; const now = performance.now();
  if (touch.mode === 'chip') { const dx = e.clientX - touch.sx, dy = e.clientY - touch.sy; if (Math.hypot(dx, dy) < TAPPX) return; if (!canLook()) { touch.mode = 'cancel'; return; } touch.mode = 'look'; lookAxis(dx, dy); touch.lx = e.clientX; touch.ly = e.clientY; touch.lt = now; hideHint(); cam.holdD = 0; stats.looks++; chipSwipeT = now; return; }
  if (touch.mode !== 'look') return; dragLook(e, now); chipSwipeT = now;
});
/* 이름표를 누르다 손가락이 살짝 밀린 것(0.35초 안, 40px 안)은 바닥과 같이 누르기로 친다: 돌아간 화면을 되돌리고 그 물건을 쓴다(#54).
   예전에는 이 경우 화면만 돌고 누르기는 버려져, 차양에 가린 온수기 이름표를 몇 번씩 다시 누르는 동안 화면이 자꾸 돌았다 */
const endChip = e => { if (touch.id !== e.pointerId) return; const mode = touch.mode, t = touch.chipT; touch.id = null; touch.mode = ''; touch.chipT = null;
  if (mode === 'look' && e.type === 'pointerup' && t && performance.now() - touch.t0 < 350 && Math.hypot(e.clientX - touch.sx, e.clientY - touch.sy) < 40 && canLook()) { cam.free = cam.yaw = touch.f0; cam.ut = touch.u0; chipSwipeT = performance.now(); activate(t); return; }
  if (mode === 'look') chipSwipeT = performance.now(); };
chipsEl.addEventListener('pointerup', endChip); chipsEl.addEventListener('pointercancel', endChip);
chipsEl.addEventListener('click', e => { if (performance.now() - chipSwipeT < 450) { e.stopPropagation(); e.preventDefault(); } }, true);
canvas.addEventListener('contextmenu', e => e.preventDefault());

/* ================= 가려진 내 캐릭터 보이게(12-11 대표: 어느 구간에서는 건물에 가려 캐릭터가 안 보였다) =================
   카메라와 캐릭터 사이를 건물 · 담 · 지붕 · 차양이 가리면 그 물체의 가리는 부분만 잘라 보인다(아래 cutPatch). 실루엣은 쓰지 않는다(흰 덩어리처럼 보였다).
   가림은 6프레임마다 카메라 → 머리 · 가슴 · 발 세 점으로 살핀다. 실내에서는 쓰지 않는다 */
const xray = { hidden: false, n: 0, ray: new THREE.Raycaster(), v: new THREE.Vector3() };
function avatarHidden() {
  const r = xray.ray, c = camera.position, gy = groundY(P.x, P.z), roots = scene.children.filter(o => o !== avatar.root && o.visible && !o.isLight && !o.isCamera);
  let hid = 0; const occ = new Set();
  for (const h of [1.45, .9, .25]) {
    xray.v.set(P.x, gy + h, P.z).sub(c); const L = xray.v.length(); if (L < .3) continue; r.set(c, xray.v.normalize()); r.camera = camera; r.far = L - .35; r.near = .05;
    const hits = r.intersectObjects(roots, true);
    /* 누르기용 보이지 않는 상자(userData.thing, material.visible false) · 투명한 것 · 글자판은 가림으로 치지 않는다(12-11: 이것 때문에 트인 곳에서도 캐릭터가 덮였다) */
    const block = hits.filter(x => { const ob = x.object; if (ob.userData && (ob.userData.thing || ob.userData.noXray)) return false; let o = ob; while (o) { if (o === avatar.root) return false; if (!o.visible) return false; o = o.parent; } const m = ob.material; if (!m || Array.isArray(m)) return false; return m.visible !== false && m.colorWrite !== false && !(m.transparent && m.opacity < .9) && ob.isMesh; });
    if (block.length) { hid++; block.forEach(x => occ.add(x.object)); }
  }
  xray.occ = hid >= 2 ? [...occ] : [];
  return hid >= 2;
}
/* 가린 물체는 카메라와 캐릭터 사이 부분만 잘라 보인다(서촌 건물 town40과 같은 방식, 12-11 대표: 차양 밑에서 흰 덩어리로 보였다).
   가림이 있을 때만 켜고, 캐릭터 발 높이 0.3m 위만 자르므로 바닥과 내 몸은 그대로다. 잘라 낸 물체의 재질에 한 번만 붙인다 */
const CUT2 = { p: { value: new THREE.Vector3(0, -999, 0) }, c: { value: new THREE.Vector3(0, -999, 0) }, on: { value: 0 }, fy: { value: 0 } };
function cutPatch(m) {
  if (!m || Array.isArray(m) || m.userData.hgCut2 || m.isShaderMaterial || m.isRawShaderMaterial) return; m.userData.hgCut2 = true;
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = function (sh, r) {
    if (prev) prev.call(this, sh, r);
    sh.uniforms.hgC2P = CUT2.p; sh.uniforms.hgC2C = CUT2.c; sh.uniforms.hgC2On = CUT2.on; sh.uniforms.hgC2Fy = CUT2.fy;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vC2W;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 cw2 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\ncw2 = instanceMatrix * cw2;\n#endif\nvC2W = (modelMatrix * cw2).xyz; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC2W; uniform vec3 hgC2P; uniform vec3 hgC2C; uniform float hgC2On; uniform float hgC2Fy;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (hgC2On > .5) { vec3 d2 = hgC2P - hgC2C; float t2 = clamp(dot(vC2W - hgC2C, d2) / max(dot(d2, d2), 1e-4), 0., 1.); if (t2 < .86 && vC2W.y > hgC2Fy && length(vC2W - (hgC2C + d2 * t2)) < mix(.5, 1.5, t2)) discard; }');
  };
  /* world.js 디테일 재질처럼 캐시 키를 고정해 둔 재질도 새로 컴파일되게 키를 잇는다 */
  const pk = m.customProgramCacheKey; m.customProgramCacheKey = function () { return pk.call(this) + '|hgC2'; };
  m.needsUpdate = true;
}
function drawScene() {
  if (indoor || P.mode === 'warp') { xray.hidden = false; CUT2.on.value = 0; renderer.render(scene, camera); return; }
  if (++xray.n % 6 === 0) { try { xray.hidden = avatarHidden(); } catch (e) { xray.hidden = false; xray.err = String(e); } if (xray.hidden) (xray.occ || []).forEach(o => cutPatch(o.material)); }
  const gy = groundY(P.x, P.z); CUT2.on.value = xray.hidden ? 1 : 0; CUT2.c.value.copy(camera.position); CUT2.p.value.set(P.x, gy + .9, P.z); CUT2.fy.value = gy + .3;
  renderer.render(scene, camera);
}
/* ================= 매 프레임 ================= */
const _pv = new THREE.Vector3();
function project(x, y, z) { _pv.set(x, y, z).project(camera); return { x: (_pv.x * .5 + .5) * window.innerWidth, y: (-_pv.y * .5 + .5) * window.innerHeight, ok: _pv.z < 1 && _pv.z > -1 }; }
function update(dt) {
  if (crowd) crowd.pre();   // 사람끼리 비켜 선 만큼을 먼저 뺀다(각자 움직이는 코드가 제자리를 정한 뒤 아래 post에서 다시 더한다)
  if (col && !indoor) col.refresh(P.x, P.z, dt);
  updatePlayer(dt);
  avatar.root.position.set(P.x, groundY(P.x, P.z), P.z); avatar.root.rotation.y = P.h; avatar.shadow.scale.setScalar(1 + P.sit * .25);
  W.poseAvatar(avatar, P);
  handSticks.visible = P.eat > 0 && P.eatKind === 'sticks'; if (handSticks.visible) { const arm = P.eatLeft ? avatar.armL : avatar.armR; if (handSticks.parent !== arm) arm.add(handSticks); updateStickFood(); } else if (stickState.len || stickState.lump) { stickState.len = 0; stickState.lump = false; }
  if (dishOn && dishOn.lift) dishOn.lift(P.eatCup === 'latte' && cupUp());
  updateHandBite();
  /* 사람들은 화면 가까이 있을 때만 움직인다. 멀리 있거나 닫힌 실내에서는 쉰다 */
  if (!indoor && P.x < -120 + MXd && P.x > -140 + MXd && P.z < 18.5 + MZ && P.z > -20 + MZ) {   // 공동 식탁의 동네 손님
    npc.time += dt; if (npc.wave > 0) npc.wave = Math.max(0, npc.wave - dt);
    if (npc.eat > 0) npc.eat = Math.max(0, npc.eat - dt / 1.4); else if ((npc.nextEat -= dt) < 0) { npc.eat = 1; npc.nextEat = 4 + Math.random() * 4; }
    W.poseAvatar(npcA, npc);
  }
  updateVendors(dt);
  if (indoor && staffs[indoor]) { updateStaff(staffs[indoor], dt); updateDish(dt); }
  for (let i = 0; i < hooks.update.length; i++) hooks.update[i](dt);
  if (crowd && !indoor) crowd.post(dt);
  /* 담는 반찬이 접시에서 판으로 */
  if (fly) {
    fly.t += dt / .28; avatar.anchor.getWorldPosition(_pv); const e = Math.min(1, fly.t);
    flyer.visible = true; flyer.position.set(lerp(fly.x0, _pv.x, e), lerp(fly.y0, _pv.y, e) + Math.sin(Math.PI * e) * .35, lerp(fly.z0, _pv.z, e));
    if (fly.t >= 1) { fly = null; flyer.visible = false; renderTray(); }
  }
  { const on = P.mode === 'free' && !!P.auto && P.path.length > 0 && !sheetOpen; if (!on && P.auto && !P.path.length) P.auto = false; if (stopEl.hidden === on) stopEl.hidden = !on; }   // 자동 이동 중에만 작은 멈추기
  updateCamera(dt); updateOccluder(dt);
  /* 가까운 물건만 살짝 강조하고 이름표를 띄운다 */
  const pulse = reduceMotion ? .6 : .45 + .3 * Math.sin(P.time * 3.2);
  chipBoxes.length = 0;
  for (let i = 0; i < things.length; i++) {
    const t = things[i], dist = Math.hypot(P.x - t.x, P.z - t.z);
    /* 바깥 물건은 가까이 갔을 때만, 실내 물건은 그 가게 안에 있을 때 눌린다. 실내 이름표는 바로 앞이거나 앉아서 쓰는 것만 띄운다 */
    const near = !sheetOpen && !mix.on && P.mode !== 'warp' && (t.room || null) === indoor && t.enabled() && (t.room ? true : dist < (t.reach || T.nearDist));   // 크루 리더처럼 멀리서도 찾아 눌러야 하는 것은 reach로 넓힌다
    const lab = near && (!t.room || dist < 2.6 || (P.mode === 'sit' && isLocal(t)));
    t.near = near; t.ring.visible = lab; if (lab) t.ring.material.opacity = pulse;
    let show = lab;
    if (lab) { const s = project(t.x, t.labelY + (t.gy || 0), t.z), pin = (P.mode === 'sit' && isLocal(t)) || !!t.pin; if (t.pin && !s.ok) { s.ok = true; s.x = 0; s.y = window.innerHeight * .55; }   // pin: 화면 밖이어도 꼭 보여야 하는 이름표(링크의 나가기)   // 앉아서 쓰는 물건(차림표·그릇·단무지)의 이름표는 화면 밖으로 나가도 가장자리에 붙여 둔다
      if (pin && s.ok && !t.below) { s.x = clamp(s.x, 31, window.innerWidth - 31); s.y = clamp(s.y, 62, window.innerHeight - 112); }
      show = s.ok && s.x > 30 && s.x < window.innerWidth - 30 && s.y > 30 && s.y < window.innerHeight - (t.below ? 88 : 110); if (show) { if (t.chip.hidden) { t.chip.hidden = false; t.chipW = t.chip.offsetWidth; t.chipH = t.chip.offsetHeight; } const hw = (t.chipW || 80) / 2 + 8, cx = clamp(s.x, hw, window.innerWidth - hw), cy = unclash(cx, s.y, t.chipW || 80, t.chipH || 34, !!t.below); t.chip.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px) ' + (t.below ? 'translate(-50%,10px)' : 'translate(-50%,-100%)'); } }
    if (!show && !t.chip.hidden) t.chip.hidden = true;
  }
  const now = performance.now();
  for (let i = says.length - 1; i >= 0; i--) {
    const s = says[i]; if (now > s.until) { s.e.remove(); says.splice(i, 1); continue; }
    const p = s.getPos(), q = project(p.x, p.y, p.z), hw = (s.w || (s.w = s.e.offsetWidth)) / 2 + 8; s.e.style.visibility = q.ok && q.x > -30 && q.x < window.innerWidth + 30 && q.y > -10 ? '' : 'hidden'; s.e.style.transform = 'translate(' + clamp(q.x, hw, window.innerWidth - hw).toFixed(1) + 'px,' + Math.max(topSafe() + (s.h || (s.h = s.e.offsetHeight)), q.y).toFixed(1) + 'px) translate(-50%,-100%)';
  }
  if (ripT > 0) { ripT -= dt / .5; rip.scale.setScalar(.25 + (1 - ripT) * .45); rip.material.opacity = Math.max(0, ripT) * .7; if (ripT <= 0) rip.visible = false; }
  if (coinShown !== S.coins) { const d = S.coins - coinShown, st = Math.max(1, Math.abs(d) * dt * 3.5) * Math.sign(d); coinShown = Math.abs(d) <= Math.abs(st) ? S.coins : coinShown + st; coinLabel(); }
}
let last = performance.now(), running = true, saveT = 0, slowT = 0, slowN = 0;
/* 안전장치: 바닥 판석·창 셰이더(onBeforeCompile)가 어떤 기기 GPU에서 연결에 실패하면 그 재질은 아예 안 그려져 땅·건물이 사라진다.
   첫 화면을 그린 뒤 프로그램 연결 상태를 보고, 실패한 것이 있으면 덧붙인 셰이더를 떼고 기본 재질로 다시 그린다 */
let shaderChecked = false;
function checkShaders() {
  shaderChecked = true;
  try {
    const gl = renderer.getContext(), bad = (renderer.info.programs || []).some(p => p.program && !gl.getProgramParameter(p.program, gl.LINK_STATUS));
    if (!bad) return;
    scene.traverse(o => { (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []).forEach(m => {
      if (m.onBeforeCompile && m.onBeforeCompile.toString().indexOf('sh.') >= 0) { m.onBeforeCompile = function () {}; m.customProgramCacheKey = () => 'hgPlain'; if (m.defines) delete m.defines.HG_WIN_ONLY; m.needsUpdate = true; }
    }); });
    console.warn('[hg] 셰이더 연결 실패: 기본 재질로 바꿈');
  } catch (e) {}
}
function frame(now) {
  if (!running) return;
  const raw = Math.max(0, (now - last) / 1000); last = now; const dt = Math.min(raw, .05);
  update(dt); if (!glLost) { drawScene(); if (!shaderChecked) checkShaders(); }
  stats.frames++; if (raw > .034) stats.slow++;
  slowT += raw; slowN++;
  if (slowN >= 90) { if (slowT / slowN > .03 && pixelRatio > 1) { pixelRatio = Math.max(1, pixelRatio - .25); resize(); } slowT = 0; slowN = 0; }   // 느린 기기에서는 해상도를 낮춘다
  if ((saveT += raw) > 2.5) { saveT = 0; if (S.order || S.meal || S.bags.length || (S.courses && Object.keys(S.courses).some(k => S.courses[k].on))) saveNow(); }
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { running = false; saveNow(); keys.u = keys.d = keys.l = keys.r = false; }
  else if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
});
addEventListener('pagehide', saveNow);
/* 휴대폰이 그래픽 메모리를 회수했다가 돌려줄 때: 이전 장면 상태를 지키고 다시 그린다 */
let glLost = false;
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); glLost = true; saveNow(); });
canvas.addEventListener('webglcontextrestored', () => {
  glLost = false; scene.traverse(o => { const m = o.material; if (m && m.map) m.map.needsUpdate = true; }); if (scene.background) scene.background.needsUpdate = true; last = performance.now();
});

/* town.js(포장·전시관·검색·밤 산책·겨울 광장)가 쓰는 창구 */
HG.game = {
  THREE, D, T, TX, W, S: () => S, P, scene, outG, mkG, camera, cam, renderer, hemi, sun, skyTex, world, rooms, IN, BAN, vendors, avatar, things, hooks, reduceMotion,
  el, btn, hint, hideHint, renderCtx, coinDelta, charge, grant, saveNow, writeSave, sfx, say, headPos, addThing, syncThing, startSit, standUp, warp, findPath, clampToWalk, inWalk, blockAt, handBite: () => ({ on: handBite.visible, left: handBite.parent === avatar.armL, mouth: mouthDist(handBite) }), stickFood: () => ({ on: handSticks.visible && stickFood.visible, len: stickState.len, lump: stickState.lump, mouth: mouthDist(stickFood), left: handSticks.parent === avatar.armL }), cupUp, mouthDist, inPalace, inMarket,
  groundY, emit, keys, shortMsg, stopAuto, pathLen, setDestination, activate, openSheet, closeSheet, sheetHead, showKorea, zoneName, project, clamp, lerp, sstep, angDiff, ease, tone, noise,
  indoor: () => indoor, sheetOpen: () => sheetOpen, sheetEl, firstVisit, MZ, MKZ, npcA,
  trayOnTable: () => trayOnTable, setInfo: v => { infoSpot = v; }, stats, isSnd: () => sndOn
};
if (HG.town) HG.town(HG.game);
/* 실측 서촌: 예전 축소판 자리에 따로 올린 그림(간판 · 무리 · 인물)을 걷어낸다. 묶음으로 구운 것은 world.js에서 이미 빠졌다 */
if (HG.cullOld) {
  const v = new THREE.Vector3(), bb = new THREE.Box3();
  const sweep = o => { [...o.children].forEach(c => {
    if (c.userData.keep) return;
    c.updateMatrixWorld(true); c.getWorldPosition(v);
    if (c.position.lengthSq() > 1e-6 || !c.children.length) {
      if (c.isMesh && c.position.lengthSq() < 1e-6 && c.geometry) { if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); bb.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld); if (HG.cullOld(bb.min.x, bb.min.z) && HG.cullOld(bb.max.x, bb.max.z) && HG.cullOld(bb.min.x, bb.max.z) && HG.cullOld(bb.max.x, bb.min.z)) c.visible = false; return; }
      if (c.isInstancedMesh) { const m = new THREE.Matrix4(), p = new THREE.Vector3(), z0 = new THREE.Matrix4().makeScale(0, 0, 0); let ch = false; for (let i = 0; i < c.count; i++) { c.getMatrixAt(i, m); p.setFromMatrixPosition(m).applyMatrix4(c.matrixWorld); if (HG.cullOld(p.x, p.z)) { c.setMatrixAt(i, z0); ch = true; } } if (ch) c.instanceMatrix.needsUpdate = true; return; }
      if (HG.cullOld(v.x, v.z)) c.visible = false; return;
    }
    sweep(c); }); };
  sweep(outG); sweep(scene);
}
if (HG.winterMusic) HG.winterMusic(HG.game, bSnd);

/* 시작: 창 없이 바로 광화문 앞 */
if (S.order) { holdTray(); renderTray(); }
syncPlace(true);
renderCtx();
setTimeout(() => { if (stats.dist < .1 && !sheetOpen) hint(TX.firstHint, 6000); }, 1100);
update(0); requestAnimationFrame(frame);

/* 검수용 창구: 공개판에서는 주소에 ?qa=1 을 붙인 검수 때만 열린다(일반 방문자에게는 없다) */
if (/[?&]qa=1(&|$)/.test(location.search)) window.__hg = {
  P, cam, things, scene, stats, camera, world, get S() { return S; }, get order() { return S.order; }, get infoSpot() { return infoSpot; }, get trayOnTable() { return trayOnTable; },
  get gjmOp() { return occl[0].op; }, occl, get pixelRatio() { return pixelRatio; },
  step(n, dt) { for (let i = 0; i < n; i++) update(dt || 1 / 60); drawScene(); },
  sim(n, dt) { for (let i = 0; i < n; i++) update(dt || 1 / 60); }, render() { drawScene(); }, get glLost() { return glLost; }, get hidden() { return xray.hidden; }, xray, get _gl() { return glLost; }, gl: () => renderer.getContext(),
  aerial(px, py, pz, lx, lz, fov) { const f = scene.fog; scene.fog = null; const o = camera.fov; camera.fov = fov || 50; camera.updateProjectionMatrix(); camera.position.set(px, py, pz); camera.lookAt(lx, 0, lz); renderer.render(scene, camera); scene.fog = f; camera.fov = o; camera.updateProjectionMatrix(); },
  col, crowd, bodyBlocked, pause() { running = false; }, resume() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } },
  tapGround: groundTap, tp(x, z, h) { P.x = x; P.z = z; P.h = h; P.path = []; P.pending = null; P.speed = 0; P.seat = null; P.mode = 'free'; P.sit = 0; P.lastSafe = { x: x, z: z }; camSnap = true; syncPlace(); update(0); renderer.render(scene, camera); },
  pick: (x, y) => { const h = pickAt(x, y); return h.thing ? h.thing.id : [h.x, h.z]; },
  get indoor() { return indoor; }, get meal() { return S.meal; }, get menuOpen() { return menuOpen; }, get vendorsOn() { return vendorsOn; }, get dishOn() { return dishOn; }, staffs, vendors, rooms, mix, IN, addMix, bowlScreen, enterShop, exitShop, activate: id => { const t = things.find(t => t.id === id); if (t) activate(t); return !!t; },
  town: HG.townApi || null, hooks, saveNow, avatar, stickFood: () => HG.game.stickFood(), handBite: () => HG.game.handBite(), get sheetOpen() { return sheetOpen; }, openSheet, closeSheet,
  screenOf: (x, y, z) => project(x, y, z), inWalk, findPath, clampToWalk, keys, pay, setInstantWarp: v => { warpInstant = v; }, drawCalls: () => renderer.info.render.calls, tris: () => renderer.info.render.triangles
};
})();
