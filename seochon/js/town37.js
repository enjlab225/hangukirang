/* 한국이랑 · 서촌이랑 동네 기능 37: 실제 가게 두 곳의 바깥과 게임 속 짧은 체험(실내 가구는 shops33.js)
   - 카멜커피 서촌점(효자로 31, 1·2층, 영추문 맞은편): 계산대에서 음료를 고르고(게임 엽전) → 바리스타가 내리고 → 카멜커피 · 헤리티지라떼는
     크림을 직접 올리고 → 쟁반을 들고 창가 자리로 → 한 모금씩 마시고 빵을 먹는다. 실제 주문 · 결제 · 제휴가 아니다
   - 살로몬 트레일런 서울(통의동 4, 자하문로10길 남쪽): 공식 카탈로그에서 확인한 모델 이름 네 개의 자체 신발 모형(로고 없음).
     끈 · 밑창 · 모양 차이 보기 → 신어 보기 → 오른쪽 짧은 게임 트레일(나무 데크 → 흙길 → 돌길) → 선반 앞으로 돌아와 벗기.
     서촌점 재고 · 값 · 제휴가 아니다. 사양은 '게임 모형 기준'이고 확인 안 된 것은 '확인 중'으로 적는다
   출처와 확인 범위: RESEARCH.md '실제 가게 두 곳' */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, C = W.C, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn, PI = Math.PI;
const IC = G.IN.camelcoffee, IS = G.IN.salomontr, RC = G.rooms.camelcoffee, RS = G.rooms.salomontr;
if (!IC || !IS || !RC || !RS) return;
const OUT = G.outG, Z = 'shop33', SG = new THREE.Group(); OUT.add(SG);   // SG: 바깥 간판(가까이 올 때만 그린다. 멀면 읽히지 않고 그리기 수만 늘어서)
const box = (x, y, z, sx, sy, sz, col) => W.box(Z, x, y, z, sx, sy, sz, col);
[RC, RS].forEach(r => (r.cups || []).forEach(c => { c.visible = false; }));   // 식당용 물컵은 이 두 가게에 없다

/* ================= 바깥 ================= */
/* 카멜커피 서촌점: 효자로 서쪽 2층 건물, 동쪽(효자로)으로 난 1층 유리 가게 앞. 겉모습은 게임 디자인(실제 외관 사진을 본뜨지 않음) */
const CS = (D.realMap && D.realMap.camelShift) || { dx: 0, dz: 0 }, SS = (D.realMap && D.realMap.saloShift) || { dx: 0, dz: 0 };   // 실측 서촌: 겉모습 묶음을 실제 자리로 민다(seochon-remap.js)
W.setOff(CS.dx, CS.dz);
{ const x1 = -74, x2 = -64.9, z1 = -116.4, z2 = -107.6, cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, w = x2 - x1, d = z2 - z1, fx = x2 + .03, WOOD = 0x4a3324, dz = IC.street.z - CS.dz;
  box(cx, 0, cz, w, 3.3, d, 0xcdbfa6); box(cx, 3.3, cz, w + .1, .16, d + .1, 0x8f8270); box(cx, 3.46, cz, w, 2.9, d, 0xe6dccb); box(cx, 6.36, cz, w + .3, .26, d + .3, 0x6b5844);
  box(fx, 0, cz, .1, .45, d - .4, 0x8f8676);                                   // 낮은 돌 턱
  [[z1 + .5, dz - .7], [dz + .7, z2 - .5]].forEach(a => { const c = (a[0] + a[1]) / 2, l = a[1] - a[0]; box(fx + .02, .45, c, .06, 2.3, l, C.glass); box(fx + .05, 2.75, c, .1, .1, l, WOOD); box(fx + .05, .45, c, .1, .08, l, WOOD);
    for (let z = a[0]; z <= a[1] + .01; z += l / 3) box(fx + .05, .45, z, .1, 2.4, .08, WOOD); });
  box(fx + .02, 0, dz, .08, 2.25, 1.15, WOOD); box(fx + .05, .25, dz, .04, 1.7, .9, 0x6b4a32); box(fx + .07, 1.0, dz - .32, .04, .2, .04, 0xc9a24a);   // 나무 문
  [-2.6, 0, 2.6].forEach(u => { box(fx, 4.1, cz + u, .08, 1.4, 1.5, 0x5d6a6e); box(fx + .03, 4.05, cz + u, .1, .08, 1.6, WOOD); });   // 2층 창
  W.sign(SG, IC.name, fx + .06, 3.0, cz, 'E', { w: 3.4, h: .5, bg: 0x3b2a20, fg: 0xf1e3c4, border: true });
  W.sign(SG, '게임 속 음료 체험 · 실제 주문 아님', fx + .08, 2.48, dz + 2.0, 'E', { w: 2.3, h: .26, bg: 0xf4ecd8, fg: 0x3b2a20 });
  /* 길 위아래에서 읽히는 돌출 간판(양면). 모양은 게임 디자인 */
  box(fx + .35, 3.75, z2 - .9, .7, .05, .05, WOOD);
  ['S', 'N'].forEach((f, i) => W.sign(SG, '카멜커피', fx + .7, 3.45, z2 - .9 + (i ? -.03 : .03), f, { w: 1.1, h: .4, bg: 0x3b2a20, fg: 0xf1e3c4, border: true }));
}
W.setOff(0, 0);
/* 자하문로10길: 효자로에서 서쪽으로 든 골목. 게임은 앞 17칸만, 끝은 낮은 담과 안내(실측 서촌에서는 골목이 끝까지 있어 쓰지 않는다) */
const AL = D.walk.find(r => r.id === 'zh10');
if (AL) {
  box(AL.x1 - .25, 0, (AL.z1 + AL.z2) / 2, .3, 1.4, AL.z2 - AL.z1 + 1.2, C.wall); box(AL.x1 - .25, 1.4, (AL.z1 + AL.z2) / 2, .5, .12, AL.z2 - AL.z1 + 1.4, C.tile);
  W.sign(SG, '골목 안쪽은 게임에 아직 없어요', AL.x1 - .08, 1.1, (AL.z1 + AL.z2) / 2, 'E', { w: 1.9, h: .26, bg: 0xf4ecd8, fg: 0x3b2a20 });
  box(-78, 0, AL.z1 - .2, 4.8, 1.2, .3, C.wall); box(-78, 1.2, AL.z1 - .2, 5, .12, .5, C.tile);   // 골목 북쪽 빈 자리의 낮은 담(한옥 서쪽)
  W.cyl(Z, -64.0, 0, AL.z1 - .6, .05, 3.2, 0x4a4f57, 8);
  W.sign(SG, '← 자하문로10길', -63.95, 2.85, AL.z1 - .6, 'E', { w: 2.0, h: .42, bg: 0x2f4b6e, fg: 0xfff3d6 });
  W.sign(SG, '살로몬 트레일런 서울', -63.95, 2.4, AL.z1 - .6, 'E', { w: 2.0, h: .34, bg: 0x2f5d50, fg: 0xfff3d6 });
}
/* 살로몬 트레일런 서울: 골목 남쪽 건물, 북쪽(골목)으로 난 유리 가게 앞. 로고 없이 글자 간판만 */
W.setOff(SS.dx, SS.dz);
{ const x1 = -80, x2 = -70.6, z1 = -124.2, z2 = -117.4, cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, w = x2 - x1, d = z2 - z1, fz = z1 - .03, dx = IS.street.x - SS.dx, WOOD = 0x9c7a55;
  box(cx, 0, cz, w, 3.4, d, 0xdedbd3); box(cx, 3.4, cz, w, 2.4, d, 0xc9c6bd); box(cx, 5.8, cz, w + .2, .22, d + .2, 0x5a5f66);
  [[x1 + .5, dx - .7], [dx + .7, x2 - .5]].forEach(a => { const c = (a[0] + a[1]) / 2, l = a[1] - a[0]; box(c, .35, fz - .02, l, 2.4, .06, C.glass); box(c, .3, fz - .05, l, .08, .1, 0x3a3f47); box(c, 2.75, fz - .05, l, .1, .1, 0x3a3f47);
    for (let u = .4; u < l - .2; u += .5) box(a[0] + u, .5, fz + .15, .4, 1.9, .03, (u * 10 | 0) % 2 ? 0xb8916a : 0xae8860);   // 유리 너머 나무 벽
    [.3, .8].forEach(k => box(a[0] + l * k, 1.0, fz + .3, .6, .05, .3, WOOD)); });
  box(dx, 0, fz - .02, 1.15, 2.3, .06, 0x3a3f47); box(dx, .1, fz - .05, .9, 2.0, .04, C.glass);   // 문
  [-2.8, 0, 2.8].forEach(u => box(cx + u, 3.9, fz - .02, 1.8, 1.2, .06, 0x5d6a6e));
  W.sign(SG, IS.name, cx, 3.05, fz - .08, 'N', { w: 3.8, h: .46, bg: 0x2b2f36, fg: 0xf3efe6, border: true });
  W.sign(SG, '게임 속 신어 보기 체험 · 재고 · 값 아님', dx + 2.4, 2.55, fz - .1, 'N', { w: 2.5, h: .26, bg: 0xf3efe6, fg: 0x2b2f36 });
  /* 효자로 쪽에서 골목을 보면 읽히는 돌출 간판(양면) */
  box(x2 - .7, 3.55, fz - .3, .05, .05, .6, 0x3a3f47);
  ['E', 'W'].forEach((f, i) => W.sign(SG, '살로몬 트레일런', x2 - .7 + (i ? -.03 : .03), 3.25, fz - .62, f, { w: 1.5, h: .38, bg: 0x2b2f36, fg: 0xf3efe6, border: true }));
}
W.setOff(0, 0);
{ const m = W.flushZone(Z); if (m) OUT.add(m); }

/* ================= 카멜커피 서촌점: 음료 체험 ================= */
const DRINKS = [
  { id: 'camel', name: '카멜커피', cream: true, base: 0xc69a6b, top: 0xf4ead6 },
  { id: 'heritage', name: '헤리티지라떼', cream: true, base: 0xe9e0cc, top: 0x9a6a44 },
  { id: 'matcha', name: '카멜말차', cream: false, base: 0x8fae6a, top: 0xb7cc8e },
  { id: 'choco', name: '카멜초코', cream: false, base: 0x6b4430, top: 0x8a5a40 }
];
const DRINK_PRICE = 50, BREAD_PRICE = 30, BREAD = '바나나 브레드';
const dOf = id => DRINKS.find(k => k.id === id) || DRINKS[0];
const cxo = IC.origin.x, czo = IC.origin.z, ct = IC.counter;
/* 바리스타(연출용 인물) */
const BA = W.buildAvatar({ top: 0xe8dcc4, pants: 0x3a3f47, shoe: 0x2a2320, hair: 0x2a2320, lite: true, apron: 0x5a3e2a });
BA.root.position.set(cxo + IC.barista.x, 0, czo + IC.barista.z); BA.root.rotation.y = IC.barista.h; RC.g.add(BA.root);
const bs = { speed: 0, phase: 0, gait: 0, time: 0, reachL: 0, reachR: 0, bow: 0, look: 0, headY: 0, wave: 0 };
/* 잔(계산대 → 쟁반 → 창가 바), 빵 접시 */
function cupSet() {
  const g = new THREE.Group();
  W.part(g, W.uCyl, 0xf4efe4, 0, .055, 0, .05, .11, .05); W.part(g, W.uCyl, 0xece6da, 0, .002, 0, .075, .01, .075);   // 잔과 받침
  const drink = W.part(g, W.uCyl, 0xc69a6b, 0, .1, 0, .043, .012, .043), cream = W.part(g, W.uCyl, 0xf4ead6, 0, .108, 0, .044, .01, .044);
  W.part(g, W.uBox, 0xf4efe4, .055, .06, 0, .02, .04, .012);
  return { g, drink, cream };
}
function breadSet() { const g = new THREE.Group(); W.part(g, W.uCyl, 0xece6da, 0, .004, 0, .09, .01, .09); const b = [0, 1, 2].map(i => W.part(g, W.uBox, 0xb07a3e, (i - 1) * .045, .03, 0, .04, .045, .075)); return { g, b }; }
const cc = cupSet(), cb = breadSet(); RC.g.add(cc.g); RC.g.add(cb.g); cc.g.visible = cb.g.visible = false;
const handCup = cupSet(); handCup.g.position.set(0, -.39, .06); handCup.g.visible = false; G.avatar.armL.add(handCup.g);   // 창가(서쪽)를 보고 앉으면 카메라 쪽 손이 왼손
const trayG = new THREE.Group(); trayG.position.set(0, .02, .02); trayG.visible = false; G.avatar.anchor.add(trayG);
W.part(trayG, W.uBox, 0x5a3e2a, 0, 0, 0, .36, .018, .26);
const tCup = cupSet(), tBread = breadSet(); tCup.g.position.set(-.07, .01, 0); tBread.g.position.set(.09, .01, 0); trayG.add(tCup.g); trayG.add(tBread.g);
const onCounter = () => { cc.g.position.set(cxo + ct.x - .1, .98, czo + ct.z + .25); cb.g.position.set(cxo + ct.x + .35, .98, czo + ct.z + .2); };
let cafe = { step: 'idle', menu: false, sel: 'camel', bread: false, t: 0, cream: 0, sips: 0, bites: 0, seat: null };
function paint(set, k, lvl) { set.drink.material.color.setHex(k.base); set.cream.material.color.setHex(k.top); set.cream.visible = !k.cream || cafe.cream > 0 || lvl === 'full'; set.cream.scale.y = k.cream ? Math.max(.4, Math.min(3, cafe.cream)) : 1; }
function syncCafe() {
  const o = S.camelOrder, k = o ? dOf(o.drink) : null, st = cafe.step;
  cc.g.visible = !!o && (st === 'brew' ? cafe.t > 1.6 : st === 'cream' || st === 'ready');
  cb.g.visible = !!o && o.bread && (st === 'cream' || st === 'ready' || (st === 'brew' && cafe.t > 1.0));
  trayG.visible = st === 'carry'; tBread.g.visible = !!o && o.bread;
  if (k) { paint(cc, k); paint(tCup, k); paint(handCup, k); }
  const lv = Math.max(.15, 1 - cafe.sips / 3); [cc, tCup, handCup].forEach(s => { s.drink.position.y = .02 + .08 * lv; s.cream.position.y = .028 + .08 * lv; });
  [cb, tBread].forEach(s => s.b.forEach((m, i) => { m.visible = i >= cafe.bites; }));
  if (st === 'table' || st === 'done') {
    const s = cafe.seat, bx = s.x - .6; cc.g.visible = st === 'table'; cc.g.position.set(bx, .97, s.z - .12); cb.g.visible = st === 'table' && !!o && o.bread; cb.g.position.set(bx, .97, s.z + .16);
  } else onCounter();
}
onCounter();
if (S.camelOrder) { cafe.step = 'ready'; cafe.sel = S.camelOrder.drink; cafe.cream = dOf(S.camelOrder.drink).cream ? 3 : 0; }   // 계산한 음료는 다시 들어와도 계산대에 있다
syncCafe();
function pay() {
  if (cafe.step !== 'idle') return; const k = dOf(cafe.sel), sum = DRINK_PRICE + (cafe.bread ? BREAD_PRICE : 0);
  const id = 'camel-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), r = G.charge(id, sum);
  if (r === 'short') { G.hint(G.shortMsg(sum, k.name + (cafe.bread ? ' · ' + BREAD : '')), 5200); return; } if (r !== 'ok') return;
  S.camelOrder = { id: id, drink: k.id, bread: cafe.bread }; G.coinDelta('-' + sum); G.sfx.coin(); G.saveNow();
  cafe.menu = false; cafe.bread = false; cafe.step = 'brew'; cafe.t = 0; cafe.cream = 0; cafe.sips = 0; cafe.bites = 0; syncCafe(); G.renderCtx();
  G.say(() => G.headPos(BA), k.name + ' 금방 만들어 드릴게요', 2000);
}
function pour() { if (cafe.step !== 'cream') return; cafe.cream++; P.pick = 1; G.sfx.cup(); syncCafe();
  if (cafe.cream >= 3) { cafe.step = 'ready'; G.hint('크림을 얇게 올렸어요. ‘쟁반 들기’를 눌러 창가로 가요', 3800); } G.renderCtx(); }
function lift() { if (cafe.step !== 'ready') return; cafe.step = 'carry'; G.sfx.tray(); syncCafe(); G.hint('쟁반을 들었어요. 창가 자리를 눌러 앉아요', 3800); G.renderCtx(); }
function finish() {
  cafe.step = 'done'; S.camelOrder = null; G.saveNow(); syncCafe(); G.sfx.pop(); G.emit('camelDone');
  G.hint('다 마셨어요. 문으로 나가면 들어왔던 효자로 문 앞이에요', 4800); G.renderCtx();
}
function sip() {
  if (cafe.step !== 'table' || P.eat > 0 || cafe.sips >= 3) return;
  P.eat = 1; P.eatHit = false; P.eatKind = 'cup'; P.eatLeft = true; P.eatCup = ''; P.eatFood = null; G.sfx.cup(); G.hideHint();
  P.eatFn = () => { cafe.sips++; syncCafe(); G.renderCtx(); if (cafe.sips >= 3 && (!S.camelOrder || !S.camelOrder.bread || cafe.bites >= 3)) finish(); };
}
function bite() {
  if (cafe.step !== 'table' || P.eat > 0 || cafe.bites >= 3) return;
  P.eat = 1; P.eatHit = false; P.eatKind = 'tray'; P.eatLeft = true; P.eatFood = null; G.sfx.eat(); G.hideHint();
  P.eatFn = () => { cafe.bites++; syncCafe(); G.renderCtx(); if (cafe.bites >= 3 && cafe.sips >= 3) finish(); };
}
const inCafe = () => G.indoor() === 'camelcoffee';
const prevCarry = hooks.carry;
hooks.carry = () => (prevCarry ? prevCarry() : false) || (cafe.step === 'carry' && inCafe());
G.addThing({ id: 'camel:counter', room: 'camelcoffee', label: '계산대 · 주문', aria: '카멜커피 계산대에서 음료 고르기', x: cxo + ct.x, z: czo + ct.z, ringY: .03, ringR: .001, hitY: 1.0, hit: [2.6, 1.9, 1.2], labelY: 1.85,
  ax: cxo + ct.ax, az: czo + ct.az, ah: PI, enabled: () => true,
  act: () => { if (cafe.step === 'idle' || cafe.step === 'done') { if (cafe.step === 'done') cafe.step = 'idle'; cafe.menu = true; syncCafe(); G.renderCtx(); }
    else if (cafe.step === 'ready') lift(); else G.renderCtx(); } });
hooks.ctx.push(ctx => {
  if (!inCafe()) return false; const st = cafe.step, k = dOf(cafe.sel);
  const what = t => { const w = el('span', 'what wide'); w.appendChild(el('b', '', IC.name + ' · ')); w.appendChild(document.createTextNode(t)); ctx.appendChild(w); };
  if (st === 'idle' && cafe.menu) {
    what('음료 하나를 골라요 · 게임 엽전, 실제 주문 아님');
    DRINKS.forEach(d => ctx.appendChild(btn(d.id === cafe.sel ? 'go' : 'sub', (d.id === cafe.sel ? '✓ ' : '') + d.name, () => { cafe.sel = d.id; G.renderCtx(); })));
    ctx.appendChild(btn('sub', (cafe.bread ? '✓ ' : '+ ') + BREAD + ' ' + BREAD_PRICE + '냥', () => { cafe.bread = !cafe.bread; G.renderCtx(); }));
    ctx.appendChild(btn('go', (DRINK_PRICE + (cafe.bread ? BREAD_PRICE : 0)) + '냥 계산', pay)); ctx.appendChild(btn('sub', '닫기', () => { cafe.menu = false; G.renderCtx(); })); return true;
  }
  if (st === 'brew') { what(k.name + '을(를) 만드는 중이에요'); return true; }
  if (st === 'cream') { what('크림을 얇게 올려요 ' + cafe.cream + '/3'); ctx.appendChild(btn('go', '크림 붓기', pour)); return true; }
  if (st === 'ready') { what(k.name + (S.camelOrder && S.camelOrder.bread ? ' · ' + BREAD : '') + ' 나왔어요'); ctx.appendChild(btn('go', '쟁반 들기', lift)); return true; }
  if (st === 'carry') { what('쟁반을 들고 있어요 · 창가 자리를 눌러 앉아요'); return true; }
  if (st === 'table' && P.mode === 'sit') {
    what('창가에서 한 모금씩 ' + cafe.sips + '/3' + (S.camelOrder && S.camelOrder.bread ? ' · 빵 ' + cafe.bites + '/3' : ''));
    if (cafe.sips < 3) ctx.appendChild(btn('go', '한 모금', sip));
    if (S.camelOrder && S.camelOrder.bread && cafe.bites < 3) ctx.appendChild(btn('go', '빵 한 입', bite));
    return true;
  }
  return false;
});
hooks.sat.push(seat => {
  if (seat.indoor !== 'camelcoffee') return false;
  if (cafe.step === 'carry') { cafe.step = 'table'; cafe.seat = seat; G.sfx.tray(); syncCafe(); G.hint('쟁반을 창가 바에 내려놨어요. ‘한 모금’을 눌러요', 3800); }
  else if (cafe.step === 'table' && cafe.seat !== seat) { cafe.seat = seat; syncCafe(); }
  else if (cafe.step === 'ready') G.hint('음료가 계산대에 나와 있어요. 일어나서 계산대의 ‘쟁반 들기’를 눌러 가져와요', 4400);
  else if (cafe.step === 'brew') G.hint('계산대에서 크림을 마저 올려요. 다 되면 쟁반을 들고 와요', 4000);
  else if (cafe.step !== 'table') G.hint('창가 자리예요. 계산대에서 음료를 고르면 여기로 가져와 마셔요', 4000);
  G.renderCtx(); return true;
});
hooks.place.push(id => {
  if (id === 'camelcoffee') { setTimeout(() => { if (inCafe() && cafe.step === 'idle') G.say(() => G.headPos(BA), '어서 오세요 · 계산대에서 골라요', 2600); }, 500); return; }
  if (cafe.menu) cafe.menu = false;
  if (cafe.step === 'carry' || cafe.step === 'table') { cafe.step = 'ready'; cafe.seat = null; syncCafe(); G.hint('마시던 음료는 계산대에 맡겨 뒀어요. 다시 들어오면 이어서 마셔요', 4200); }
  else if (cafe.step === 'done') { cafe.step = 'idle'; syncCafe(); }
});

/* ================= 살로몬 트레일런 서울: 신어 보기와 게임 트레일 ================= */
/* 모델 이름은 공식몰(salomon.co.kr) 베스트 목록에서 확인한 네 개(2026-12-10). 아래 특징은 '게임 모형'의 차이이고, 확인 안 된 사양은 '확인 중' */
const MODELS = [
  { id: 'xt6', name: 'XT-6', lace: 'quick', sole: 'lug', wide: 1, upper: 0x3b4048, trim: 0x8a929c, soleC: 0x2a2d33,
    info: ['끈: 당겨 조이는 빠른 끈', '밑창: 두툼한 돌기 밑창', '모양: 보통 폭'] },
  { id: 'xt6gtx', name: 'XT-6 GTX', lace: 'quick', sole: 'lug', wide: 1, collar: true, upper: 0x2c3a33, trim: 0x6f7d6a, soleC: 0x23262b,
    info: ['끈: 당겨 조이는 빠른 끈', '밑창: 두툼한 돌기 밑창', '모양: 발목 둘레를 감싼 짙은 겉감(이름의 GTX 표기)'] },
  { id: 'xapro', name: 'XA 프로 3D', lace: 'quick', sole: 'firm', wide: 1, cage: true, upper: 0x5a6470, trim: 0xd8d2c4, soleC: 0x3a3f47,
    info: ['끈: 당겨 조이는 빠른 끈', '밑창: 단단한 밑창', '모양: 옆면을 감싸는 뼈대 선'] },
  /* 2026-12-10 공식몰 베스트 목록(신발 중 XT-6 GTX 다음)의 XT-위스퍼 GTX로 바꿈. 제네시스 2 와이드는 베스트 목록에 없음 */
  { id: 'xtwgtx', name: 'XT-위스퍼 GTX', lace: 'quick', sole: 'firm', wide: .95, collar: true, upper: 0xb9b4a8, trim: 0x8a8578, soleC: 0x4a4740,
    info: ['끈: 당겨 조이는 빠른 끈', '밑창: 얇고 단단한 밑창', '모양: 낮고 날렵한 모양(이름의 GTX 표기)'] }
];
function salShoe(parent, k, y, z) {
  const g = new THREE.Group(); g.position.set(0, y, z); parent.add(g); const sx = k.wide;
  W.part(g, W.uBox, k.soleC, 0, k.sole === 'lug' ? -.058 : -.052, .005, .15 * sx, k.sole === 'lug' ? .05 : .04, .29);
  if (k.sole === 'lug') [-.1, -.04, .02, .08].forEach(o => W.part(g, W.uBox, 0x1c1e22, 0, -.088, o, .14 * sx, .014, .03));
  W.part(g, W.uSphLo, k.upper, 0, .005, 0, .086 * sx, .068, .134); W.part(g, W.uSphLo, k.trim, 0, -.012, .108, .07 * sx, .04, .045);   // 앞코 덧댐
  if (k.lace === 'quick') { [-.02, .03].forEach((o, i) => { const m = W.part(g, W.uBox, 0xe9e4d8, 0, .066, o, .1 * sx, .006, .006); m.rotation.y = i ? .5 : -.5; }); W.part(g, W.uBox, 0x23262b, 0, .07, -.05, .02, .012, .03); }
  else [-.035, .005, .045].forEach(o => W.part(g, W.uBox, 0xe9e4d8, 0, .066, o, .1 * sx, .01, .014));
  if (k.cage) [-1, 1].forEach(s => { const m = W.part(g, W.uBox, k.trim, s * .08 * sx, .015, .01, .006, .05, .16); m.rotation.x = .5; });
  if (k.collar) W.part(g, W.uCyl, 0x1d2420, 0, .05, -.06, .07, .03, .06);
  return g;
}
const sxo = IS.origin.x, szo = IS.origin.z, legs = [G.avatar.legL, G.avatar.legR];
const worn = {}; MODELS.forEach(k => { worn[k.id] = legs.map(l => { const g = salShoe(l, k, -.3, .035); g.visible = false; return g; }); });
MODELS.forEach((k, i) => {
  const p = IS.shelf[i], px = sxo + p.x, pz = szo + p.z, pair = new THREE.Group(); pair.position.set(px, .98, pz); RS.g.add(pair);
  [-.12, .12].forEach(o => { const g = salShoe(pair, k, 0, 0); g.position.x = o; g.rotation.y = o < 0 ? .3 : -.3; g.scale.setScalar(1.3); });
  W.sign(RS.g, k.name, px, .55, pz + .27, 'S', { w: Math.max(.7, .2 + k.name.length * .11), h: .2, bg: 0xf3efe6, fg: 0x2b2f36 });
  k.thing = G.addThing({ id: 'sal:' + k.id, room: 'salomontr', label: k.name, aria: k.name + ' 게임 모형 보기', x: px, z: pz, ringY: .93, ringR: .34, hitY: 1.1, hit: [.85, .6, .7], labelY: 1.55,
    ax: px, az: szo - 7.5, ah: PI, enabled: () => true, act: () => look(k) });
});
const CL = IS.clerk, CA = W.buildAvatar({ top: 0x3a3f47, pants: 0x23262b, shoe: 0x2b2f36, hair: 0x2a2320, lite: true, bun: true });
CA.root.position.set(sxo + CL.x, 0, szo + CL.z); CA.root.rotation.y = CL.h; RS.g.add(CA.root); W.poseAvatar(CA, { speed: 0, phase: 0, time: 0, reachL: 0, reachR: 0 });
D.blocks.push({ id: 'salclerk', x1: sxo + CL.x - .35, x2: sxo + CL.x + .35, z1: szo + CL.z - .3, z2: szo + CL.z + .3 });
const GROUND = { wood: ['나무 데크', '발밑이 단단하고 고르게 울려요'], soil: ['흙길', '밑창 돌기가 흙을 붙잡는 느낌이에요(게임 연출)'], stone: ['돌담 옆 돌길', '돌 사이를 천천히 디뎌요'] };
let seeK = null, trial = null, trail = null, saved = null;
const modelOf = id => MODELS.find(k => k.id === id);
function look(k) { seeK = k; G.sfx.tray(); G.renderCtx(); }
function wear(k) {
  if (!saved) saved = legs.map(l => l.children.map(m => [m, m.visible]));   // 신던 신발(기본 · 받은 신발)을 적어 두고 가린다
  legs.forEach((l, i) => l.children.forEach(m => { if (Object.keys(worn).some(id => worn[id][i] === m)) return; if (m !== l.children[0]) m.visible = false; }));
  MODELS.forEach(m => worn[m.id].forEach(g => { g.visible = m.id === k.id; }));
  trial = k.id; seeK = null; P.pick = 1; G.sfx.tray(); G.hint(k.name + ' 모형을 신었어요. ‘트레일 걸어 보기’로 나무 · 흙 · 돌을 밟아 봐요', 4200); G.renderCtx();
}
function takeOff(msg) {
  if (!trial) return; trial = null; trail = null;
  MODELS.forEach(m => worn[m.id].forEach(g => { g.visible = false; }));
  if (saved) saved.forEach(list => list.forEach(a => { a[0].visible = a[1]; })); saved = null;
  if (msg) G.hint(msg, 3600); G.renderCtx();
}
function walkTrail() {
  if (!trial || P.mode !== 'free') return; const k = modelOf(trial), back = MODELS.indexOf(k);
  const w = p => ({ x: sxo + p.x, z: szo + p.z }), pts = [w({ x: .2, z: -4.6 }), w({ x: .6, z: -1.3 })].concat(IS.trail.map(w));   // 가운데 통로로 입구 쪽까지 간 뒤 트레일 시작
  pts.push({ x: sxo + IS.shelf[back].x, z: szo - 7.5 });
  P.path = pts; P.pending = null; P.pathRun = false; P.pace = 0; P.auto = false;
  trail = { at: '', n: pts.length, done: false, on: false, start: w(IS.trail[0]), end: pts[pts.length - 1] }; G.renderCtx();
}
hooks.manual.push(why => { if (trail && !trail.done && why !== 'trail') { trail = null; G.renderCtx(); } });
hooks.ctx.push(ctx => {
  if (G.indoor() !== 'salomontr') return false;
  const what = (b, t) => { const w = el('span', 'what wide'); w.appendChild(el('b', '', b + ' · ')); w.appendChild(document.createTextNode(t)); ctx.appendChild(w); };
  if (trail && !trail.done) { what(trial ? modelOf(trial).name : IS.name, ['wood', 'soil', 'stone'].map(gk => (trail.at === gk ? '▶ ' : '') + GROUND[gk][0]).join(' → '));
    ctx.appendChild(btn('sub', '멈추기', () => { G.stopAuto('trail-stop'); trail = null; G.renderCtx(); })); return true; }
  if (seeK) { what(seeK.name, seeK.info.join(' · ') + ' · 게임 모형 기준');
    ctx.appendChild(btn('go', trial === seeK.id ? '신는 중' : '신어 보기', () => wear(seeK))); ctx.appendChild(btn('sub', '닫기', () => { seeK = null; G.renderCtx(); })); return true; }
  if (trial) { what(modelOf(trial).name, '게임 모형을 신는 중이에요');
    ctx.appendChild(btn('go', '트레일 걸어 보기', walkTrail)); ctx.appendChild(btn('sub', '벗기', () => takeOff('선반에 다시 올려놨어요'))); return true; }
  return false;
});
hooks.place.push(id => {
  if (id === 'salomontr') { setTimeout(() => { if (G.indoor() === 'salomontr') G.say(() => G.headPos(CA), '선반의 신발을 눌러 비교해 봐요 · 게임 모형이에요', 3200); }, 500); return; }
  seeK = null; if (trial) takeOff('신어 보던 모형은 매장에 두고 나왔어요');
});

/* ================= 매 프레임 ================= */
hooks.update.push(dt => {
  SG.visible = Math.hypot(P.x + 66, P.z + 117) < 75;
  /* 카멜: 바리스타가 내리는 동안 팔을 뻗고, 다 되면 크림 단계 */
  if (cafe.step === 'brew') { cafe.t += dt; const was = cc.g.visible; syncCafe();
    if (cafe.t > 2.4) { const k = dOf(S.camelOrder && S.camelOrder.drink); cafe.step = k.cream ? 'cream' : 'ready'; syncCafe(); G.sfx.pop();
      if (inCafe()) { G.say(() => G.headPos(BA), k.cream ? '크림은 직접 올려 보세요' : '나왔어요', 2000); G.hint(k.cream ? '‘크림 붓기’를 세 번 눌러 얇게 올려요' : '‘쟁반 들기’를 눌러 창가로 가요', 3800); }
      G.renderCtx(); } else if (cc.g.visible !== was) G.renderCtx(); }
  if (inCafe()) {
    bs.time += dt; bs.reachR = bs.look = bs.bow = 0;
    if (cafe.step === 'brew') { bs.reachR = .5 + .3 * Math.sin(cafe.t * 5); bs.look = .25; } else bs.headY = Math.sin(bs.time * .5) * .2;
    W.poseAvatar(BA, bs);
    const up = P.eat > 0 && P.eatKind === 'cup' && cafe.step === 'table'; handCup.g.visible = up && (1 - P.eat) > .2 && (1 - P.eat) < .92; if (cafe.step === 'table') cc.g.visible = !handCup.g.visible;
  } else handCup.g.visible = false;
  /* 살로몬: 트레일 위에서 밟는 땅 */
  if (trail && !trail.done && G.indoor() === 'salomontr') {
    if (!trail.on && Math.hypot(P.x - trail.start.x, P.z - trail.start.z) < .45) trail.on = true;   // 트레일 첫 디딤에 닿은 뒤부터 땅을 센다
    const lx = P.x - sxo, lz = P.z - szo, gk = !trail.on ? '' : lx > 1.3 ? (lz > -3.9 ? 'wood' : lz > -5.8 ? 'soil' : 'stone') : trail.at;
    if (gk && gk !== trail.at) { trail.at = gk; G.hint(GROUND[gk][0] + ' · ' + GROUND[gk][1], 2600); G.renderCtx(); }
    if (!P.path.length && P.mode === 'free') { const e = trail.end, ok = Math.hypot(P.x - e.x, P.z - e.z) < .6; trail = null;   // 방향키로 끊었으면 조용히 끝낸다
      if (ok) G.hint('트레일 끝 · 신발 차이는 게임 모형 기준이에요. 다른 모델도 눌러 비교해 봐요', 4600); G.renderCtx(); }
  }
});

api.realShops = {
  cafe: () => ({ step: cafe.step, sel: cafe.sel, bread: cafe.bread, cream: cafe.cream, sips: cafe.sips, bites: cafe.bites, order: S.camelOrder ? Object.assign({}, S.camelOrder) : null, tray: trayG.visible, onBar: cafe.step === 'table' && cc.g.visible }),
  shoes: () => ({ see: seeK && seeK.id, trial, trail: trail ? Object.assign({}, trail) : null, worn: trial ? worn[trial].every(g => g.visible) : false, base: legs.map(l => l.children[1].visible) }),
  models: MODELS.map(k => k.id)
};
});
})();
