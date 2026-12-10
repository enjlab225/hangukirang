/* 한국이랑 · 서촌이랑 동네 기능 18: 오늘도 한복 — 거울 앞에서 입어 보기(무료), 빌리기·사기를 누를 때 한 번만 차감.
   이용 규칙(data.js placeRules.wear): 시험만 하고 나가면 이전 모습으로 · 산 것은 착용·저장 · 빌린 한복은 반납 데스크에 돌려줌 · 새로고침하면 산 것은 유지, 빌린 것은 반납 자리로 복구 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn;
const I = G.IN.hanbok, room = G.rooms.hanbok, HS = D.hanbokShop; if (!I || !room || !HS) return;
const ox = I.origin.x, oz = I.origin.z, name = I.name, OUT = D.outfits, lab = id => OUT[id].short || OUT[id].name;
if (!Array.isArray(S.owned)) S.owned = [];
/* 새로고침: 빌린 한복은 반납 자리로 돌아가 있다(다시 차감하지 않는다). 산 옷은 그대로 입고 있다 */
let returnedNote = false; if (S.rentWear) { S.rentWear = null; returnedNote = true; G.saveNow(); }
const look = () => S.rentWear || S.outfit;                     // 지금 실제로 입고 있는 옷
/* 머리(가발)·신발·장신구: S.look에 저장. 써 보는 중인 것(tryL)은 저장하지 않는다 */
const WD = D.wardrobe, item = (c, id) => WD[c].items.find(it => it.id === id);
const hasL = (c, id) => item(c, id).price === 0 || S.owned.indexOf(c + ':' + id) >= 0;
let tryL = null, cat = null;   // cat: 거울 앞에서 고르는 묶음(null이면 묶음 고르기, 'cloth'·'hair'·'shoe'·'acc')
function styleNow(oid) { const l = Object.assign({}, S.look); if (tryL) l[tryL.c] = tryL.id; W.styleAvatar(G.avatar, { hair: l.hair, acc: l.acc, shoe: item('shoe', l.shoe).col }, OUT[oid] || OUT[D.startOutfit]); }
const wear = id => { W.dressAvatar(G.avatar, OUT[id] || OUT[D.startOutfit]); styleNow(id); };
const owns = id => id === D.startOutfit || S.owned.indexOf(id) >= 0;

/* 점원 */
const C = I.clerk, A = W.buildAvatar({ top: 0xf4edd2, pants: 0x2f4b7c, shoe: 0xf7f3ea, hair: 0x2a2320, bun: true, collar: 0xf7f3ea, tie: 0xc8456b, skirt: 0x2f4b7c }); A.root.position.set(ox + C.x, 0, oz + C.z); A.root.rotation.y = C.h; room.g.add(A.root);
const cs = { speed: 0, phase: 0, gait: 0, time: 0, reachL: 0, reachR: 0, bow: 0, look: 0, headY: 0, wave: 0 };

let open = false, trying = null, spin = 0, busy = 0, deskOpen = false, saidT = -99;
function tryOn(id) { trying = id === look() ? null : id; wear(id); spin = 1; G.sfx.pop(); G.hideHint(); G.renderCtx(); }
function nextOf(id) { const list = HS.items.concat([D.startOutfit]), i = list.indexOf(id); return list[(i + 1) % list.length]; }
function close(why) { const was = trying || tryL; trying = null; tryL = null; cat = null; open = false; deskOpen = false; wear(look()); G.renderCtx(); if (why && was) G.hint(why, 3600); }
function tryLook(c, id) { tryL = id === S.look[c] ? null : { c, id }; styleNow(trying || look()); spin = 1; G.sfx.pop(); G.hideHint(); G.renderCtx(); }
function nextLook(c, id) { const its = WD[c].items, i = its.findIndex(it => it.id === id); return its[(i + 1) % its.length].id; }
function useLook() { if (!tryL || !hasL(tryL.c, tryL.id)) return; const it = item(tryL.c, tryL.id); S.look[tryL.c] = tryL.id; tryL = null; styleNow(look()); G.saveNow(); G.renderCtx(); G.hint(it.name + '(으)로 바꿨어요', 3200); }
function buyLook() {
  if (busy > 0 || !tryL) return; const c = tryL.c, id = tryL.id, it = item(c, id), price = it.price, what = it.name + ' 사기';
  const r = G.charge('hbl-' + c + '-' + id + '-' + Date.now().toString(36), price);
  if (r === 'short') { G.hint(G.shortMsg(price, what), 5200); return; } if (r !== 'ok') return;
  busy = .8; G.coinDelta('-' + price); G.sfx.coin(); if (S.owned.indexOf(c + ':' + id) < 0) S.owned.push(c + ':' + id); S.look[c] = id; tryL = null; styleNow(look());
  cs.bow = .2; G.say(() => G.headPos(A), '잘 어울려요', 1800); G.hint(it.name + ' 샀어요. 이제 내 것이에요', 4200); G.saveNow(); G.renderCtx();
}
function pay(kind) {
  if (busy > 0 || !trying) return; const id = trying, price = kind === 'rent' ? HS.rent : HS.buy, what = lab(id) + (kind === 'rent' ? ' 빌리기' : ' 사기');
  const cid = 'hb' + kind + '-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), r = G.charge(cid, price);
  if (r === 'short') { G.hint(G.shortMsg(price, what), 5200); return; } if (r !== 'ok') return;
  busy = .8; G.coinDelta('-' + price); G.sfx.coin();
  if (kind === 'rent') { S.rentWear = id; G.hint(lab(id) + ' 빌렸어요. 입은 채 나가도 돼요. 돌려줄 때는 이 가게 계산대에서', 5600); }
  else { if (!owns(id)) S.owned.push(id); S.outfit = id; if (S.rentWear === id) S.rentWear = null; G.hint(lab(id) + ' 샀어요. 이제 내 옷이에요', 4600); }
  trying = null; open = false; wear(look()); cs.bow = .2; G.say(() => G.headPos(A), kind === 'rent' ? '예쁘게 입고 다녀오세요' : '잘 어울려요', 1800); G.saveNow(); G.renderCtx();
}
function putOn(id) { if (!owns(id)) return; S.outfit = id; trying = null; open = false; wear(look()); G.saveNow(); G.renderCtx(); G.hint(S.rentWear ? '빌린 한복을 입고 있어요. 반납하면 고른 옷으로 돌아가요' : lab(id) + ' 입었어요', 3800); }
function giveBack() { if (!S.rentWear) return; const id = S.rentWear; S.rentWear = null; deskOpen = false; trying = null; wear(look()); cs.bow = .2; G.sfx.pop(); G.saveNow(); G.renderCtx(); G.say(() => G.headPos(A), '잘 받았어요', 1600); G.hint(lab(id) + ' 돌려줬어요. 원래 옷으로 갈아입었어요', 4200); }

hooks.ctx.push(ctx => {
  if (G.indoor() !== 'hanbok') return false;
  if (deskOpen && S.rentWear) { const w = el('span', 'what wide'); w.appendChild(el('b', '', '반납 데스크 · ')); w.appendChild(document.createTextNode(lab(S.rentWear) + ' 빌려 입는 중')); ctx.appendChild(w); ctx.appendChild(btn('go', '반납하기', giveBack)); ctx.appendChild(btn('sub', '닫기', () => { deskOpen = false; G.renderCtx(); })); return true; }
  if (!open) return false;
  const w = el('span', 'what wide');
  if (tryL) {   /* 머리·신발·장신구 써 보기 */
    const c = tryL.c, id = tryL.id, it = item(c, id), mine = hasL(c, id); w.appendChild(el('b', '', it.name + ' · ')); w.appendChild(document.createTextNode(mine ? '내 것이에요' : '써 보는 중(무료)')); ctx.appendChild(w);
    if (mine) ctx.appendChild(btn('go', '이걸로 하기', useLook)); else ctx.appendChild(btn('go', '사기 ' + it.price + '냥', buyLook));
    ctx.appendChild(btn('sub', '다른 것', () => tryLook(c, nextLook(c, id)))); ctx.appendChild(btn('sub', '벗기', () => { tryL = null; styleNow(look()); spin = 0; G.renderCtx(); }));
    return true;
  }
  if (!trying && !cat) { w.appendChild(el('b', '', '거울 · ')); w.appendChild(document.createTextNode('입어 보기는 무료예요')); ctx.appendChild(w);
    ctx.appendChild(btn('sub', '옷', () => { cat = 'cloth'; G.renderCtx(); })); ['hair', 'shoe', 'acc'].forEach(c => ctx.appendChild(btn('sub', WD[c].label, () => { cat = c; G.renderCtx(); }))); ctx.appendChild(btn('sub', '닫기', () => close())); return true; }
  if (!trying && cat && cat !== 'cloth') { w.appendChild(el('b', '', WD[cat].label + ' · ')); w.appendChild(document.createTextNode('써 보기는 무료예요')); ctx.appendChild(w);
    WD[cat].items.forEach(it => ctx.appendChild(btn('sub', it.name + (S.look[cat] === it.id ? ' ✓' : ''), () => tryLook(cat, it.id)))); ctx.appendChild(btn('sub', '뒤로', () => { cat = null; G.renderCtx(); })); return true; }
  if (!trying) { w.appendChild(el('b', '', '옷 · ')); w.appendChild(document.createTextNode('입어 보기는 무료예요')); ctx.appendChild(w); HS.items.forEach(id => ctx.appendChild(btn('sub', lab(id), () => tryOn(id)))); if (S.outfit !== D.startOutfit && !S.rentWear) ctx.appendChild(btn('sub', '처음 옷', () => tryOn(D.startOutfit))); ctx.appendChild(btn('sub', '뒤로', () => { cat = null; G.renderCtx(); })); return true; }
  const id = trying; w.appendChild(el('b', '', lab(id) + ' · ')); w.appendChild(document.createTextNode(owns(id) ? '내 옷이에요' : '입어 보는 중(무료)')); ctx.appendChild(w);
  if (owns(id)) ctx.appendChild(btn('go', '이 옷 입기', () => putOn(id))); else { if (S.rentWear !== id) ctx.appendChild(btn('go', '빌리기 ' + HS.rent + '냥', () => pay('rent'))); ctx.appendChild(btn('go', '사기 ' + HS.buy + '냥', () => pay('buy'))); }
  ctx.appendChild(btn('sub', '다른 옷', () => tryOn(nextOf(id)))); ctx.appendChild(btn('sub', '벗기', () => { trying = null; wear(look()); spin = 0; G.renderCtx(); }));
  return true;
});
const mr = I.mirror;
G.addThing({ id: 'mirror', room: 'hanbok', label: '거울 · 입어 보기', aria: '거울 앞에서 한복 입어 보기', x: ox + mr.x, z: oz + mr.z, ringY: .03, ringR: .5, hitY: 1.0, hit: [.7, 1.9, 1.1], labelY: 2.05, ax: ox + mr.ax, az: oz + mr.az, ah: -Math.PI / 2, enabled: () => true,
  act: () => { deskOpen = false; open = true; cat = null; tryL = null; G.hideHint(); G.renderCtx(); G.hint('옷·머리·신발·장신구를 고르면 바로 입어 봐요. 값은 빌리거나 살 때만 내요', 4600); } });
G.addThing({ id: 'hanbokdesk', room: 'hanbok', label: '계산대 · 반납', aria: '계산대와 반납 데스크', x: ox + I.counter.x + .9, z: oz + I.counter.z, ringY: .03, ringR: .001, hitY: 1.0, hit: [1.2, 1.9, 1.7], labelY: 1.75, ax: ox + I.counter.ax, az: oz + I.counter.az, ah: Math.PI / 2, enabled: () => true,
  act: () => { if (trying || tryL) { trying = null; tryL = null; wear(look()); } open = false; cat = null; if (S.rentWear) { deskOpen = true; G.renderCtx(); } else { G.renderCtx(); G.hint('거울을 누르면 한복을 입어 볼 수 있어요. 빌린 한복은 여기로 돌려줘요', 4400); if (P.time - saidT > 15) { saidT = P.time; cs.wave = 1.3; G.say(() => G.headPos(A), '어서 오세요', 1600); } } } });
hooks.place.push(id => { if (id !== 'hanbok' && (trying || tryL || open || deskOpen)) close('입어 보던 옷은 걸어 두었어요. 값은 빠지지 않았어요'); });
api.hanbok = { state: () => ({ open, trying, rent: S.rentWear || null, outfit: S.outfit, owned: S.owned.slice(), look: look() }), worn: () => { const r = {}; G.avatar.root.traverse(m => { const k = m.userData && m.userData.role; if (!k) return; if (!m.isMesh) { if (m.visible) r[k] = m.userData.v; else if (!(k in r)) r[k] = -1; return; } if (!(k in r)) r[k] = m.visible ? m.material.color.getHex() : -1; }); r.shoe = G.avatar.legL.children[1].material.color.getHex(); return r; }, look: () => Object.assign({}, S.look), tryL: () => tryL, cat: () => cat };

hooks.update.push(dt => {
  if (returnedNote && P.time > 2.5 && !G.indoor()) { returnedNote = false; G.hint('빌린 한복은 가게에 돌려놨어요. 다시 계산하지 않았어요', 4600); }
  if (G.indoor() !== 'hanbok') return;
  if (busy > 0) busy -= dt;
  if (open && !trying && !tryL && Math.hypot(P.x - (ox + mr.ax), P.z - (oz + mr.az)) > 1.6) { open = false; G.renderCtx(); }   // 거울에서 멀어지면 고르는 줄을 접는다
  if (spin > 0 && P.mode !== 'sit' && !(P.path && P.path.length)) { spin = Math.max(0, spin - dt / 1.5); const k = 1 - spin, e = k * k * (3 - 2 * k); P.h = -Math.PI / 2 + e * Math.PI * 2.5; if (spin === 0) P.h = 0; }   // 한 바퀴 돌고 화면 쪽을 본다
  cs.time += dt; if (cs.wave > 0) cs.wave = Math.max(0, cs.wave - dt); if (cs.bow > 0) cs.bow = Math.max(0, cs.bow - dt * .25); cs.headY = Math.sin(cs.time * .5) * .25; W.poseAvatar(A, cs);
});
});
})();
