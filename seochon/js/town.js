/* 한국이랑 · 서촌이랑 동네 기능
   1) 닭강정 포장: 한 번 누르면 한 번 계산 → 상인이 담아 건넴 → 들고 다니다 식탁·벤치에서 열어 한 점씩
   2) 통의동 전시관: 작품을 누르면 제목과 설명, 벤치에 앉아 관람
   3) 길잡이: 장소 검색(실제 장소 정보와 게임 속 장소를 나눠 보여 줌), 길 따라가기, 입구로 바로 가기
   4) 경복궁 야간 산책(게임 속 연출)과 수문장
   5) 겨울 광장: 사람들, 스케이트장, 트리, 전광판
   game.js가 만든 이동·계산·착석·한입 기능을 그대로 빌려 쓴다. */
(function () {
'use strict';
window.HG = window.HG || {};
HG.town = function (G) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, TX = G.TX, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn;
const clamp = G.clamp, lerp = G.lerp, MZ = G.MZ;
const api = HG.townApi = {};
let dateShift = 0;   // 검수용: 다른 날짜로 넘겨 시즌·트리 기간을 확인한다
const kstNow = () => new Date(Date.now() + 9 * 3600e3 + dateShift);
api.setTestDate = d => { dateShift = d ? Date.parse(d + 'T12:00:00Z') - (Date.now() + 9 * 3600e3) : 0; if (api.setPlazaMode) api.setPlazaMode(null); if (api.treeLights) api.treeLights(); };

/* ================= 1. 포장 ================= */
const TAKE = D.marketShops.filter(m => m.open && m.takeout);
let buyOpen = null, job = null, pendingBag = null;
const bagLook = m => ({ paper: 0xe2c79a, label: parseInt((m.color || '#9c4a1f').slice(1), 16) });
function makeBag(m, hand) {
  const g = new THREE.Group(), c = bagLook(m);
  W.part(g, W.uBox, c.paper, 0, .085, 0, .15, .17, .1); W.part(g, W.uBox, 0xd9482f, 0, .09, .052, .1, .06, .004);
  const top = W.part(g, W.uBox, 0xcfb283, 0, .185, 0, .15, .03, .1);
  const pcs = [];
  if (!hand) for (let i = 0; i < m.pieces; i++) pcs.push(W.part(g, W.uSphLo, i % 2 ? 0x9c4a1f : 0xb5612a, -.04 + (i % 3) * .04, .19 + (i > 2 ? .028 : 0), -.02 + (i % 2) * .04, .034, .028, .034));
  else { W.part(g, W.uBox, 0xcfb283, -.04, .23, 0, .012, .07, .012); W.part(g, W.uBox, 0xcfb283, .04, .23, 0, .012, .07, .012); }
  return { g, top, pcs };
}
const shopOf = id => D.marketShops.find(m => m.id === id) || (D.cartFoods || []).find(m => m.id === id) || (D.bakeryBreads || []).find(m => m.id === id);   /* 포장마차 먹거리(군고구마·군밤)도 같은 봉투 규칙을 쓴다 */
/* 손에 든 봉투(왼손) */
const handBags = [0, 1, 2].map(i => { const b = makeBag(TAKE[0] || { pieces: 0 }, true); b.g.position.set((i - 1) * .07 * (i ? 1 : 0) + (i === 2 ? .07 : 0), -.5, .03 + (i === 1 ? .09 : 0)); b.g.scale.setScalar(.82); b.g.visible = false; G.avatar.armL.add(b.g); return b; });
/* 식탁·벤치에 내려놓은 봉투 */
const tableBags = [0, 1, 2].map(i => {
  const b = makeBag(TAKE[0] || { pieces: 5 }); b.g.visible = false; G.scene.add(b.g); b.bag = null;
  b.thing = G.addThing({ id: 'bag:' + i, label: '포장 봉투', aria: '포장 봉투 열기', x: 0, z: 0, ringY: .64, ringR: .17, hitY: .75, hit: [.3, .34, .3], labelY: 1.0, local: true, enabled: () => !!b.bag && P.mode === 'sit', act: () => useBag(b) });
  return b;
});
let placedOn = null;
/* 봉투는 왼손. 왼손에 컵라면(town4)을 들었으면 봉투는 오른손으로 옮긴다. 먹는 손은 늘 봉투를 들지 않은 손(game.js eatSide · leftHold) */
let bagArm = G.avatar.armL;
function bagHand() {
  const want = (api.leftCup && api.leftCup()) || (P.eat > 0 && P.eatLeft) ? G.avatar.armR : G.avatar.armL;
  if (want !== bagArm) { bagArm = want; handBags.forEach(h => want.add(h.g)); }
}
G.hooks.leftHold.push(() => bagArm === G.avatar.armL && !placedOn && S.bags.some(b => b.id !== pendingBag));   // 손에 봉투를 든 상태(syncBags와 같은 기준)
function syncBags() {
  const carried = S.bags.filter(b => b.id !== pendingBag), n = placedOn ? 0 : carried.length;
  handBags.forEach((h, i) => { h.g.visible = i < n; });
  tableBags.forEach((t, i) => {
    const bag = placedOn ? carried[i] : null; t.bag = bag || null; t.g.visible = !!bag; if (!bag) return;
    const m = shopOf(bag.shop), lk = m.look, un = m.unit || '점'; t.top.visible = !bag.open; t.pcs.forEach((p, k) => { p.visible = bag.open && k < bag.left; p.material = W.lam(lk ? lk.col[k % lk.col.length] : (k % 2 ? 0x9c4a1f : 0xb5612a)); if (lk) p.scale.set(lk.s[0], lk.s[1], lk.s[2]); else p.scale.set(.034, .028, .034); });
    t.thing.chip.textContent = bag.open ? (bag.left > 0 ? m.item + ' ' + bag.left + un : '빈 봉투') : m.item + ' 봉투';
    t.thing.chip.setAttribute('aria-label', bag.open ? m.item + ' 한 ' + un + ' 먹기, ' + bag.left + un + ' 남음' : m.item + ' 봉투 열기'); t.thing.chipW = 0;
  });
}
function placeBags(seat) {
  const table = seat.kind === 'table', maru = seat.kind === 'maru', tray = table && !!S.order, y = table ? .622 : maru ? .365 : .385, sx = seat.x < G.IN[seat.indoor || 'maru'].origin.x ? -1 : 1;
  const off = table ? (tray ? [[-.6, .44], [-.6, -.44], [-.95, 0]] : [[-.62, 0], [-.62, .32], [-.62, -.32]]) : maru ? [[sx * .5, -.05], [-sx * .45, -.55], [sx * .5, -.5]] : [[0, .46], [0, -.46], [0, .82]];
  placedOn = seat;
  tableBags.forEach((t, i) => {
    const o0 = off[i], o = seat.ns ? [o0[1], o0[0]] : o0; t.g.position.set(seat.x + o[0], y, seat.z + o[1]); t.g.rotation.y = table ? Math.PI / 2 : seat.h;   /* 남북으로 놓인 긴 의자는 봉투를 옆(동서)으로 놓는다 */
    const th = t.thing; th.x = seat.x + o[0]; th.z = seat.z + o[1]; th.ringY = y + .012; th.hitY = y + .14; th.labelY = table ? y - .04 : (i === 1 ? y - .02 : y + (i ? .78 : .44)); th.below = table || i === 1;   /* 식탁에서는 정면 시점이라 이름표를 봉투 아래에 둔다(얼굴을 가리지 않게) */ G.syncThing(th);
  });
  syncBags();
}
function useBag(t) {
  const bag = t.bag; if (!bag || P.eat > 0) return;
  if (!bag.open) { if (opening) { if (opening.t === t) opening.then = true; return; } opening = { t, bag, k: 0 };   /* 여는 중에 한 번 더 누르면, 다 열린 뒤 바로 한 점 집는다 */
    P.pick = 1; G.noise(.12, 1800, 1.2, .06); return; }   /* 손을 뻗어 봉투 입구를 연다(아래 update에서 접힌 윗부분이 젖혀진다) */
  if (bag.left <= 0) { G.hint('다 먹었어요. 일어나면 빈 봉투는 치워져요'); return; }
  P.eat = 1; P.eatHit = false; P.eatKind = 'hand'; G.hideHint(); eating = { t, bag }; { const lk = shopOf(bag.shop).look; bite.material = W.lam(lk ? lk.col[0] : 0xb5612a); bite.scale.set(lk ? lk.s[0] : .04, lk ? lk.s[1] : .034, lk ? Math.min(lk.s[2], .055) : .04); }
  P.eatFn = () => { bag.left--; G.sfx.crunch(); syncBags(); G.emit('bagBite', bag); if (bag.left <= 0) G.hint(S.bags.some(b => b.left > 0) ? '한 봉 다 먹었어요' : '잘 먹었습니다. 바닥을 누르면 일어나요', 4200); G.saveNow(); };
}
/* 봉투 열기와 한 점 집기: 손과 음식이 따로 놀지 않게, 집은 한 점은 오른손에 붙어 입까지 간다 */
let opening = null, eating = null;
const bite = W.part(G.avatar.armR, W.uSphLo, 0xb5612a, 0, -.292, .03, .04, .034, .04); bite.visible = false;
hooks.update.push(dt => {
  bagHand();
  if (opening) { const o = opening; o.k += dt / .55; const k = Math.min(1, Math.max(0, (o.k - .35) / .65)); o.t.top.visible = true; o.t.top.rotation.x = -1.9 * k; o.t.top.position.z = -.05 * k; o.t.top.position.y = .185 + .03 * k;
    if (o.k >= 1) { o.t.top.rotation.x = 0; o.t.top.position.set(0, .185, 0); o.bag.open = true; opening = null; syncBags(); G.hint(TX.bagOpen, 3600); G.saveNow(); if (o.then) useBag(o.t); } }
  if (eating) { const w = 1 - P.eat, e = eating, pc = e.t.pcs[e.bag.left - 1];
    if (P.eat <= 0 || P.eatKind !== 'hand') { bite.visible = false; eating = null; syncBags(); }
    else { const held = w > .26 && !P.eatHit; bite.visible = held; if (pc && !P.eatHit) pc.visible = e.bag.open && !held; } }
});
hooks.sat.push(seat => {
  if (seat.kind === 'maru' && seat.indoor === 'joyongsa') { if (S.bags.length) placeBags(seat); G.hint('경상 위의 책을 누르면 오늘의 한 문장을 따라 써요', 5200); return true; }
  if (seat.kind === 'maru' && !S.bags.length) { G.hint('소반의 차를 누르면 한 모금 마셔요. 시장에서 포장을 사 오면 여기서 펼쳐 먹을 수 있어요', 5200); return true; }
  if ((seat.kind !== 'table' && seat.kind !== 'bench' && seat.kind !== 'maru') || seat.custom || !S.bags.length) return false;
  placeBags(seat); if (S.order && seat.kind === 'table') return false;
  if (seat.kind === 'maru') { G.hint('사 온 봉투를 마루에 펼쳤어요. 봉투를 누르면 열려요. 차도 한 모금 드세요', 5200); return true; }
  G.hint(S.bags.length > 1 ? '봉투 ' + S.bags.length + '개를 한 상에 펼쳤어요. 봉투를 누르면 열려요' : TX.bagSit, 4600); return true;
});
hooks.stand.push(() => {
  if (!placedOn) return; placedOn = null;
  const before = S.bags.length; for (let i = S.bags.length - 1; i >= 0; i--) if (S.bags[i].left <= 0) S.bags.splice(i, 1);
  syncBags(); if (before !== S.bags.length) G.saveNow();
});
/* 가게 앞 진열대: 눌렀을 때만 값과 버튼이 뜬다 */
TAKE.forEach(m => {
  const N = m.side === 'N', x = m.x - .25, z = (N ? .62 : 6.38) + MZ;
  m.thing = G.addThing({ id: 'takeout:' + m.id, label: m.item + ' 진열대', aria: m.signName + ' ' + m.item + ' 포장 값 보기', x: x, z: z, ringY: .645, ringR: .62, hitY: .95, hit: [1.6, .9, 1.2], labelY: 1.12, ax: x, az: (N ? 1.6 : 5.4) + MZ, ah: N ? Math.PI : 0, enabled: () => true, act: () => { buyOpen = m; G.hideHint(); G.renderCtx(); } });
});
function buy(m) {
  if (job) return;
  if (S.bags.length >= D.maxBags) { G.hint(TX.bagFull); return; }
  const id = 'bag-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), r = G.charge(id, m.price);
  if (r === 'short') { G.hint(G.shortMsg(m.price, m.item), 5200); return; }
  if (r !== 'ok') return;
  G.coinDelta('-' + m.price); G.sfx.coin();
  S.bags.push({ id: id, shop: m.id, left: m.pieces, open: false }); pendingBag = id; job = { t: 0, m: m, clicks: 0, given: false };
  G.saveNow(); syncBags(); G.renderCtx();
}
/* 진열대 앞에서는 가게 쪽으로 시선을 돌려 상인이 담아 건네는 모습이 화면에 들어오게 한다 */
hooks.lean = () => buyOpen ? (buyOpen.side === 'S' ? .5 : -.5) : 0;
hooks.ctx.push(ctx => {
  if (!buyOpen) return false; const m = buyOpen;
  const w = el('span', 'what wide'); w.appendChild(el('b', '', m.signName + ' · ')); w.appendChild(document.createTextNode(job ? m.item + '을 봉투에 담는 중이에요' : m.item + ' 한 봉 ' + m.price + '냥 · 들고 가서 먹어요'));
  ctx.appendChild(w);
  if (!job) ctx.appendChild(btn('go', '포장 ' + m.price + '냥', () => buy(m)));
  ctx.appendChild(btn('sub', '닫기', () => { buyOpen = null; G.renderCtx(); }));
  return true;
});
/* 상인: 평소에는 집게로 뒤적이다가, 주문이 오면 봉투에 담아 건넨다 */
const serveOut = { reachL: 0, reachR: 0, bow: 0, look: 0, headY: 0 };
let vendBag = null;
hooks.serve = (n, dt) => {
  const o = serveOut; o.reachL = o.reachR = o.bow = o.look = o.headY = 0;
  if (!vendBag) { vendBag = makeBag(TAKE[0], true); vendBag.g.position.set(0, -.42, .04); vendBag.g.scale.setScalar(.85); vendBag.g.visible = false; n.A.armR.add(vendBag.g); const tg = W.part(n.A.armL, W.uBox, 0xdfe2e5, 0, -.3, .05, .02, .02, .2); tg.rotation.x = .3; }
  if (job) {
    const t = (job.t += dt);
    if (t < 1.5) { const k = Math.abs(Math.sin(t * Math.PI * 2)); o.reachL = .35 + .65 * k; o.reachR = .55; o.look = .3; o.bow = .16; vendBag.g.visible = true; const c = Math.floor(t * 2); if (c > job.clicks) { job.clicks = c; G.sfx.tong(); } }
    else if (t < 2.5) { const k = clamp((t - 1.5) / .4, 0, 1); o.reachR = .55 + .45 * k; o.bow = .16 * (1 - k) + .1 * k; o.headY = clamp(G.angDiff(Math.atan2(P.x - n.x, P.z - n.z), n.h0), -1, 1) * k;
      if (t > 2.0) o.bow += .2 * Math.sin(Math.PI * clamp((t - 2.0) / .45, 0, 1));   /* 건네고 고개를 들어 짧게 인사 */
      if (!job.given && t > 2.0) { job.given = true; vendBag.g.visible = false; pendingBag = null; P.pick = 1; G.sfx.tray(); syncBags(); G.say(() => G.headPos(n.A), '맛있게 드세요', 2000); G.hint(TX.bagGot, 4600); } }
    else { job = null; G.renderCtx(); }
  } else {
    const c = n.clock < 0 ? 99 : n.clock % n.v.cycle;
    if (c < 2.4) { const k = Math.sin(Math.PI * c / 2.4); o.reachL = .8 * k; o.look = .28 * k; o.bow = .12 * k; } else o.headY = Math.sin(n.clock * .7) * .5;
  }
  return o;
};
api.addBag = (shop, id) => { const m = shopOf(shop); if (!m || S.bags.length >= D.maxBags) return false; S.bags.push({ id: id, shop: shop, left: m.pieces, open: false }); G.saveNow(); syncBags(); return true; }; api.shopOf = shopOf;
api.bite = () => bite.visible; api.bagOpening = () => !!opening;
api.bags = () => S.bags; api.buy = id => buy(shopOf(id)); api.job = () => job; api.tableBags = tableBags;

/* ================= 2. 통의동 전시관 ================= */
const GI = G.IN.gallery;
if (GI) {
  if (!Array.isArray(S.seenArt)) S.seenArt = [];
  const ox = GI.origin.x, oz = GI.origin.z, d = GI.size.d;
  D.artworks.forEach((a, i) => G.addThing({
    id: 'art:' + a.id, room: 'gallery', label: a.title, aria: '작품 ' + a.title + ' 설명 보기', x: ox + a.x, z: oz - d + .1, ringY: .03, ringR: .001, hitY: 1.75, hit: [1.1, 1.4, .5], labelY: i % 2 ? 1.08 : 2.5, below: i % 2 === 1,
    ax: ox + a.x, az: oz - 3.6, ah: Math.PI, local: () => P.mode === 'sit', enabled: () => true,
    act: () => { hooks.on.forEach(f => f('art', a)); if (S.seenArt.indexOf(a.id) < 0) { S.seenArt.push(a.id); G.writeSave(); } G.setInfo({ name: a.title, text: a.text, suffix: ' (' + D.partners.gallery.show + ' ' + S.seenArt.length + '/' + D.artworks.length + ')' }); G.hideHint(); G.renderCtx(); }
  }));
  hooks.sat.push(seat => { if (seat.kind !== 'view') return false; G.hint(TX.gallerySeat, 4600); return true; });
  hooks.stand.push(s => { if (s.kind === 'view') G.setInfo(null); });
  const cp = new THREE.Vector3(), cl = new THREE.Vector3();
  hooks.cam = (I, portrait) => {
    const X = I.origin.x, Z = I.origin.z;
    if (I.kind === 'hanok') {   // 마당 전체 → 마루에 앉으면 소반과 봉투가 보이게 가까이
      if ((P.mode === 'sit' || P.mode === 'sitIn') && P.seat && P.seat.kind === 'maru') { const sh = (P.seat.x < X ? -1 : 1) * .12; cp.set(X + (P.seat.x - X) * .5 + sh, portrait ? 2.5 : 1.9, Z + (portrait ? -.9 : -1.9)); cl.set(X + (P.seat.x - X) * .4 + sh, .62, Z - 5.0); }
      else if (portrait) { const fx = X + (P.x - X) * .5; cp.set(fx, 5.6, Z + 4.6); cl.set(fx, .9, Z - 4.2); } else { cp.set(X, 4.4, Z + 3.6); cl.set(X, 1.0, Z - 4.4); }
      return { p: cp, l: cl };
    }
    if ((P.mode === 'sit' || P.mode === 'sitIn') && P.seat && P.seat.kind === 'view') { cp.set(X + (P.seat.x - X) * .4, portrait ? 2.6 : 2.0, Z + (portrait ? 4.6 : .6)); cl.set(X, 1.5, Z - I.size.d); }
    else if (portrait) { const fx = X + (P.x - X) * .62; cp.set(fx, 5.2, Z + 5.4); cl.set(fx, 1.1, Z - 2.9); }
    else { cp.set(X, 4.6, Z + 5.4); cl.set(X, 1.1, Z - 3); }
    return { p: cp, l: cl };
  };
}

/* ================= 3. 길잡이: 검색 · 길 따라가기 · 바로 가기 ================= */
const PALC = (k, d) => (W.PAL && W.PAL[k] !== undefined) ? W.PAL[k] : d;
const placeName = p => p.partner ? D.partners[p.partner].signName : p.name;
const norm = s => String(s || '').toLowerCase().replace(/\s+/g, '');
function search(q) {
  q = norm(q); if (!q) return [];
  const hit = D.places.filter(p => { if (p.hidden) return false; const n = norm(placeName(p)); return n.indexOf(q) >= 0 || (q.length > 1 && q.indexOf(n) >= 0) || p.keys.some(k => { k = norm(k); return k.indexOf(q) >= 0 || (q.length > 1 && q.indexOf(k) >= 0); }) || (p.real && norm(p.real.name).indexOf(q) >= 0); });
  const rank = p => { const n = norm(placeName(p)); return n === q ? 0 : n.indexOf(q) === 0 ? 1 : n.indexOf(q) >= 0 ? 2 : 3; };   // 이름이 딱 맞는 곳을 맨 위로
  return hit.map((p, i) => [rank(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(r => r[2]);
}
/* 길 표시: 바닥에 점을 이어 놓고, 지나간 점은 지운다 */
const RN = 90, routeMesh = new THREE.InstancedMesh(new THREE.CircleGeometry(.2, 10), new THREE.MeshBasicMaterial({ color: 0xf08a24, transparent: true, opacity: .9, depthWrite: false }), RN);
routeMesh.frustumCulled = false; routeMesh.renderOrder = 2; routeMesh.count = 0; G.outG.add(routeMesh);
let route = null; const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
function drawRoute() {
  let n = 0; if (route) for (let i = route.from; i < route.pts.length && n < RN; i++) { const p = route.pts[i]; if (G.inPalace(p.x, p.z)) continue; _m4.compose(_v.set(p.x, .05, p.z), _q, _s); routeMesh.setMatrixAt(n++, _m4); }
  routeMesh.count = n; routeMesh.instanceMatrix.needsUpdate = true;
}
/* 길 따라가기: 한 번 누르면 실제 보행로를 따라 목적지 입구까지 걸어간다(문은 열지 않는다). 바닥을 누르거나 멈추기를 누르면 풀린다 */
function follow(p) {
  if (G.indoor()) { G.hint('먼저 문으로 나간 뒤 다시 눌러요', 4000); return false; }
  let at = p.at, note = ''; const inP = G.inPalace(P.x, P.z), DIN = D.doors.find(d => d.id === 'palace-in'), DOUT = D.doors.find(d => d.id === 'palace-out');
  const FCa = api.forecourt && api.forecourt.on && api.forecourt.inFC(P.x, P.z) ? D.realMap.links.forecourt : null;   // 흥례문 앞마당(town28): 궁 안 장소는 흥례문, 바깥 장소는 광화문 쪽 문까지
  const KBi = api.kyobo && api.kyobo.on && api.kyobo.inKB() ? D.realMap.links.kyobo.in : null;   // 교보문고 안(town30): 계단까지
  if (KBi) { at = { x: KBi.x, z: KBi.z + 16.4 }; note = '서점 안이에요. 남쪽 계단까지 걸어가요. 나간 뒤 다시 눌러요'; }
  else if (FCa) { at = p.inside === 'palace' ? { x: FCa.x, z: FCa.z - 9.6 } : { x: FCa.x, z: FCa.z + 9.2 }; note = p.inside === 'palace' ? '흥례문 앞까지 걸어가요. 관람권이 있으면 흥례문을 눌러 들어가요' : '광화문 안쪽이에요. 광화문을 눌러 나간 뒤 다시 눌러요'; }
  else if (p.inside === 'palace' && !inP) { at = { x: DIN.ax, z: DIN.az }; note = '관람 입구까지 걸어가요. 입구에서 관람을 고른 뒤 안쪽 이정표를 눌러요'; }
  else if (p.inside !== 'palace' && inP) { const ex = D.nightWalk.exit, a = { x: ex.x, z: ex.z + .85 }, b = { x: DOUT.ax, z: DOUT.az }; at = Math.hypot(P.x - a.x, P.z - a.z) < Math.hypot(P.x - b.x, P.z - b.z) ? a : b; note = '궁 안이에요. 나가는 곳까지 걸어가요. 나간 뒤 다시 눌러요'; }
  if (!G.findPath(P.x, P.z, at.x, at.z).length) { G.hint('여기서는 걸어갈 길이 이어져 있지 않아요. 입구로 바로 가기를 눌러요', 4600); return false; }
  G.hooks.manual.forEach(f => f('route'));   // 다른 자동 이동(크루 동행)은 푼다
  const path = G.setDestination(at.x, at.z); P.auto = true;
  const pts = []; let px = P.x, pz = P.z, carry = 1.2;
  path.forEach(w => { const len = Math.hypot(w.x - px, w.z - pz); let s = carry; while (s < len) { pts.push({ x: lerp(px, w.x, s / len), z: lerp(pz, w.z, s / len) }); s += 1.7; } carry = s - len; px = w.x; pz = w.z; });
  pts.push({ x: at.x, z: at.z });
  route = { place: p, pts: pts, from: 0, note: !!note }; drawRoute(); G.hint(note || placeName(p) + '까지 걸어가요. 다른 바닥을 누르면 목적지가 바뀌어요', 4600); return true;
}
function endRoute(msg) { route = null; drawRoute(); if (msg) G.hint(msg, 3600); }
G.hooks.manual.push(why => { if (route && why !== 'route') endRoute(); });   // 직접 다른 바닥을 누르거나 멈추면 길 표시도 지운다
function jump(p) { endRoute(); G.warp({ x: p.at.x, z: p.at.z, h: p.at.h }); }
const placeById = id => D.places.find(p => p.id === (D.placeAlias[id] || id));   // 예전 이름으로 저장된 기록도 같은 장소로
api.search = search; api.follow = id => follow(placeById(id)); api.jump = id => jump(placeById(id)); api.place = placeById; api.route = () => route;

/* 오늘 한마디: 지금 실제 상태에 맞춰 한 줄 */
function todayLine() {
  if (isNight()) return '오늘 밤은 궁 마당에 낮은 등을 켜 두었어요. 게임 속 연출이에요.';
  if (treeOn()) return '광장 트리에 불이 들어왔어요. 12월 25일까지 켜 둬요.';
  if (S.bags.length) return '닭강정은 공동 식탁이나 광장 벤치에 앉아서 열어요.';
  return '통인시장 닭강정은 한 봉 ' + D.prices.chicken + '냥, 도시락은 반찬 셋에 ' + D.prices.lunch + '냥이에요.';
}
let guideMode = false, lastQ = '', mapDetail = false;   // 첫 화면은 산책 방향을 잡아 주는 큰 장소만, 가게는 '가게까지 보기'에서
function townMap() {
  /* 첫 화면: 광화문~서촌 큰 길과 방향을 잡아 주는 큰 장소만. 확대 지도: 서촌 골목 쪽을 키워 가게까지 */
  /* 율곡로 동쪽(광화문 동쪽)에 있으면 첫 화면 지도를 동쪽으로 옮겨 안국동사거리·송현공원·조계사까지 보여 준다(실측 지도 미리보기) */
  const EA = D.realMap && D.realMap.on && D.realMap.east, mx = P.seat ? P.seat.ax : P.x, mz = P.seat ? P.seat.az : P.z;
  /* 대전이랑(dj.js · town31.js): 대전 원도심에 있으면 중앙로 지도 */
  const DJ = D.daejeon && D.daejeon.on ? D.daejeon.O : null, DJm = !!DJ && mz > DJ.z - 200;
  const east = !mapDetail && !DJm && !!EA && mx > 14 && !G.indoor() && !G.inPalace(mx, mz);
  /* 길 잇기 판(realMap.links): 새 길(효자로·청와대로·삼청로·북촌·옥인길 끝)에 있으면 궁 둘레 전체 지도 */
  const LKm = !mapDetail && !DJm && D.realMap && D.realMap.on && D.realMap.links && !G.indoor() && !G.inPalace(mx, mz) && (mz < -54 || mx < -150 || (mx > 49 && mz < -2));
  /* 덕수궁 판(realMap.links.deoksu): 광장 남쪽 세종대로 · 덕수궁 · 돌담길 · 정동길 · 새문안로에 있으면 그쪽 지도 */
  const DSm = !mapDetail && !LKm && D.realMap && D.realMap.on && D.realMap.links && D.realMap.links.deoksu && !G.indoor() && !G.inPalace(mx, mz) && mz > 67 && mz < 290;
  const V = DJm ? [DJ.x - 140, DJ.z - 78, 285, 112] : mapDetail ? [-168, -80, 130, 100] : LKm ? [-262, -222, 392, 300] : DSm ? [-150, 30, 230, 248] : east ? [-10, -42, 122, 113] : [-110, -58, 122, 113];
  const NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'); sv.setAttribute('class', DJm ? 'tmap dj' : LKm ? 'tmap wide' : DSm ? 'tmap mid' : 'tmap'); sv.setAttribute('viewBox', V.join(' ')); sv.setAttribute('role', 'img'); sv.setAttribute('aria-label', DJm ? '대전 원도심 지도. 동쪽 대전역에서 중앙로를 따라 서쪽 옛 충남도청까지. 위쪽이 북쪽입니다.' : mapDetail ? '서촌 골목 확대 지도. 가게까지 표시합니다. 위쪽이 북쪽입니다.' : east ? '광화문 동쪽 지도. 율곡로, 안국동사거리, 감고당길과 열린송현녹지광장, 우정국로와 조계사. 위쪽이 북쪽입니다.' : '서촌 동네 지도. 위쪽이 북쪽입니다.');
  const add = (tag, at, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt) e.textContent = txt; sv.appendChild(e); return e; };
  if (east) add('rect', { x: EA.park.x1, y: EA.park.z1, width: EA.park.x2 - EA.park.x1, height: EA.park.z2 - EA.park.z1, rx: 1, class: 'pal' });   // 열린송현녹지광장(걷는 길이 아니라 옅게)
  D.walk.forEach(r => { if (!r.indoor) add('rect', { x: r.x1, y: r.z1, width: r.x2 - r.x1, height: r.z2 - r.z1, rx: 1, class: r.palace ? 'pal' : 'road' }); });
  (DJm ? [['중앙로', DJ.x - 70, DJ.z + 17], ['대전천', DJ.x + 42, DJ.z + 28], ['목척교', DJ.x + 42, DJ.z - 14]] : mapDetail ? [['음식문화거리', -84, 18.6], ['자하문로', -51, -30]] : DSm ? [['광화문광장', 0, 46], ['새문안로', -58, 68], ['세종대로', 4, 150], ['정동길', -128, 170], ['덕수궁', -57, 222], ['서울광장', 27, 262]] : LKm ? [['광화문광장', 0, 40], ['경복궁', -5, -110], ['청와대', -10, -212], ['효자로', -78, -130], ['삼청로', 66, -150], ['북촌', 112, -120], ['정독도서관', 76, -95], ['통인시장', -86, -36], ['수성동계곡', -190, -48], ['인왕산', -240, -100]] : east ? [['광화문광장', -1, 31], ['율곡로', 36, 14], ['송현공원', 63.7, -7], ['감고당길', 87, -12], ['우정국로', 86, 27]] : [['광화문광장', -1, 31], ['경복궁', -22, -34], ['음식문화거리', -88, 15]]).forEach(a => add('text', { x: a[1], y: a[2], class: 'area', 'text-anchor': 'middle' }, a[0]));
  const SHORT = { djstation: '대전역', djmarket: '중앙시장', djeun: '으능정이', djdosi: '옛 충남도청', gallery: '대림미술관', market: '통인시장', table: '공동 식탁', chinese: placeName(D.places.find(p => p.id === 'chinese')).replace('서촌 ', ''), palace: '관람 입구', station: mapDetail ? '역 앞 크루·운동화' : '경복궁역', caramel: '카라멜커피', bath: '서촌탕', valley: '수성동계곡', bukchon: '송현공원 옆 길', joyongsa: '조계사', anguk: '안국역' };
  /* 이름 자리: [옆(+1 오른쪽, -1 왼쪽, 0 가운데), 아래로] */
  const POS = DJm ? { djstation: [0, 1], djdosi: [0, 1] } : DSm ? { deoksu: [1, 0] } : mapDetail ? { gallery: [-1, 0], bath: [-1, 0], caramel: [-1, 0], station: [0, 1], maru: [1, 0], valley: [1, 0] } : east ? { palace: [1, 0], bukchon: [1, 0], joyongsa: [-1, 0], anguk: [1, 0] } : { gallery: [1, 0], palace: [-1, 0], station: [0, 1] };
  D.places.forEach(p => { if (p.id === 'plaza' || p.nomap || (!mapDetail && !p.major) || p.at.x < V[0] + 3 || p.at.x > V[0] + V[2] - 3 || p.at.z < V[1] + 3 || p.at.z > V[1] + V[3] - 3) return; add('circle', { cx: p.at.x, cy: p.at.z, r: LKm || DJm ? 5.5 : DSm ? 3.6 : 2.4, class: p.state === 'soon' ? 'pin soon' : 'pin' }); const q = POS[p.id] || [0, 0], side = q[0];
    add('text', { x: p.at.x + side * 4.5 + (side ? 0 : p.id === 'table' ? 4 : p.id === 'market' ? 5 : 0), y: p.at.z + (side ? 2.4 : q[1] ? 10 : -4.5), 'text-anchor': side > 0 ? 'start' : side < 0 ? 'end' : 'middle' }, SHORT[p.id] || placeName(p)); });
  const KBd = D.realMap && D.realMap.links && D.realMap.links.kyobo && D.realMap.links.kyobo.door, me0 = P.seat ? { x: P.seat.ax, z: P.seat.az } : { x: P.x, z: P.z };
  const me = KBd && me0.z > 1300 && me0.z < 2000 ? { x: KBd.x, z: KBd.z } : me0, cx = x => clamp(x, V[0] + 4, V[0] + V[2] - 4), cz = z => clamp(z, V[1] + 4, V[1] + V[3] - 4);
  if (!G.indoor() && !G.inPalace(me.x, me.z)) add('circle', { cx: cx(me.x), cy: cz(me.z), r: LKm || DJm ? 7 : DSm ? 4.6 : 3, class: 'me' }); else if (G.indoor()) { const st = G.IN[G.indoor()].street; add('circle', { cx: cx(st.ax), cy: cz(st.az), r: 3, class: 'me' }); } else add('circle', { cx: cx(clamp(me.x, -50, 40)), cy: cz(me.z > 100 ? -8 : me.z), r: 3, class: 'me' });
  return sv;
}
const stateTag = p => el('span', p.state === 'soon' ? 'tag soon' : 'tag open', p.state === 'soon' ? '준비 중' : '이용 가능');
/* 가게 상태: 입장부터 퇴장까지 직접 확인한 곳만 '이용 가능'. 간판만 있는 곳은 '준비 중' */
function statusList(pick) {
  const d = el('div', 'stat'); d.appendChild(el('p', 'here', '가게 상태'));
  D.places.forEach(p => { if (p.id === 'station' || p.state === 'soon' || p.hidden) return; const r = el('p'); r.appendChild(stateTag(p)); r.appendChild(document.createTextNode(placeName(p))); r.appendChild(btn('', '가는 길', () => pick(p))); d.appendChild(r); });
  (D.realMap && D.realMap.on ? [] : D.soonShops).forEach(n => { const r = el('p'); r.appendChild(stateTag({ state: 'soon' })); r.appendChild(document.createTextNode(n + ' · 간판만 있어요')); d.appendChild(r); });
  return d;
}
function resultBlock(p) {
  const b = el('div', 'res'), h3 = el('h3', '', placeName(p) + ' '); h3.appendChild(stateTag(p)); b.appendChild(h3);
  const g = el('p'); g.appendChild(el('span', 'tag game', '한국이랑 안')); g.appendChild(document.createTextNode(' ' + p.desc)); b.appendChild(g);
  if (p.real && !(api.card && api.card.has(p))) { const r = el('p'); r.appendChild(el('span', 'tag real', '실제 장소')); r.appendChild(document.createTextNode(' ' + p.real.text)); b.appendChild(r); }
  const row = el('div', 'row'); if (p.at) { row.appendChild(btn('', '길 따라가기', () => { G.closeSheet(); follow(p); })); row.appendChild(btn('', '입구로 바로 가기', () => { G.closeSheet(); jump(p); })); }
  if (api.card) api.card.decorate(p, b, row);   // 한영 장소 카드 · 가게 카드 · 쿠폰(town24)
  b.appendChild(row);
  return b;
}
hooks.sheet = sheet => {
  const inDJ = !guideMode && !!(api.daejeon && api.daejeon.on && api.daejeon.inDJ());   // 대전이랑(town31): 대전 원도심에 있으면 대전 길잡이
  sheet.appendChild(G.sheetHead(guideMode ? '오늘의 관람 안내' : inDJ ? '대전이랑 길잡이' : '서촌이랑 길잡이'));
  const body = el('div', 'guide'); let inp = null;
  const render = q => {
    body.textContent = ''; lastQ = q;
    if (q) {
      const rs = search(q);
      if (!rs.length) body.appendChild(el('p', '', '‘' + q + '’(으)로 찾은 곳이 없어요. 통인시장, 경복궁, 크루, 운동화처럼 찾아보세요.'));
      rs.forEach(p => body.appendChild(resultBlock(p)));
      return;
    }
    const cols = el('div', inDJ ? 'cols dj' : 'cols'), side = el('div'); cols.appendChild(townMap()); cols.appendChild(side); body.appendChild(cols);
    if (guideMode) {
      const n = isNight();
      side.appendChild(el('p', 'here', n ? '한국이랑 경복궁 야간 산책' : '낮 고궁 관람'));
      side.appendChild(el('p', '', '광화문 관람 입구 → 흥례문 → 영제교 → 근정문 → 근정전 마당 → 경회루 연못가'));
      side.appendChild(el('p', 'small', n ? '밤 조명과 소리는 게임 속 연출이에요. 실제 경복궁 야간 개방 일정이 아니에요.' : '저녁 6시부터는 같은 길이 야간 산책으로 바뀌어요(게임 속 연출).'));
      const row = el('div', 'row'); row.appendChild(btn('', '입구까지 길 따라가기', () => { G.closeSheet(); follow(D.places.find(p => p.id === 'palace')); }));
      row.appendChild(btn('', n ? '낮 풍경 미리 보기' : '밤 풍경 미리 보기', () => { setPreview(!n); render(''); }));
      if (nightPreview !== null) row.appendChild(btn('', '지금 시간으로', () => { setPreview(null); render(''); }));
      if (api.setPlazaMode && !(D.features && D.features.blocks === false)) row.appendChild(btn('', api.plazaMode() === 'rink' ? '블럭월드 본행사 미리 보기' : '스케이트 시즌으로', () => { api.setPlazaMode(api.plazaMode() === 'rink' ? 'blocks' : 'rink'); G.closeSheet(); G.hint(api.plazaMode() === 'blocks' ? '시즌이 끝난 뒤의 광장이에요. 링크 자리에 블럭월드 본행사가 열렸어요' : '지금 시즌의 광장으로 돌아왔어요', 4600); }));
      if (api.board) row.appendChild(btn('', '이달의 도장판', () => { body.textContent = ''; body.appendChild(api.board()); })); side.appendChild(row);
    } else {
      side.appendChild(el('p', '', '지금 있는 곳'));
      side.appendChild(el('p', 'here', (P.seat ? G.zoneName(P.seat.ax, P.seat.az) : G.zoneName(P.x, P.z)).replace('경복궁 · ', '경복궁 ')));
      const dm = !inDJ && api.dogMap && api.dogMap(); if (dm) side.appendChild(dm); else side.appendChild(el('p', 'small', inDJ ? '대전역 → 중앙시장 → 목척교 → 으능정이 → 옛 충남도청 · 게임 속 거리는 줄였어요' : '오늘 한마디 · ' + todayLine()));
      const row = el('div', 'row'); if (route) row.appendChild(btn('', '길 표시 끄기', () => { endRoute(); render(''); }));
      if (G.inPalace(P.x, P.z) && !G.indoor()) row.appendChild(btn('', '광화문 출구로', () => { G.closeSheet(); endRoute(); follow(placeById('pexit')); }));
      if (inDJ) { const st = placeById('djstation'); row.appendChild(btn('', '대전역 서광장으로', () => { G.closeSheet(); endRoute(); jump(st); })); row.appendChild(btn('', '전국 지도', () => G.showKorea())); side.appendChild(row); return; }
      row.appendChild(btn('', D.returns[0].go, () => { G.closeSheet(); endRoute(); G.warp(D.returns[0]); }));
      row.appendChild(btn('', mapDetail ? '큰 장소만 보기' : '확대 지도', () => { mapDetail = !mapDetail; render(''); }));
      row.appendChild(btn('', '가게 상태', () => { body.textContent = ''; body.appendChild(statusList(p => { inp.value = placeName(p); body.textContent = ''; body.appendChild(resultBlock(p)); })); }));
      row.appendChild(btn('', '전국 지도', () => G.showKorea())); side.appendChild(row);
    }
  };
  const form = el('div', 'find'); inp = el('input'); inp.type = 'search'; inp.placeholder = inDJ ? '어디로 갈까요? 예: 중앙시장' : '어디로 갈까요? 예: 미술관'; inp.setAttribute('aria-label', '장소 검색'); inp.autocomplete = 'off'; inp.enterKeyHint = 'search';
  inp.addEventListener('input', () => render(inp.value.trim())); inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') inp.blur(); if (e.key === 'Escape') G.closeSheet(); });
  form.appendChild(inp);
  const quick = el('div', 'quick'); (inDJ ? ['중앙시장', '으능정이', '충남도청', '대전역'] : ['경복궁역', '음식문화거리', '통인시장', '경복궁', '크루', '운동화']).forEach(k => quick.appendChild(btn('', k, () => { inp.value = k; render(k); })));
  sheet.appendChild(form); sheet.appendChild(quick); sheet.appendChild(body); render('');
  api.type = q => { inp.value = q; render(q); };
};
const baseClose = G.closeSheet;
function openGuide() { guideMode = true; G.openSheet('map'); guideMode = false; }
/* 경복궁역 2번 출구 안내소와 해치 길잡이: 눌렀을 때만 지도와 오늘의 관람 안내 */
const K = D.kiosk;
let postOpen = null;
D.signposts.forEach(sp => {
  const zn = 'post' + sp.id; W.cyl(zn, sp.x, 0, sp.z, .05, 2.5, 0x4a3a2c, 6); W.box(zn, sp.x, 2.46, sp.z, .16, .1, .16, 0xe2b33c); const m = W.flushZone(zn); if (m) G.outG.add(m);
  sp.to.forEach((id, i) => W.sign(G.outG, sp.arrow[i] + ' ' + placeName(placeById(id)), sp.x + (sp.face === 'E' ? .04 : sp.face === 'W' ? -.04 : 0), 2.12 - i * .36, sp.z + (sp.face === 'S' ? .04 : sp.face === 'N' ? -.04 : 0), sp.face, { w: 1.9, h: .32, bg: PALC('hanji', 0xfff3d6), fg: PALC('ink', 0x2f4b6e), border: true }));   // 길안내판: 한지 바탕에 먹빛 글씨(컬러표)
  G.addThing({ id: 'post:' + sp.id, reach: 12, solid: true, label: '이정표', aria: '이정표 · 갈 곳을 고르면 거기까지 걸어가요', x: sp.x, z: sp.z, ringY: .03, ringR: .5, hitY: 1.2, hit: [1.3, 2.4, 1.3], labelY: 2.75, ax: sp.x, az: sp.z, ah: 0, local: true, enabled: () => true, act: () => { postOpen = sp; G.hideHint(); G.renderCtx(); } });
});
G.hooks.ctx.push(ctx => {
  if (!postOpen) return false; const w = el('span', 'what wide'); w.appendChild(el('b', '', '이정표 · ')); w.appendChild(document.createTextNode('고르면 거기까지 걸어가요')); ctx.appendChild(w);
  postOpen.to.forEach(id => { const p = placeById(id); ctx.appendChild(btn('go', placeName(p), () => { postOpen = null; G.renderCtx(); follow(p); })); });
  ctx.appendChild(btn('sub', '닫기', () => { postOpen = null; G.renderCtx(); })); return true;
});
G.hooks.update.push(() => { if (postOpen && (Math.hypot(P.x - postOpen.x, P.z - postOpen.z) > 14 || G.indoor())) { postOpen = null; G.renderCtx(); } });
api.posts = () => postOpen;
G.addThing({ id: 'kiosk', label: '안내소', aria: '경복궁역 안내소에서 지도와 오늘의 관람 안내 보기', x: K.x, z: K.z, ringY: .03, ringR: .8, hitY: 1.1, hit: [1.4, 2.2, 1.4], labelY: 2.5, ax: K.ax, az: K.az, ah: -Math.PI / 2, enabled: () => true, act: openGuide });
G.addThing({ id: 'haechi', label: '해치 길잡이', aria: '해치 길잡이에게 지도와 오늘의 관람 안내 묻기', x: K.x + .15, z: K.z + 1.2, ringY: .03, ringR: .45, hitY: .6, hit: [.8, 1.2, .8], labelY: 1.3, ax: K.x + 1.15, az: K.z + 1.5, ah: -Math.PI / 2, enabled: () => true, act: () => { G.say(() => _v.set(K.x + .2, 1.25, K.z + 1.2), '어디로 갈까요?', 1800); openGuide(); } });

/* ================= 밤·트리 상태(4, 5에서 채운다) ================= */
let nightPreview = null, nightOn = false;
let walkMode = null;   // 경복궁 안에서 고른 관람(낮 관람 / 야간 산책). 궁 안에 있는 동안에는 이것이 먼저다
api.setWalkMode = v => { walkMode = v; applyNight(true); }; api.walkMode = () => walkMode;
const isNight = () => walkMode ? walkMode === 'night' : nightPreview !== null ? nightPreview : (() => { const h = kstNow().getUTCHours(); return h >= D.night.from || h < D.night.to; })();
const treeOn = () => { const d = kstNow().toISOString().slice(0, 10); return d >= D.tree.from && d <= D.tree.to; };
function setPreview(v) { nightPreview = v; applyNight(true); }
let applyNight = () => {};
api.isNight = isNight; api.setPreview = setPreview; api.treeOn = treeOn; api.openGuide = openGuide;

/* ================= 매 프레임 ================= */
hooks.update.push(dt => {
  if (buyOpen && !job && Math.hypot(P.x - buyOpen.thing.ax, P.z - buyOpen.thing.az) > 2.4) { buyOpen = null; G.renderCtx(); }
  if (route) {
    const pts = route.pts; let moved = false;
    for (let i = Math.min(pts.length - 1, route.from + 6); i >= route.from; i--) if (Math.hypot(P.x - pts[i].x, P.z - pts[i].z) < 1.5) { route.from = i + 1; moved = true; break; }
    const e = pts[pts.length - 1];
    if (Math.hypot(P.x - e.x, P.z - e.z) < 1.6) { const pl = route.place, inner = route.note; endRoute(inner ? '' : placeName(pl) + '에 도착했어요'); if (!inner) G.emit('arrive', pl); } else if (moved) drawRoute();   // arrive: 오늘의 미션(town23)이 듣는다
  }
});
HG.town.parts.forEach(f => f(G, api, { isNight, treeOn, setApply: f => { applyNight = f; }, kstNow, syncBags }));
syncBags();
};
HG.town.parts = [];
})();
