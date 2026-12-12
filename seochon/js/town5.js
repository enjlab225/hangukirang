/* 한국이랑 · 서촌이랑 동네 기능 5: 광화문 강아지런(우유통 → 생크림)과 빵 수레
   town4.js의 크루 코스 부품을 그대로 쓴다. */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn;
const BC = D.breadCart, DEF = D.courses.dogrun;
const RUN = api.makeCourse('dogrun', DEF, {
  onStart(C) { if (!C.st.can) C.st.can = 'milk'; sync(); setTimeout(() => G.hint('우유통을 가슴에 찼어요. 깃발을 차례로 지나 한 바퀴 돌아와요', 5200), 2600); },
  onFinish(C) { C.st.ran = true; C.st.ranAt = Date.now(); sync(); setTimeout(() => G.hint('한 바퀴 완주! 지도를 열면 달린 길이 강아지 모양이에요. 가슴의 우유통을 눌러 봐요', 6400), 2400); },
  onQuit() { sync(); },
  idle(m, c) { m.reachLt = m.reachRt = m.bowT = m.faceH = undefined; if (pic && pic.visible) { picIdle(m, c); return; } if (m.i === 1) { const k = c < 3.4 ? Math.sin(Math.PI * c / 3.4) : 0; m.bowT = .55 * k; m.reachLt = m.reachRt = .9 * k; } else if (c < 2.2) { const k = Math.sin(Math.PI * c / 2.2); m.reachLt = m.i ? 0 : .95 * k; m.reachRt = m.i ? .95 * k : 0; } }
});
const st = RUN.st;
if (st.next > DEF.cps.length) st.next = 0;   // 경유지 수가 다른 판(실측 지도)에서 저장된 진행은 처음부터
/* 가슴의 우유통, 손에 든 빵 */
const can = new THREE.Group(); can.position.set(0, .6, .22); G.avatar.body.add(can);
W.part(can, W.uCyl, 0xdfe2e5, 0, 0, 0, .085, .17, .085); W.part(can, W.uCyl, 0xb9bcc0, 0, .1, 0, .06, .05, .06); const lid = W.part(can, W.uCyl, 0x9aa0a6, 0, .135, 0, .066, .02, .066), cream = W.part(can, W.uSphLo, 0xfff6e6, 0, .135, 0, .06, .05, .06);
const cstrap = W.part(G.avatar.body, W.uBox, 0x5f3f2b, 0, .62, 0, .45, .03, .4);   /* 몸통이 두꺼워져 끈도 넓혔다 */
const bread = new THREE.Group(); bread.position.set(0, -.3, .09); G.avatar.armR.add(bread);
const bag = W.part(bread, W.uSphLo, 0xf0d9a8, 0, 0, 0, .1, .05, .028), bagC = W.part(bread, W.uSphLo, 0xc98f4a, 0, 0, -.008, .108, .056, .024);   // 바게트 한 조각(어슷하게 썬 타원)
const loaf = W.part(bread, W.uBox, 0xe6c58a, 0, 0, 0, .13, .13, .05), crust = W.part(bread, W.uBox, 0xc98f4a, 0, .068, 0, .135, .012, .055), croi = W.part(bread, W.uSphLo, 0xd9963a, 0, 0, 0, .1, .06, .055), spread = W.part(bread, W.uBox, 0xfff6e6, 0, .01, .03, .1, .1, .014);
function sync() {
  const on = !!st.can && (st.on || st.ran); can.visible = cstrap.visible = on; lid.visible = st.can === 'milk'; cream.visible = st.can === 'cream';
  const b = st.bread; bread.visible = !!b; if (b) { loaf.visible = crust.visible = b.kind === 'bread'; croi.visible = b.kind === 'croissant'; bag.visible = bagC.visible = b.kind === 'baguette'; spread.visible = !!b.cream; }
  self.chip.textContent = !st.ran ? '우유통' : st.can === 'milk' ? '우유통 열어 보기' : !b ? '생크림 통' : !b.cream ? '생크림 바르기' : '빵 한입'; self.chipW = 0;
}
/* 내 몸에 달린 것을 누르는 자리: 완주한 뒤에만 뜬다 */
const self = G.addThing({ id: 'milkcan', label: '우유통', aria: '가슴의 우유통과 손에 든 빵', x: P.x, z: P.z, ringY: .03, ringR: .001, hitY: .75, hit: [.7, 1.3, .7], labelY: 1.75, local: true, enabled: () => !!st.ran && !!st.can && P.mode === 'free' && !G.indoor(), act: () => {
  const b = st.bread;
  if (st.can === 'milk') { st.can = 'cream'; G.sfx.pop(); P.pick = 1; G.hint('달리는 동안 우유가 생크림이 됐어요! 광장 서쪽 크루 탁자에서 바게트 한 조각을 받아 발라 먹어요', 6200); }
  else if (!b) { G.hint('생크림은 준비됐어요. 광장 서쪽 크루 탁자의 바게트를 눌러 한 조각 받아요', 5200); return; }
  else if (!b.cream) { b.cream = true; P.pick = 1; G.noise(.1, 1200, 1.2, .05); G.hint('생크림을 슥 발랐어요. 한 번 더 누르면 한입', 4200); }
  else { if (P.eat > 0) return; P.eat = 1; P.eatHit = false; P.eatKind = 'hand'; G.sfx.eat(); G.hideHint(); P.eatFn = () => { b.bites--; api.stamp(DEF.mission); if (b.bites <= 0) { st.bread = null; st.can = null; st.ran = false; G.hint('생크림 빵을 다 먹었어요. 잘 달렸습니다', 4600); } sync(); G.saveNow(); }; return; }
  sync(); G.saveNow();
} });
/* 빵 수레: 눌렀을 때만 값이 뜬다 */
let cartOpen = false;
if (!BC.hidden) G.addThing({ id: 'breadcart', label: BC.name, aria: BC.name + ' 빵 값 보기', x: BC.x, z: BC.z, ringY: .03, ringR: .9, hitY: .9, hit: [2.1, 1.8, 1.2], labelY: 1.5, ax: BC.x, az: BC.z + 1.3, ah: Math.PI, enabled: () => true, act: () => { cartOpen = true; G.hideHint(); G.renderCtx(); } });
function buyBread(it) {
  if (st.bread) { G.hint('손에 든 빵부터 드세요'); return; }
  const pr = D.prices[it.id], id = 'bread-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), r = G.charge(id, pr);
  if (r === 'short') { G.hint(G.shortMsg(pr, it.name), 4600); return; } if (r !== 'ok') return;
  G.coinDelta('-' + pr); G.sfx.coin(); st.bread = { id: id, kind: it.id, cream: false, bites: BC.bites }; cartOpen = false; P.pick = 1;
  G.hint(st.can === 'cream' ? it.name + '을 샀어요. 내 몸을 눌러 생크림을 발라요' : it.name + '을 샀어요. 생크림은 강아지런을 완주하면 생겨요', 5200); sync(); G.saveNow(); G.renderCtx();
}
hooks.ctx.push(ctx => {
  if (!cartOpen) return false; const w = el('span', 'what wide'); w.appendChild(el('b', '', BC.name + ' · ')); w.appendChild(document.createTextNode('강아지런 생크림을 발라 먹는 빵')); ctx.appendChild(w);
  BC.items.forEach(it => ctx.appendChild(btn('go', it.name + ' ' + D.prices[it.id] + '냥', () => buyBread(it)))); ctx.appendChild(btn('sub', '닫기', () => { cartOpen = false; G.renderCtx(); })); return true;
});
/* 완주 뒤 크루 탁자(2026-12-10 대표): 큰 생크림 팩, 한 명이 큰 바게트를 썰고, 다 같이 발라 먹는다. 빵수레 대신. 브랜드 없는 자체 그림 */
const CR = RUN.crew, TX = CR.reduce((a, m) => a + m.hx, 0) / CR.length, TZ = CR.reduce((a, m) => a + m.hz, 0) / CR.length;
const pic = new THREE.Group(); pic.visible = false; G.outG.add(pic);
{ const top = .74, wood = 0xb98a5a, cloth = 0xf8f2e7;
  [[-.36, -.2], [.36, -.2], [-.36, .2], [.36, .2]].forEach(([a, b]) => W.part(pic, W.uCyl, 0x5f5a52, TX + a, top / 2, TZ + b, .018, top, .018));
  W.part(pic, W.uBox, wood, TX, top, TZ, .86, .04, .5); W.part(pic, W.uBox, cloth, TX, top + .025, TZ, .74, .01, .4);
  /* 큰 생크림 팩: 우유팩 모양(위가 삼각 지붕). 글자만, 상표 없음 */
  const px = TX - .2, pz = TZ - .04, ph = .66, pw = .38; W.part(pic, W.uBox, 0xfdfbf6, px, top + .03 + ph / 2, pz, pw, ph, pw); W.part(pic, W.uBox, 0x8fd0f0, px, top + .03 + ph * .14, pz, pw + .005, ph * .26, pw + .005);
  const roof = W.part(pic, W.uBox, 0xfdfbf6, px, top + .03 + ph + .02, pz, pw * .71, pw * .71, pw); roof.rotation.z = Math.PI / 4; W.part(pic, W.uBox, 0xfdfbf6, px, top + .03 + ph + .26, pz, .035, .09, pw);
  W.sign(pic, '생크림', px + pw / 2 + .005, top + .03 + ph * .6, pz, 'E', { w: pw - .02, h: .24, bg: 0xfdfbf6, fg: 0x2f4b6e });
  W.sign(pic, '생크림', px, top + .03 + ph * .6, pz + pw / 2 + .005, 'S', { w: pw - .02, h: .24, bg: 0xfdfbf6, fg: 0x2f4b6e });
  W.part(pic, W.uCyl, 0xfff6e6, TX + .2, top + .05, TZ + .1, .09, .05, .09);   // 덜어 둔 생크림 그릇
  /* 큰 바게트(반쯤 썬 것)와 썬 조각들 */
  const bg = W.part(pic, W.uCyl, 0xc98f4a, TX + .12, top + .08, TZ - .1, .055, .62, .055); bg.rotation.z = Math.PI / 2;
  [0, 1, 2].forEach(i => { const s = W.part(pic, W.uCyl, 0xf0d9a8, TX - .02 + i * .1, top + .05, TZ + .13, .05, .02, .05); s.rotation.x = .3; });
}
/* 크루 손: 첫째는 빵칼, 나머지는 바게트 조각 */
const knife = new THREE.Group(); knife.position.set(0, -.3, .06); CR[0].A.armR.add(knife); W.part(knife, W.uBox, 0x5f3f2b, 0, 0, 0, .03, .1, .03); W.part(knife, W.uBox, 0xd8dde2, 0, -.12, .0, .012, .16, .04);
const crewBread = CR.slice(1).map(m => { const g = new THREE.Group(); g.position.set(0, -.3, .09); m.A.armR.add(g); W.part(g, W.uSphLo, 0xf0d9a8, 0, 0, 0, .09, .045, .025); W.part(g, W.uSphLo, 0xfff6e6, 0, .005, .012, .07, .03, .012); return g; });
function picIdle(m, c) {
  m.faceH = Math.atan2(TX - m.hx, TZ - m.hz);
  if (m.i === 0) { const k = (m.time % 5) < 3.2 ? 1 : 0; m.bowT = .3 * k; m.reachRt = .55 + .22 * k * Math.sin(m.time * 9); m.reachLt = .5 * k; }   // 바게트를 썬다(톱질)
  else { const t = (m.time + m.i * 1.7) % 4.5; m.reachRt = t < 1.4 ? 1.25 * Math.sin(Math.PI * t / 1.4) : .35; m.reachLt = .3; }   // 발라서 한입
}
const picBlock = { id: 'crewpicnic', x1: TX - .48, x2: TX + .48, z1: TZ - .3, z2: TZ + .3 };
const picOn = () => !!st.ran || (!!st.ranAt && Date.now() - st.ranAt < 10 * 60e3);
const picThing = G.addThing({ id: 'crewbaguette', label: '생크림 바게트', aria: '크루가 썬 생크림 바게트 한 조각 받기', x: TX, z: TZ, ringY: .03, ringR: .55, hitY: .9, hit: [1.0, 1.2, .7], labelY: 1.6, ax: TX + 1.25, az: TZ, ah: -Math.PI / 2, enabled: () => pic.visible, act: () => {
  if (st.bread) { G.hint('손에 든 빵부터 드세요', 3000); return; }
  st.can = 'cream'; st.bread = { id: 'baguette-' + Date.now().toString(36), kind: 'baguette', cream: false, bites: BC.bites }; P.pick = 1; G.sfx.pop();
  G.say(() => G.headPos(CR[0].A), '한 조각 드세요!', 2200); G.hint('바게트 한 조각을 받았어요. 내 몸(생크림 통)을 눌러 생크림을 발라요', 5200); sync(); G.saveNow();
} });
hooks.update.push(() => {
  const on = picOn() && !G.indoor(); if (pic.visible !== on) { pic.visible = on; G.syncThing(picThing); const B = D.blocks || (D.blocks = []), k = B.indexOf(picBlock); if (on && k < 0) B.push(picBlock); else if (!on && k >= 0) B.splice(k, 1); }   // 탁자는 보일 때만 막는다
  knife.visible = on; crewBread.forEach(g => { g.visible = on; });
  if (cartOpen && Math.hypot(P.x - BC.x, P.z - BC.z - 1.3) > 2.6) { cartOpen = false; G.renderCtx(); }
  if (st.ran && (Math.abs(self.x - P.x) > .05 || Math.abs(self.z - P.z) > .05)) { self.x = P.x; self.z = P.z; G.syncThing(self); }
  /* 빵만 들고 있을 때(완주 전)에도 먹을 수는 없지만 들고 다니는 모습은 보인다 */
});
/* 지도에 달린 길: 지나온 만큼 주황 선, 완주하면 강아지 윤곽이 닫힌다 */
const cpAt = D.dogCpAt || [1, 1, 2, 4, 5, 7, 10, 11, 13, 15, 17, 18];   // 경유지를 지났을 때 dogPath의 어디까지 그릴지(마지막은 광장 복귀). 실측 지도는 data.realMap.dogrun.cpAt
const dogBox = (() => { const xs = D.dogPath.map(p => p[0]), zs = D.dogPath.map(p => p[1]), x0 = Math.min.apply(null, xs) - 8, z0 = Math.min.apply(null, zs) - 8, x1 = Math.max.apply(null, xs) + 8, z1 = Math.max.apply(null, zs) + 8; return { x0, z0, w: x1 - x0, h: z1 - z0 }; })();   // 윤곽 둘레 + 아래 글자 줄
api.dogMap = () => {
  const done = !!st.ran || !!(api.month().stamps.dogrun && !st.on && st.next === 0 && st.ranAt), n = done ? D.dogPath.length - 1 : st.next > 0 ? cpAt[Math.min(st.next, cpAt.length) - 1] : 0;
  if (!done && !st.on && st.next === 0) return null;
  const NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'); sv.setAttribute('class', 'dogmap'); sv.setAttribute('viewBox', dogBox.x0 + ' ' + dogBox.z0 + ' ' + dogBox.w + ' ' + dogBox.h); sv.setAttribute('role', 'img'); sv.setAttribute('aria-label', done ? '달린 길이 강아지 모양으로 완성됐어요' : '강아지런 진행 중. 달린 길이 주황 선으로 보여요');
  const add = (tag, at, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt) e.textContent = txt; sv.appendChild(e); return e; }, pts = a => a.map(p => p[0] + ',' + p[1]).join(' ');
  add('polyline', { class: 'todo', points: pts(D.dogPath) }); if (n > 0) add('polyline', { class: 'ran', points: pts(D.dogPath.slice(0, n + 1)) });
  const ey = D.dogEyes || [[102, -29, 1.8], [108, -24, 1.5]], ty = dogBox.z0 + dogBox.h - 2;
  if (done) { add('circle', { cx: ey[0][0], cy: ey[0][1], r: ey[0][2], fill: '#2a2018', stroke: '#fff6e0', 'stroke-width': .6 }); add('circle', { cx: ey[1][0], cy: ey[1][1], r: ey[1][2], fill: '#2a2018' }); add('text', { x: dogBox.x0 + dogBox.w / 2, y: ty, 'text-anchor': 'middle' }, '강아지 완성! · 목줄은 광화문에'); }
  else add('text', { x: dogBox.x0 + dogBox.w / 2, y: ty, 'text-anchor': 'middle' }, '구간 도장 ' + st.next + '/' + DEF.cps.length);
  return sv;
};
api.dropBread = () => { if (!st.bread) return false; st.bread = null; sync(); G.saveNow(); return true; };   // 2026-12-12 대표: 손에 든 빵 버리기(drop.js)
api.dog = st; api.buyBread = id => buyBread(BC.items.find(i => i.id === id)); api.dogDone = () => !!st.ran;
sync();
});
})();
