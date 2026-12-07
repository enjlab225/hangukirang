/* 한국이랑 · 서촌이랑 동네 기능 8: 경복궁역 앞 운동화 매장 세 곳(신어 보기 · 첫 한 켤레 무료) + 크루 집결지·출발점 표지 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn, IN = G.IN;
const STORES = D.shoeStores, MODELS = [].concat.apply([], STORES.map(s => s.models.map(m => { m.store = s; return m; }))), model = id => MODELS.find(m => m.id === id), isStore = rid => !!rid && STORES.some(s => s.id === rid);
/* 저장: shoeGift = 무료로 받은 한 켤레(계정에 한 번), shoes = 지금 신고 있는 받은 신발(없으면 기본 신발).
   광장 진열대 시절에 고른 신발은 그대로 받은 신발이 된다(번호가 같아 새 이름으로 보인다) */
if (S.shoes && !model(S.shoes)) S.shoes = null;
if (S.shoeGift && !model(S.shoeGift)) S.shoeGift = null;
if (S.shoes && !S.shoeGift) S.shoeGift = S.shoes;
if (S.shoes && S.shoes !== S.shoeGift) S.shoes = S.shoeGift;
const eul = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? '을' : '를'); };   // 을/를
let trial = null;   // 매장 안에서 신어 보는 중인 신발(저장하지 않는다. 나가면 벗겨진다)

/* 운동화 한 짝(직접 그린 모양. 실제 상표 무늬가 아니다) */
function shoe(parent, k, y, z) {
  const g = new THREE.Group(); g.position.set(0, y, z); parent.add(g);
  W.part(g, W.uBox, k.sole, 0, -.052, .005, .15, .04, .285);
  W.part(g, W.uSphLo, k.upper, 0, .005, 0, .086, .068, .134);
  W.part(g, W.uSphLo, k.kind === 'moon' && k.upper === 0xf7f3ea ? 0xe9e2cf : 0xf7f3ea, 0, .018, .1, .06, .04, .05);
  if (k.kind === 'moon') { W.part(g, W.uSphLo, k.mark, 0, .068, .01, .034, .012, .034); W.part(g, W.uSphLo, k.upper, .014, .074, .022, .03, .012, .03); }   // 발등의 초승달
  if (k.kind === 'three') [-.035, .005, .045].forEach(o => W.part(g, W.uBox, k.mark, 0, .066, o, .1, .012, .017));                                          // 발등을 가로지르는 끈 세 줄
  if (k.kind === 'trail') { W.part(g, W.uBox, k.sole, 0, -.052, -.13, .15, .07, .05); W.part(g, W.uBox, k.mark, 0, .07, -.02, .03, .012, .12); [-.09, 0, .09].forEach(o => W.part(g, W.uBox, 0x23262b, 0, -.078, o, .15, .016, .04)); }   // 두꺼운 밑창과 뒤꿈치
  return g;
}
/* 아바타 발: 기본 신발 ↔ 받은 신발 ↔ 신어 보는 신발. 스케이트를 신은 동안에는 가려졌다가 반납하면 대여 전에 신던 것으로 돌아온다 */
const legs = [G.avatar.legL, G.avatar.legR], base = legs.map(l => l.children[1]);
const worn = {}; MODELS.forEach(k => { worn[k.id] = legs.map(l => { const g = shoe(l, k, -.3, .035); g.visible = false; return g; }); });
const onFeet = () => trial || S.shoes || null;
function showFeet() { const sk = api.skate && api.skate(), id = onFeet(); MODELS.forEach(k => worn[k.id].forEach(g => { g.visible = !sk && id === k.id; })); base.forEach(m => { m.visible = !id || !!sk; }); }

/* 매장 안: 진열된 두 켤레, 점원 */
const clerks = {};
STORES.forEach(st => {
  const I = IN[st.id], ox = I.origin.x, oz = I.origin.z, room = G.rooms[st.id];
  st.models.forEach((k, i) => {
    const p = I.shelf[i], px = ox + p.x, pz = oz + p.z, pair = new THREE.Group(); pair.position.set(px, 1.06, pz); room.g.add(pair);
    [-.11, .11].forEach(o => { const g = shoe(pair, k, 0, 0); g.position.x = o; g.rotation.y = o < 0 ? .3 : -.3; g.scale.setScalar(1.25); });
    k.thing = G.addThing({ id: 'shoe:' + k.id, room: st.id, label: k.name.replace(st.name + ' ', ''), aria: k.name + ' 신어 보기', x: px, z: pz, ringY: .98, ringR: .34, hitY: 1.15, hit: [.95, .8, .7], labelY: 1.62, ax: px, az: oz - 3.15, ah: Math.PI, enabled: () => true, act: () => tryOn(k) });
  });
  const c = I.clerk, A = W.buildAvatar({ top: 0x3a3f47, pants: 0x23262b, shoe: st.models[0].upper, hair: 0x2a2320, lite: true, bun: st.id !== 'adis', apron: (D.shops.find(s => s.interior === st.id) || { sign: [0x2f4b6e] }).sign[0] });
  A.root.position.set(ox + c.x, 0, oz + c.z); A.root.rotation.y = c.h; room.g.add(A.root); W.poseAvatar(A, { speed: 0, phase: 0, time: 0, reachL: 0, reachR: 0 }); clerks[st.id] = A;
});
function tryOn(k) {
  if (S.shoeGift === k.id) {   // 내가 받은 신발: 누를 때마다 신기 ↔ 기본 신발
    trial = null; S.shoes = S.shoes === k.id ? null : k.id; G.sfx.tray(); G.hint(S.shoes ? eul(k.name) + ' 신었어요 · 내가 받은 신발이에요' : '기본 신발로 돌아왔어요. 받은 신발은 지갑이나 매장에서 다시 신어요', 3800); G.saveNow();
  } else { trial = k.id; G.sfx.tray(); G.hint(eul(k.name) + ' 신어 봤어요', 3000); }
  showFeet(); G.renderCtx();
}
function takeOff() { if (!trial) return; trial = null; showFeet(); G.renderCtx(); }
function take() {   // 첫 한 켤레만 무료. 받은 기록이 있으면 아무 일도 하지 않는다(연타·재접속에도 한 번)
  if (!trial || S.shoeGift) return; const k = model(trial);
  S.shoeGift = k.id; S.shoes = k.id; trial = null; G.saveNow(); G.sfx.pop(); showFeet(); G.renderCtx();
  G.hint(eul(k.name) + ' 받았어요 · 첫 한 켤레 무료. 이제 밖에서도 신고 다녀요', 5200);
}
hooks.ctx.push(ctx => {
  if (!trial || !isStore(G.indoor())) return false; const k = model(trial), w = el('span', 'what wide'); w.appendChild(el('b', '', k.name + ' · '));
  if (!S.shoeGift) { w.appendChild(document.createTextNode('신어 보는 중이에요. 첫 한 켤레는 무료로 받아요')); ctx.appendChild(w); ctx.appendChild(btn('go', '이 신발 받기 · 무료', take)); }
  else { w.appendChild(document.createTextNode('신어 보는 중이에요. 무료 한 켤레는 이미 받았어요(' + model(S.shoeGift).name + ')')); ctx.appendChild(w); }
  ctx.appendChild(btn('sub', '벗기', takeOff)); return true;
});
/* 매장을 드나들 때: 들어서면 점원이 한마디, 나가면 신어 보던 신발은 벗겨진다 */
let lastRoom = G.indoor();
hooks.place.push(() => {
  const rid = G.indoor(); if (rid === lastRoom) return;
  if (isStore(lastRoom) && trial) { trial = null; showFeet(); G.hint('신어 보던 신발은 매장에 두고 나왔어요', 3600); }
  if (isStore(rid)) { const A = clerks[rid]; setTimeout(() => { if (G.indoor() === rid) G.say(() => G.headPos(A), S.shoeGift ? '편하게 신어 보세요' : '눌러서 신어 보세요. 첫 한 켤레는 무료예요', 3800); }, 500); }
  lastRoom = rid;
});
/* 매장 안 화면: 나가는 문이 하단 줄에 가리지 않게 방 전체를 위에서 본다 */
const prevCam = hooks.cam, cp = new THREE.Vector3(), cl = new THREE.Vector3();
hooks.cam = (I, portrait) => { if (I.kind !== 'store') return prevCam(I, portrait); const x = I.origin.x, z = I.origin.z, fx = x - .28; if (portrait) { cp.set(fx, 5.7, z + 5.7); cl.set(fx, .9, z - 1.9); } else { cp.set(x, 3.5, z + 3.2); cl.set(x, 1.1, z - 3.2); } return { p: cp, l: cl }; };
showFeet();
let last = '';
hooks.update.push(() => { const key = (onFeet() || '') + '|' + ((api.skate && api.skate()) || ''); if (key !== last) { last = key; showFeet(); } });
/* 지갑: 받은 운동화와 신기·벗기 */
const prevWallet = hooks.wallet;
hooks.wallet = sheet => {
  if (prevWallet) prevWallet(sheet); if (!S.shoeGift) return; const k = model(S.shoeGift), p = el('p', 'small shoelog', '받은 운동화 · ' + k.name + (S.shoes ? ' (신는 중)' : ' (기본 신발 신는 중)')); sheet.appendChild(p);
  const row = el('div', 'row'); row.appendChild(btn('', S.shoes ? '기본 신발로' : '받은 운동화 신기', () => { S.shoes = S.shoes ? null : k.id; showFeet(); G.saveNow(); G.closeSheet(); G.hint(S.shoes ? eul(k.name) + ' 신었어요' : '기본 신발로 돌아왔어요', 3000); })); sheet.appendChild(row);
};
api.shoes = () => S.shoes || null; api.shoeGift = () => S.shoeGift || null; api.shoeTrial = () => trial; api.shoeName = id => (model(id) || {}).name;
api.feet = () => ({ base: base.map(m => m.visible), worn: MODELS.filter(k => worn[k.id][0].visible).map(k => k.id) });

/* 크루 표지: 집결지(광화문광장)와 등산 출발점(수성동계곡)이 다르다는 것을 양쪽에 적는다 */
const post = (zn, text, x, z, face, w, bg) => { W.cyl(zn, x, 0, z, .04, 2.3, 0x4a3a2c, 6); const m = W.flushZone(zn); if (m) G.outG.add(m); W.sign(G.outG, text, x + (face === 'E' ? .03 : 0), 2.22, z + (face === 'S' ? .03 : 0), face, { w: w, h: .4, bg: bg, fg: 0x23262b }); };
const R = D.courses.dogrun, H = D.courses.hike;
/* 집결지는 광화문광장(첫 화면 양쪽). 광장에서는 화면이 북쪽을 보므로 표지는 남쪽을 보게 세운다 */
post('cs1', '러닝크루 집결 · 강아지런 출발·완주', R.start.x - 1.5, R.start.z - 2.6, 'S', 3.1, 0xe58a2a);
post('cs2', '등산크루 집결 · 출발은 수성동계곡', H.leader.x - .9, H.leader.z - 2.0, 'S', 3.0, 0xb7d08a);
post('cs4', '등산로 입구 · 크루는 광화문광장에서', H.start.x - 2.4, H.start.z - .6, 'E', 3.0, 0xb7d08a);
});
})();
