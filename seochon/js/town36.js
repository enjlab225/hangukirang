/* 2026-12-12 Issue #61: 서촌 천원숍은(는) 실제 대응처 없는 가상 상점이라 대표 지시로 게임에서 뺐다. 이 파일은 index.html에서 더 읽지 않는다(기록 보존용, 데이터도 data.js에서 지움) */
/* 한국이랑 · 서촌이랑 동네 기능 36: 서촌 천원숍 — 진열대의 먹거리를 바구니에 담고, 계산을 누를 때 한 번만 차감, 종이봉투로 받아 들고 나가 앞 벤치에서 먹는다.
   이용 규칙(data.js placeRules.thousand): 조건 없음 · 계산 전에는 비우기로 취소 · 계산하지 않고 나가면 먹거리는 진열대로 · 봉투는 들고 나감 · 계산이 끝났으면 봉투로 복구 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn;
const I = G.IN.thousand, room = G.rooms.thousand, BR = D.thousandGoods || []; if (!I || !room || !BR.length) return;
const ox = I.origin.x, oz = I.origin.z, name = I.name, goodOf = id => BR.find(b => b.id === id);

/* ---------- 가게 앞 벤치(길가): 등받이 있는 나무 벤치. 자리는 data.js seats의 bb1 ---------- */
{ const b = I.bench, zn = 'thousandbench', wood = 0xb98a5a, woodD = 0x7a5236;
  W.box(zn, b.x, .31, b.z, 1.8, .07, .5, wood); W.box(zn, b.x, .5, b.z + .27, 1.8, .1, .06, wood); W.box(zn, b.x, .72, b.z + .27, 1.8, .1, .06, wood);
  [-.84, .84].forEach(dx => { W.box(zn, b.x + dx, 0, b.z + .27, .07, .86, .07, woodD); W.box(zn, b.x + dx, 0, b.z - .2, .07, .31, .07, woodD); });
  const m = W.flushZone(zn); if (m) G.outG.add(m);
  W.sign(G.outG, '천원숍 앞 벤치', b.x - .93, .62, b.z + .1, 'E', { w: .5, h: .2, bg: 0x2f8f8a, fg: 0xfff3d6 }); }

/* ---------- 안: 값표, 점원, 손에 든 바구니 ---------- */
(I.shelf || []).forEach(sh => { const b = goodOf(sh.id); if (!b) return; const s = W.sign(room.g, b.item + ' ' + b.price + '냥', ox + sh.x - .54, 1.0, oz + sh.z, 'E', { w: .9, h: .26, bg: 0xfbf3e0, fg: 0x3b2a20, border: true }); void s; });
const C = I.clerk, A = W.buildAvatar({ top: 0xf2e3c2, pants: 0x3a3f47, shoe: 0x2a2320, hair: 0x5a4a42, apron: 0x2f8f8a, hat: 0xfff6e6 }); A.root.position.set(ox + C.x, 0, oz + C.z); A.root.rotation.y = C.h; room.g.add(A.root);
const giveBag = new THREE.Group(); giveBag.position.set(0, -.36, .05); giveBag.visible = false; A.armR.add(giveBag); W.part(giveBag, W.uBox, 0xe2c79a, 0, 0, 0, .13, .16, .08); W.part(giveBag, W.uBox, 0x2f8f8a, 0, .01, .042, .06, .04, .004);
const cs = { speed: 0, phase: 0, gait: 0, time: 0, reachL: 0, reachR: 0, bow: 0, look: 0, headY: 0, wave: 0 };
const trayG = new THREE.Group(); trayG.position.set(0, .02, .02); trayG.visible = false; G.avatar.anchor.add(trayG);
W.part(trayG, W.uBox, 0x8a6a48, 0, 0, 0, .34, .016, .24); W.part(trayG, W.uBox, 0xf6efdc, 0, .01, 0, .3, .004, .2);
const trayPcs = [0, 1, 2].map(i => { const m = new THREE.Mesh(W.uSphLo, new THREE.MeshLambertMaterial({ color: 0xb5762f })); m.position.set((i - 1) * .1, .04, i === 1 ? -.03 : .03); m.visible = false; trayG.add(m); return m; });

/* ---------- 바구니와 계산 ---------- */
let tray = [], job = null, saidT = -99;
const total = () => tray.reduce((a, id) => a + goodOf(id).price, 0);
const names = () => BR.filter(b => tray.indexOf(b.id) >= 0).map(b => b.item + ' ' + tray.filter(id => id === b.id).length).join(', ');
function syncTray() { trayG.visible = tray.length > 0; trayPcs.forEach((m, i) => { const b = tray[i] && goodOf(tray[i]); m.visible = !!b; if (b) { m.material.color.setHex(b.look.col[0]); m.scale.set(b.look.s[0] * 1.15, b.look.s[1] * 1.15, b.look.s[2] * 1.15); } }); }
function put(id) {
  if (job) return; const b = goodOf(id);
  if (S.bags.length + tray.length >= D.maxBags) { G.hint(S.bags.length ? '봉투는 세 개까지 들 수 있어요. 들고 있는 봉투까지 세 개예요' : '트레이에는 세 개까지 담을 수 있어요', 3800); return; }
  tray.push(id); P.pick = 1; G.sfx.tray(); syncTray(); G.hint(b.item + ' 담았어요. 아래에서 계산해요', 3200); G.renderCtx();
}
function clear(why) { if (!tray.length) return; tray = []; syncTray(); G.renderCtx(); if (why) G.hint(why, 3600); }
function pay() {
  if (job || !tray.length) return; const sum = total(), n = tray.length;
  const id = 'thousand-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), r = G.charge(id, sum);
  if (r === 'short') { G.hint(G.shortMsg(sum, '먹거리 ' + n + '개'), 5200); return; } if (r !== 'ok') return;
  S.pendingThousand = { id: id, items: tray.slice() };   /* 담는 사이에 창을 닫아도 낸 값의 봉투는 받게 적어 둔다 */
  G.coinDelta('-' + sum); G.sfx.coin(); job = { t: 0, n: n, given: false }; tray = []; syncTray(); G.saveNow(); G.renderCtx();
  G.say(() => G.headPos(A), '봉투에 담아 드릴게요', 1800);
}
function give() { const pb = S.pendingThousand; if (!pb) return; pb.items.forEach((it, i) => api.addBag(it, pb.id + '-' + i)); S.pendingThousand = null; G.saveNow(); }
if (S.pendingThousand) give();
{ const prevCarry = hooks.carry; hooks.carry = () => (prevCarry && prevCarry()) || (tray.length > 0 && G.indoor() === 'thousand'); }
hooks.ctx.push(ctx => {
  if (G.indoor() !== 'thousand' || (!tray.length && !job)) return false;
  const w = el('span', 'what wide'); w.appendChild(el('b', '', job ? name + ' · ' : '바구니 · ')); w.appendChild(document.createTextNode(job ? '종이봉투에 담는 중이에요' : names())); ctx.appendChild(w);
  if (!job) { ctx.appendChild(btn('go', total() + '냥 계산', pay)); ctx.appendChild(btn('sub', '비우기', () => clear('바구니를 비웠어요. 값은 빠지지 않았어요'))); }
  return true;
});
(I.shelf || []).forEach(sh => { const b = goodOf(sh.id); if (!b) return;
  G.addThing({ id: 'goods:' + sh.id, room: 'thousand', label: b.item + ' ' + b.price + '냥', aria: b.item + ' ' + b.price + '냥 바구니에 담기', x: ox + sh.x, z: oz + sh.z, ringY: .86, ringR: .36, hitY: .95, hit: [.8, .5, .8], labelY: 1.5, ax: ox - .4, az: oz + sh.z, ah: -Math.PI / 2, enabled: () => true, act: () => put(sh.id) }); });
G.addThing({ id: 'thousandcounter', room: 'thousand', label: '계산대', aria: '계산대', x: ox + I.counter.x + .9, z: oz + I.counter.z, ringY: .03, ringR: .001, hitY: 1.0, hit: [1.2, 1.9, 1.7], labelY: 1.75, ax: ox + I.counter.ax, az: oz + I.counter.az, ah: Math.PI / 2, enabled: () => true,
  act: () => { if (job) return; if (tray.length) { G.hint('아래의 ‘' + total() + '냥 계산’을 누르면 종이봉투에 담아 줘요', 3600); G.renderCtx(); } else { G.hint('진열대의 먹거리를 누르면 바구니에 담겨요. 계산은 한 번에 해요', 4200); if (P.time - saidT > 15) { saidT = P.time; cs.wave = 1.3; G.say(() => G.headPos(A), '어서 오세요', 1600); } } } });
hooks.place.push(id => { if (id !== 'thousand' && tray.length) clear('계산하지 않은 먹거리는 진열대에 돌려놨어요'); });
api.thousand = { tray: () => tray.slice(), total, job: () => !!job, trayOn: () => trayG.visible };

hooks.update.push(dt => {
  if (G.indoor() !== 'thousand') return;
  cs.time += dt; cs.reachR = cs.bow = cs.look = cs.headY = 0; if (cs.wave > 0) cs.wave = Math.max(0, cs.wave - dt);
  if (job) { const t = (job.t += dt);
    cs.reachR = t < .9 ? Math.min(1, t / .25) * .8 : Math.max(0, 1 - (t - .9) / .3) * .8; cs.look = t < .7 ? .2 : 0; giveBag.visible = t > .45 && t < 1.2; if (t > .9) cs.bow = .12 * Math.sin(Math.PI * Math.min(1, (t - .9) / .5));
    if (!job.given && t > 1.1) { job.given = true; give(); G.sfx.pop(); G.say(() => G.headPos(A), '맛있게 드세요', 1800); G.hint(job.n > 1 ? '종이봉투 ' + job.n + '개를 받았어요. 가게 앞 벤치에 앉아 봉투를 열어요' : '종이봉투를 받았어요. 가게 앞 벤치에 앉아 봉투를 열어요', 5200); }
    if (t > 1.5) { job = null; giveBag.visible = false; G.renderCtx(); }
  } else cs.headY = Math.sin(cs.time * .6) * .25;
  W.poseAvatar(A, cs);
});
});
})();
