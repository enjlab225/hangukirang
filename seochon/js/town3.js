/* 한국이랑 · 서촌이랑 동네 기능 3: 월간 도장판, 휘핑라떼 에코백, 전시 티켓, 서촌 마루(한옥)
   0냥 미션 보상(data.js의 grants.zeroMin, rewards)과 월간 도장 보상(monthly)은 따로 관리한다. */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn;

/* ================= 월간 도장판(한국 시간 한 달) ================= */
const MS = D.monthly.missions;
let monthOverride = null;                                   // 검수용: 다른 달로 넘겨 보기
const monthKey = () => monthOverride || X.kstNow().toISOString().slice(0, 7);
if (!S.months) S.months = {}; if (!S.wear) S.wear = {};
const month = () => S.months[monthKey()] || (S.months[monthKey()] = { stamps: {}, paid: false, gift: false });
const count = () => { const mo = month(); return MS.filter(m => mo.stamps[m.id]).length; };
const allReady = () => MS.every(m => m.ready);
function payout() {
  const mo = month(); if (!D.monthly.payoutOpen || !allReady() || mo.paid || count() < MS.length) return false;
  mo.paid = true; const ok = G.grant('monthly-' + monthKey(), D.monthly.reward);
  if (ok) { G.coinDelta('+' + D.monthly.reward); G.sfx.coin(); setTimeout(() => G.hint('이달 도장 다섯 칸 완주 · ' + D.monthly.reward + '냥을 받았어요', 5200), 1500); }
  G.saveNow(); return ok;
}
function stamp(id) {
  const ms = MS.find(m => m.id === id), mo = month(); if (!ms || !ms.ready || mo.stamps[id]) return false;
  mo.stamps[id] = Date.now(); G.tone(170, .07, 'square', .05); G.tone(110, .14, 'sine', .08, .05);
  G.hint('도장 · ' + ms.name + ' (' + count() + '/' + MS.length + ')', 4200); G.saveNow(); payout(); return true;
}
function board() {
  const mo = month(), b = el('div', 'stamps'); b.appendChild(el('h3', '', Number(monthKey().slice(5)) + '월 도장판 · ' + count() + '/' + MS.length));
  MS.forEach(m => { const done = !!mo.stamps[m.id], r = el('p', done ? 'done' : m.ready ? '' : 'soon'); r.appendChild(el('span', 'st', done ? '●' : '○')); r.appendChild(document.createTextNode(' ' + m.name + (done ? ' · 완료' : m.ready ? ' · ' + m.how : ' · 준비 중'))); b.appendChild(r); });
  b.appendChild(el('p', 'small', D.monthly.payoutOpen && allReady() ? (mo.paid ? '이달 완주 보상 ' + D.monthly.reward + '냥을 받았어요.' : '다섯 칸을 모두 채우면 ' + D.monthly.reward + '냥을 한 달에 한 번 받아요.') : '다섯 곳이 모두 열리면 완주 보상 ' + D.monthly.reward + '냥이 시작돼요. 지금은 도장만 기록해요.'));
  return b;
}
hooks.wallet = sheet => sheet.appendChild(board());
api.board = board; api.stamp = stamp; api.month = month; api.monthKey = monthKey; api.stampCount = count; api.payout = payout; api.setMonth = k => { monthOverride = k; };
payout();

/* ================= 걸치는 것: 에코백(이달 첫 휘핑라떼 사은품), 손에 든 잔 ================= */
const eco = new THREE.Group(); G.avatar.body.add(eco);
W.part(eco, W.uBox, 0xf1ead8, -.235, .4, .02, .06, .22, .24); W.part(eco, W.uBox, 0xc98a3a, -.27, .42, .02, .012, .09, .12);
const strap = W.part(eco, W.uBox, 0xf1ead8, -.06, .62, .02, .42, .028, .05); strap.rotation.z = -.95;
/* 손에 든 잔: 팔이 올라가도 잔은 바로 서 있고, 입에 닿으면 기울어진다. 들고 있을 때 작은 김이 오른다 */
const cup = new THREE.Group(); cup.position.set(0, -.32, .11); cup.rotation.order = 'ZYX'; cup.visible = false; G.avatar.armR.add(cup);
const teaCup = W.part(cup, W.uCyl, 0xf4f1ea, 0, 0, 0, .04, .075, .04);
const latteCup = new THREE.Group(); cup.add(latteCup);
{ const m = new THREE.Mesh(new THREE.CylinderGeometry(1, .72, 1, 12), W.lam(0xf4f1ea)); m.scale.set(.05, .085, .05); latteCup.add(m); }
const latteTop = W.part(latteCup, W.uCyl, 0xb98250, 0, .04, 0, .045, .008, .045), latteCream = W.part(latteCup, W.uSphLo, 0xfff6e6, 0, .058, 0, .042, .028, .042);
const cupSteamM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, depthWrite: false });
const cupSteam = [0, 1].map(() => { const m = new THREE.Mesh(W.uSphLo, cupSteamM); m.renderOrder = 4; cup.add(m); return m; });
const cupState = { tilt: 0, steam: false };
function syncCup() {
  const w = 1 - P.eat, on = P.eat > 0 && P.eatKind === 'cup' && w > .2 && w < .92; cup.visible = on; cupState.tilt = 0; cupState.steam = false; if (!on) return;
  const latte = P.eatCup === 'latte', arm = P.eatLeft ? G.avatar.armL : G.avatar.armR, a = arm.rotation, tl = W.cupTilt(w); if (cup.parent !== arm) arm.add(cup); latteCup.visible = latte; teaCup.visible = !latte; cupState.tilt = tl;
  if (latte) { const m = S.meal, f = m ? m.bites / 4 : 0; latteCream.visible = f > .4; latteTop.position.y = .012 + .028 * Math.min(1, f + .25); }
  cup.rotation.set(-a.x - tl * .95, 0, -a.z);   // 팔의 기울기를 되돌려 잔을 세우고, 마실 때만 입 쪽으로 기울인다
  const hot = tl < .15; cupState.steam = hot;
  cupSteam.forEach((p, i) => { p.visible = hot; if (!hot) return; const ph = G.reduceMotion ? .5 : (P.time * .7 + i * .5) % 1; p.position.set(Math.sin(P.time * 1.4 + i * 2) * .008, .07 + ph * .1, 0); p.scale.setScalar(.004 + .014 * Math.sin(Math.PI * ph)); });
}
const _cq = new THREE.Quaternion(), _cu = new THREE.Vector3(), rimP = new THREE.Object3D(); rimP.position.set(0, .043, -.03); cup.add(rimP);
api.handCup = () => { cup.getWorldQuaternion(_cq); const left = cup.parent === G.avatar.armL; _cu.set(0, 1, 0).applyQuaternion(_cq); return { on: cup.visible, tilt: cupState.tilt, steam: cupState.steam, latte: latteCup.visible && cup.visible, upY: _cu.y, mouth: G.mouthDist(cup), rim: G.mouthDist(rimP), left }; };
const showWear = () => { eco.visible = !!S.wear.ecobag; }; showWear();
api.wear = () => S.wear;

/* ================= 미션 연결 ================= */
hooks.on.push((name, a, b) => {
  if (name === 'lunchBite' && a && a.kind === 'table') stamp('lunch');
  else if (name === 'ordered' && b.id === 'latte') {
    const mo = month();
    if (!mo.gift) { mo.gift = true; S.wear.ecobag = true; showWear(); G.saveNow(); setTimeout(() => { G.sfx.pop(); G.hint('이달 첫 휘핑라떼라 ' + D.partners.caramel.gift.name + '을 받았어요. 어깨에 메고 다녀요', 4600); }, 1700); }
  } else if (name === 'bite' && b.id === 'latte') stamp('latte');
  else if (name === 'spot' && a) { const mo = month(); if (!mo.spots) mo.spots = []; if (mo.spots.indexOf(a.id) < 0) { mo.spots.push(a.id); G.saveNow(); } if (mo.spots.length >= D.walkSpots.length) stamp('palacewalk'); }   // 실측 지도의 대신 칸(realMapSwap)
  else if (name === 'art') { const mo = month(); if (mo.ticket && !mo.viewed) { mo.viewed = true; G.saveNow(); } }
});
/* 전시관: 입구 매표대에서 티켓 → 작품 관람 → 출구로 나오면 도장 */
const GI = G.IN.gallery; let lastPlace = null;
if (GI) {
  const ox = GI.origin.x, oz = GI.origin.z;
  G.addThing({ id: 'ticket', room: 'gallery', label: '매표대', aria: '매표대에서 전시 티켓 받기(무료)', x: ox + 1.9, z: oz - .5, ringY: .03, ringR: .5, hitY: .6, hit: [.9, 1.2, .7], labelY: 1.4, ax: ox + 1.9, az: oz - 1.2, ah: 0, enabled: () => true, act: () => {
    const mo = month();
    if (mo.stamps.gallery) G.hint('이달 전시 도장은 이미 찍었어요. 천천히 둘러보세요', 4200);
    else if (mo.ticket) G.hint(mo.viewed ? '작품을 봤어요. 출구로 나가면 도장이 찍혀요' : '티켓은 받았어요. 작품을 눌러 관람해요', 4200);
    else { mo.ticket = true; mo.viewed = false; G.sfx.pop(); P.pick = 1; G.hint('티켓을 받았어요. 작품을 보고 출구로 나가면 도장이 찍혀요', 5200); G.saveNow(); }
  } });
}
hooks.place.push(id => {
  if (lastPlace === 'gallery' && id !== 'gallery') { const mo = month(); if (mo.ticket && mo.viewed) stamp('gallery'); }
  lastPlace = id; if (api.maruNight) api.maruNight();
});

/* ================= 서촌 마루: 차 한 잔, 비 오는 날 처마 물소리, 밤의 마당 등 ================= */
const MI = G.IN.maru, room = G.rooms.maru;
if (MI && room) {
  const ox = MI.origin.x, oz = MI.origin.z, sb = MI.soban;
  if (typeof S.teaSips !== 'number') S.teaSips = 0;
  const tea = W.part(room.g, W.uCyl, 0xb98a4a, ox + sb.x + .09, .596, oz + sb.z - .06, .042, .006, .042);
  const steamM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .22, depthWrite: false });
  const puffs = [0, 1].map(() => { const m = new THREE.Mesh(W.uSphLo, steamM); m.renderOrder = 4; room.g.add(m); return m; });
  G.addThing({ id: 'tea', room: 'maru', label: '따뜻한 차', aria: '소반 위 따뜻한 차 한 모금', x: ox + sb.x + .09, z: oz + sb.z - .06, ringY: .54, ringR: .12, hitY: .62, hit: [.3, .26, .3], labelY: 1.0, local: true, enabled: () => P.mode === 'sit' && !!P.seat && P.seat.kind === 'maru', act: () => {
    if (P.eat > 0) return; P.eat = 1; P.eatHit = false; P.eatKind = 'cup'; P.eatLeft = false; P.eatCup = 'tea'; G.sfx.cup(); G.hideHint();
    P.eatFn = () => { S.teaSips++; G.hint('따뜻한 차 한 모금. 마당이 조용해요', 3200); G.saveNow(); };
  } });
  /* 마당 등 아래 번지는 빛(밤에만) */
  const lp = MI.lamp, pool = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(ox + lp.x, .02, oz + lp.z); pool.renderOrder = 2; room.g.add(pool);
  api.maruNight = () => { pool.visible = X.isNight(); };
  /* 비: 하루 단위로 정해지는 게임 속 날씨(연출). 처마 끝에서 물방울이 떨어진다 */
  let rainForce = null;
  const rainToday = () => { if (rainForce !== null) return rainForce; const d = X.kstNow().toISOString().slice(0, 10); let h = 0; for (let i = 0; i < d.length; i++) h = (h * 31 + d.charCodeAt(i)) % 997; return h % 4 === 0; };
  const drops = []; for (let i = 0; i < 9; i++) { const m = W.part(room.g, W.uBox, 0xcfe6ee, ox - 3.8 + i * .95, 2.6, oz - 3.42, .02, .16, .02); m.userData.t = i * .37; drops.push(m); }
  let tick = .3;
  hooks.update.push(dt => {
    const here = G.indoor() === 'maru'; syncCup(); if (!here) return;
    puffs.forEach((p, i) => { const ph = (P.time * .4 + i * .5) % 1; p.position.set(ox + sb.x + .09 + Math.sin(P.time * 1.2 + i) * .012, .62 + ph * .22, oz + sb.z - .06); p.scale.setScalar(.008 + .026 * Math.sin(Math.PI * ph)); });
    const rain = rainToday();
    drops.forEach(m => { m.visible = rain; if (!rain) return; m.userData.t = (m.userData.t + dt * 1.25) % 1; m.position.y = 2.62 - m.userData.t * m.userData.t * 2.6; });
    if (rain && G.isSnd() && (tick -= dt) < 0) { tick = .22 + Math.random() * .5; G.tone(820 + Math.random() * 600, .05, 'sine', .028, 0, 500); }
  });
  api.rain = rainToday; api.setRain = v => { rainForce = v; }; api.maruNight();
} else hooks.update.push(() => { syncCup(); });
});
})();
