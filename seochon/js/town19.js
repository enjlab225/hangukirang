/* 한국이랑 · 서촌이랑 동네 기능 19: 붕어빵 포장마차(광화문광장 남쪽, 군고구마 포장마차 바로 왼쪽, 가상의 가게)
   빨강·하양 천막, 붕어 모양 무쇠 틀, 틀을 뒤집는 주인. 누르면 값 한 줄만 뜬다. 계산은 주문 번호로 한 번만.
   종이봉투는 군고구마·닭강정과 같은 규칙을 쓴다: 들고 가서 벤치·식탁에 앉아 열고, 한 번 누를 때 한 마리씩 먹는다.
   담는 사이에 새로고침하면 town15.js가 S.pendingCart로 봉투를 돌려준다(같은 규칙) */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn, clamp = G.clamp;
const FC = D.fishCart, FOODS = (D.cartFoods || []).filter(f => f.cart === 'fish');
if (!FC || !FOODS.length) return;
const x0 = FC.x, z0 = FC.z;
const g = new THREE.Group(); g.position.set(x0, 0, z0); G.outG.add(g);
const box = (col, x, y0, z, w, h, d) => { const m = new THREE.Mesh(W.uBox, W.lam(col)); m.position.set(x, y0 + h / 2, z); m.scale.set(w, h, d); g.add(m); return m; };
const cyl = (col, x, y0, z, r, h) => W.part(g, W.uCyl, col, x, y0 + h / 2, z, r, h, r);
/* 수레와 천막(손님은 남쪽, 주인은 북쪽) */
box(0x6e4f35, 0, .3, 0, 1.8, .5, .85); box(0xd8c3a0, 0, .8, 0, 1.9, .05, .95);
[-.7, .7].forEach(k => { const w = W.part(g, W.uCyl, 0x2b2320, k, .3, .5, .3, .07, .3); w.rotation.x = Math.PI / 2; });
[[-.88, .42], [.88, .42], [-.88, -.42], [.88, -.42]].forEach(p => box(0x5f3f2b, p[0], .85, p[1], .05, 1.35, .05));
for (let i = 0; i < 6; i++) { const m = box(i % 2 ? 0xf4ecd8 : 0xc23b33, -.79 + i * .316, 2.2, .05, .316, .06, 1.35); m.rotation.x = .16; }   // 빨강·하양 줄무늬 지붕
for (let i = 0; i < 6; i++) box(i % 2 ? 0xc23b33 : 0xf4ecd8, -.79 + i * .316, 1.98, .72, .3, .2, .03);
box(0x5f3f2b, 0, 2.16, .7, 1.9, .06, .06);
W.sign(g, FC.name, 0, 2.52, .74, 'S', { w: 1.6, h: .42, bg: 0xc23b33, fg: 0xfff3d6, border: true });
/* 무쇠 붕어빵 틀: 가로로 여섯 칸. 몇 칸은 뚜껑이 열려 노릇한 붕어빵이 보인다 */
box(0x2b2f36, -.2, .85, -.05, 1.15, .12, .5);
const molds = [];
for (let i = 0; i < 6; i++) {
  const mx = -.68 + i * .19, lid = new THREE.Group(); lid.position.set(mx, .99, -.2); g.add(lid);
  W.part(lid, W.uBox, 0x3a3f47, 0, 0, .15, .16, .025, .3);
  const fish = W.part(g, W.uSphLo, 0xd99a4a, mx, 1.0, -.05, .07, .022, .12); fish.rotation.y = .1;
  molds.push({ lid, fish });
}
/* 다 구운 붕어빵을 세워 둔 철망과 종이봉투 */
box(0xb9bcc0, .62, .85, .1, .42, .02, .4);
for (let i = 0; i < 6; i++) { const f = W.part(g, W.uSphLo, i % 2 ? 0xc9863a : 0xd99a4a, .48 + (i % 3) * .13, .9, -.02 + Math.floor(i / 3) * .16, .06, .02, .1); f.rotation.y = .3; }
[0, 1, 2].forEach(i => box(0xe2c79a, .8, .85 + i * .012, .3, .16, .01, .2));
const bulb = W.part(g, W.uSphLo, 0xffe2a0, 0, 1.92, .3, .08); bulb.material = new THREE.MeshBasicMaterial({ color: 0xffe2a0 }); cyl(0x3a3f47, 0, 1.98, .3, .012, .2);
const steam = [0, 1, 2].map(() => { const m = new THREE.Mesh(W.uSphLo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false })); g.add(m); return m; });
const nightG = new THREE.Group(); nightG.visible = false; g.add(nightG);
{ const glowM = new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending });
  const p = new THREE.Mesh(new THREE.CircleGeometry(1, 20), glowM); p.rotation.x = -Math.PI / 2; p.position.set(0, .05, .9); p.scale.set(2.0, 1.5, 1); p.renderOrder = 2; nightG.add(p); }
/* 주인: 수레 뒤(북쪽)에서 남쪽을 보고 선다. 오른손으로 틀을 뒤집는다 */
const A = W.buildAvatar({ top: 0x5a6f8f, pants: 0x3a3f47, shoe: 0x2a2320, hair: 0x2a2320, bun: true, apron: 0xf4ecd8, hat: 0xc23b33 }); A.root.position.set(-.1, 0, -.78); g.add(A.root);
const giveBag = new THREE.Group(); giveBag.position.set(0, -.36, .05); giveBag.visible = false; A.armR.add(giveBag); W.part(giveBag, W.uBox, 0xe2c79a, 0, 0, 0, .12, .15, .08);
const st = { speed: 0, phase: 0, gait: 0, time: 0, reachL: 0, reachR: 0, bow: 0, look: 0, headY: 0, wave: 0 };
let open = false, job = null, saidT = -99;
const thing = G.addThing({ id: 'fishcart', reach: 14, solid: true, label: FC.name, aria: FC.name + ' 포장마차 값 보기', x: x0, z: z0, ringY: .03, ringR: .95, hitY: 1.3, hit: [2.0, 2.6, 1.4], labelY: 1.5, ax: x0, az: z0 + 1.25, ah: Math.PI, enabled: () => true,
  act: () => { open = true; G.hideHint(); G.renderCtx(); if (P.time - saidT > 20) { saidT = P.time; G.say(() => G.headPos(A), FC.line, 3200); } } });
function buy(m) {
  if (job) return;   // 담는 중에는 다시 눌러도 한 번만
  if (S.bags.length >= D.maxBags) { G.hint(G.TX.bagFull); return; }
  const id = 'bag-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), r = G.charge(id, m.price);
  if (r === 'short') { G.hint(G.shortMsg(m.price, m.item), 5200); return; } if (r !== 'ok') return;
  S.pendingCart = { id: id, shop: m.id };
  G.coinDelta('-' + m.price); G.sfx.coin(); job = { t: 0, m: m, id: id, given: false }; G.saveNow(); G.renderCtx();
}
hooks.ctx.push(ctx => {
  if (!open) return false;
  const w = el('span', 'what wide'); w.appendChild(el('b', '', FC.name + ' · ')); w.appendChild(document.createTextNode(job ? job.m.item + '을 종이봉투에 담는 중이에요' : FC.line)); ctx.appendChild(w);
  if (!job) FOODS.forEach(m => ctx.appendChild(btn('go', m.item + ' ' + m.pieces + m.unit + ' ' + m.price + '냥', () => buy(m)))); ctx.appendChild(btn('sub', '닫기', () => { open = false; G.renderCtx(); })); return true;
});
hooks.update.push(dt => {
  const near = !G.indoor() && P.z > 20 && Math.abs(P.x) < 30; g.visible = near;
  if (!near) return;
  if (open && !job && Math.hypot(P.x - x0, P.z - (z0 + 1.25)) > 2.8) { open = false; G.renderCtx(); }
  const night = X.isNight(); if (nightG.visible !== night) nightG.visible = night;
  st.time += dt; const c = st.time % 5.6; st.reachL = st.reachR = st.bow = st.look = st.headY = 0;
  if (job) { const t = (job.t += dt);
    if (t < 1.1) { const k = Math.abs(Math.sin(t * Math.PI * 2)); st.reachR = .4 + .5 * k; st.reachL = .5; st.look = .3; st.bow = .14; giveBag.visible = true; }
    else if (t < 2.0) { const k = clamp((t - 1.1) / .35, 0, 1); st.reachR = .5 + .5 * k; st.bow = .1 + .16 * Math.sin(Math.PI * clamp((t - 1.5) / .45, 0, 1));
      if (!job.given && t > 1.55) { job.given = true; giveBag.visible = false; api.addBag(job.m.id, job.id); S.pendingCart = null; G.saveNow(); P.pick = 1; G.sfx.tray(); G.say(() => G.headPos(A), '속이 뜨거워요, 호호 불어 드세요', 2200); G.hint(job.m.item + '을 받았어요. 벤치나 식탁에 앉아 열어요', 4200); } }
    else { job = null; G.renderCtx(); }
  } else if (c < 2.2) { const k = Math.sin(Math.PI * c / 2.2); st.reachR = .8 * k; st.look = .3 * k; st.bow = .12 * k; }   // 틀 뒤집기
  else if (c > 4) st.headY = clamp(Math.atan2(P.x - (x0 - .1), P.z - (z0 - .78)), -1, 1) * Math.sin(Math.PI * (c - 4) / 1.6);
  W.poseAvatar(A, st);
  /* 틀 뚜껑이 차례로 열렸다 닫힌다(조용한 반복) */
  molds.forEach((m, i) => { const u = (st.time * .5 + i / 6) % 1, open = u < .25 ? Math.sin(Math.PI * u / .25) : 0; m.lid.rotation.x = -open * 1.6; });
  steam.forEach((m, i) => { const u = (st.time * .35 + i / 3) % 1; m.position.set(-.3 + i * .2 + Math.sin(u * 4 + i) * .05, 1.05 + u * .8, -.1); m.scale.setScalar(.04 + u * .1); m.material.opacity = .28 * (1 - u); });
});
api.fishCart = { job: () => job, open: () => open, buy: id => buy(FOODS.find(f => f.id === id)), thing };
});
})();
