/* 한국이랑 · 서촌이랑 동네 기능 15: 군고구마·군밤 포장마차(광화문광장 입장 지점 오른쪽 앞, 가상의 가게)
   주황 천막, 드럼통 화로, 집게로 뒤집는 주인. 누르면 값 두 줄만 뜬다. 계산은 주문 번호로 한 번만.
   종이봉투는 통인시장 닭강정과 같은 규칙을 쓴다: 들고 가서 벤치·식탁에 앉아 열고, 한 번 누를 때 한 쪽(한 알)씩 먹는다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn, clamp = G.clamp;
const YC = D.yamCart, FOODS = D.cartFoods.slice(), x0 = YC.x, z0 = YC.z;
const g = new THREE.Group(); g.position.set(x0, 0, z0); G.outG.add(g);
const box = (col, x, y0, z, w, h, d, ry) => { const m = new THREE.Mesh(W.uBox, W.lam(col)); m.position.set(x, y0 + h / 2, z); m.scale.set(w, h, d); if (ry) m.rotation.y = ry; g.add(m); return m; };
const cyl = (col, x, y0, z, r, h) => W.part(g, W.uCyl, col, x, y0 + h / 2, z, r, h, r);
/* 수레와 천막(남쪽에서 북쪽을 보는 화면 기준: 손님은 남쪽, 주인은 북쪽). 2026-12-10 붕어빵 매대와 합쳐 넓은 매대 하나로 */
const HW = 1.4;
box(0x7a5a3a, 0, .3, 0, HW * 2, .5, .85); box(0xc9a877, 0, .8, 0, HW * 2 + .1, .05, .95); [-1.05, 1.05].forEach(k => { const w = W.part(g, W.uCyl, 0x2b2320, k, .3, .5, .3, .07, .3); w.rotation.x = Math.PI / 2; W.part(g, W.uCyl, 0xb9bcc0, k, .3, .54, .1, .03, .1).rotation.x = Math.PI / 2; });
[[-HW + .02, .42], [HW - .02, .42], [-HW + .02, -.42], [HW - .02, -.42]].forEach(p => box(0x5f3f2b, p[0], .85, p[1], .05, 1.35, .05));
for (let i = 0; i < 8; i++) { const m = box(i % 2 ? 0xf4ecd8 : 0xe2772f, -HW + .175 + i * .35, 2.2, .05, .35, .06, 1.35); m.rotation.x = .16; }   // 줄무늬 천막 지붕
for (let i = 0; i < 8; i++) box(i % 2 ? 0xe2772f : 0xf4ecd8, -HW + .175 + i * .35, 1.98, .72, .33, .2, .03);                                          // 앞에 늘어진 천 자락
box(0x5f3f2b, 0, 2.16, .7, HW * 2, .06, .06);
W.sign(g, YC.name, 0, 2.52, .74, 'S', { w: 2.4, h: .42, bg: 0xe2772f, fg: 0xfff3d6, border: true });
/* 드럼통 화로와 숯불, 구운 고구마(왼쪽) · 군밤 판(가운데) · 붕어빵 틀(오른쪽) */
const DX0 = -.85;
cyl(0x3a3f47, DX0, .85, 0, .34, .34); cyl(0x23262b, DX0, 1.19, 0, .36, .03); const ember = W.part(g, W.uCyl, 0xff7a2a, DX0, 1.2, 0, .3, .02, .3); ember.material = new THREE.MeshBasicMaterial({ color: 0xff7a2a });
[[-.13, .06, .3], [.07, -.08, -.4], [-.01, .12, 1.2], [.15, .05, .7]].forEach((a, i) => { const m = W.part(g, W.uSphLo, i % 2 ? 0x6a3340 : 0x7a3b4a, DX0 + a[0], 1.26, a[1], .1, .055, .055); m.rotation.y = a[2]; });
box(0x2b2f36, -.05, .85, 0, .5, .08, .5); for (let i = 0; i < 9; i++) W.part(g, W.uSphLo, i % 2 ? 0x6b3f24 : 0x7a4a26, -.23 + (i % 3) * .18, .97, -.14 + Math.floor(i / 3) * .14, .05, .045, .05);   // 군밤 판
box(0x2b2f36, .7, .85, -.05, .72, .12, .5);   // 무쇠 붕어빵 틀
const molds = [];
for (let i = 0; i < 4; i++) { const mx = .43 + i * .18, lid = new THREE.Group(); lid.position.set(mx, .99, -.2); g.add(lid); W.part(lid, W.uBox, 0x3a3f47, 0, 0, .15, .15, .025, .3); const f = W.part(g, W.uSphLo, 0xd99a4a, mx, 1.0, -.05, .07, .022, .12); f.rotation.y = .1; molds.push({ lid }); }
for (let i = 0; i < 4; i++) { const f = W.part(g, W.uSphLo, i % 2 ? 0xc9863a : 0xd99a4a, .5 + (i % 2) * .14, .9, .2 + Math.floor(i / 2) * .12, .06, .02, .1); f.rotation.y = .3; }   // 다 구운 붕어빵
[0, 1, 2].forEach(i => { box(0xe2c79a, 1.2, .85 + i * .012, .28, .16, .01, .2); });                                                                  // 종이봉투 더미
const bulb = W.part(g, W.uSphLo, 0xffe2a0, 0, 1.92, .3, .08); bulb.material = new THREE.MeshBasicMaterial({ color: 0xffe2a0 }); cyl(0x3a3f47, 0, 1.98, .3, .012, .2);
const smoke = [0, 1, 2].map(() => { const m = new THREE.Mesh(W.uSphLo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false })); g.add(m); return m; });
const nightG = new THREE.Group(); nightG.visible = false; g.add(nightG);
const glowM = new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending });
{ const p = new THREE.Mesh(new THREE.CircleGeometry(1, 20), glowM); p.rotation.x = -Math.PI / 2; p.position.set(0, .05, .9); p.scale.set(2.9, 1.6, 1); p.renderOrder = 2; nightG.add(p); const h = new THREE.Mesh(W.uSphLo, glowM); h.position.set(DX0, 1.3, 0); h.scale.setScalar(.6); h.renderOrder = 3; nightG.add(h); }
/* 주인: 수레 뒤(북쪽)에서 남쪽(손님 쪽)을 보고 선다. 왼손 집게로 고구마를 뒤집는다 */
const A = W.buildAvatar({ top: 0xd9a441, pants: 0x3a3f47, shoe: 0x2a2320, hair: 0x8c8782, bun: false, apron: 0xf4ecd8, hat: 0xf4ecd8 }); A.root.position.set(-.1, 0, -.78); g.add(A.root);
const tongs = W.part(A.armL, W.uBox, 0xdfe2e5, 0, -.3, .06, .02, .02, .22); tongs.rotation.x = .3;
const giveBag = new THREE.Group(); giveBag.position.set(0, -.36, .05); giveBag.visible = false; A.armR.add(giveBag); W.part(giveBag, W.uBox, 0xe2c79a, 0, 0, 0, .12, .15, .08);
const st = { speed: 0, phase: 0, gait: 0, time: 0, reachL: 0, reachR: 0, bow: 0, look: 0, headY: 0, wave: 0 };
let open = false, job = null, saidT = -99;
const thing = G.addThing({ id: 'yamcart', reach: 14, solid: true, label: YC.name, aria: YC.name + ' 포장마차 값 보기', x: x0, z: z0, ringY: .03, ringR: 1.3, hitY: 1.3, hit: [2.9, 2.6, 1.4], labelY: 1.5, ax: x0, az: z0 + 1.25, ah: Math.PI, enabled: () => true,
  act: () => { open = true; G.hideHint(); G.renderCtx(); if (P.time - saidT > 20) { saidT = P.time; G.say(() => G.headPos(A), YC.line, 3200); } } });
function buy(m) {
  if (job) return;
  if (S.bags.length >= D.maxBags) { G.hint(G.TX.bagFull); return; }
  const id = 'bag-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), r = G.charge(id, m.price);
  if (r === 'short') { G.hint(G.shortMsg(m.price, m.item), 5200); return; } if (r !== 'ok') return;
  S.pendingCart = { id: id, shop: m.id };   /* 담는 1.6초 사이에 창을 닫아도 봉투를 잃지 않게 적어 둔다 */
  G.coinDelta('-' + m.price); G.sfx.coin(); job = { t: 0, m: m, id: id, given: false }; G.saveNow(); G.renderCtx();
}
if (S.pendingCart) { api.addBag(S.pendingCart.shop, S.pendingCart.id); S.pendingCart = null; G.saveNow(); }
hooks.ctx.push(ctx => {
  if (!open) return false;
  const w = el('span', 'what wide'); w.appendChild(el('b', '', YC.name + ' · ')); w.appendChild(document.createTextNode(job ? job.m.item + (/[가-힣]/.test(job.m.item.slice(-1)) && (job.m.item.slice(-1).charCodeAt(0) - 0xac00) % 28 ? '을' : '를') + ' 종이봉투에 담는 중이에요' : YC.line)); ctx.appendChild(w);
  if (!job) FOODS.forEach(m => ctx.appendChild(btn('go', m.item + (m.cart ? ' ' + m.pieces + m.unit : '') + ' ' + m.price + '냥', () => buy(m)))); ctx.appendChild(btn('sub', '닫기', () => { open = false; G.renderCtx(); })); return true;
});
/* 군고구마 봉투를 열어 두면 김이 오른다 */
const steams = (api.tableBags || []).map(t => { const a = [0, 1].map(() => { const m = new THREE.Mesh(W.uSphLo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false })); m.visible = false; t.g.add(m); return m; }); return { t, a }; });
hooks.update.push(dt => {
  const near = !G.indoor() && P.z > 20 && Math.abs(P.x) < 30; g.visible = near;
  steams.forEach(s => { const b = s.t.bag, m = b && api.shopOf(b.shop), on = !!(b && b.open && b.left > 0 && m && m.steam && s.t.g.visible); s.a.forEach((p, i) => { p.visible = on; if (on) { const u = (P.time * .6 + i * .5) % 1; p.position.set(Math.sin(u * 5 + i) * .02, .24 + u * .2, 0); p.scale.setScalar(.02 + u * .035); p.material.opacity = .45 * (1 - u); } }); });
  if (!near) return;
  if (open && !job && Math.hypot(P.x - x0, P.z - (z0 + 1.25)) > 2.8) { open = false; G.renderCtx(); }
  const night = X.isNight(); if (nightG.visible !== night) nightG.visible = night;
  st.time += dt; const c = st.time % 6.4; st.reachL = st.reachR = st.bow = st.look = st.headY = 0; st.wave = 0;
  if (job) { const t = (job.t += dt);
    if (t < 1.1) { const k = Math.abs(Math.sin(t * Math.PI * 2)); st.reachL = .4 + .5 * k; st.reachR = .5; st.look = .3; st.bow = .14; giveBag.visible = true; }
    else if (t < 2.0) { const k = clamp((t - 1.1) / .35, 0, 1); st.reachR = .5 + .5 * k; st.bow = .1 + .16 * Math.sin(Math.PI * clamp((t - 1.5) / .45, 0, 1));
      if (!job.given && t > 1.55) { job.given = true; giveBag.visible = false; api.addBag(job.m.id, job.id); S.pendingCart = null; G.saveNow(); P.pick = 1; G.sfx.tray(); G.say(() => G.headPos(A), '뜨거우니 조심하세요', 2200); G.hint(job.m.item + ((job.m.item.slice(-1).charCodeAt(0) - 0xac00) % 28 ? '을' : '를') + ' 받았어요. 벤치나 식탁에 앉아 봉투를 열어요', 4800); } }
    else { job = null; G.renderCtx(); }
  } else if (c < 2.6) { const k = Math.sin(Math.PI * c / 2.6); st.reachL = .85 * k; st.look = .3 * k; st.bow = .12 * k; }       // 집게로 뒤집기
  else if (c > 4.4) st.headY = clamp(Math.atan2(P.x - (x0 - .1), P.z - (z0 - .78)), -1, 1) * Math.sin(Math.PI * (c - 4.4) / 2);   // 손님 쪽을 본다
  W.poseAvatar(A, st);
  smoke.forEach((m, i) => { const u = (st.time * .35 + i / 3) % 1; m.position.set(DX0 + Math.sin(u * 4 + i) * .08, 1.3 + u * .9, 0); m.scale.setScalar(.05 + u * .12); m.material.opacity = .32 * (1 - u); });
  molds.forEach((m, i) => { const u = (st.time * .5 + i / 4) % 1; m.lid.rotation.x = -(u < .25 ? Math.sin(Math.PI * u / .25) : 0) * 1.6; });
  ember.material.color.setHex(Math.sin(st.time * 6) > 0 ? 0xff7a2a : 0xff9440);
});
api.yamCart = { job: () => job, open: () => open, buy: id => buy(FOODS.find(f => f.id === id)), thing };
});
})();
