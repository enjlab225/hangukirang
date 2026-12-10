/* 한국이랑 · 서촌이랑 거리 사람들(2026-12-10 대표: "큰 대로변에 사람이 없으니 무서워. 관광객 둘셋, 주변 직장인들, 조계사는 줄 서 있는 사람들로")
   - 큰 길 보도 가장자리를 걷는 사람들: 관광객 무리(모자 · 배낭 · 카메라, 가끔 멈춰 사진), 직장인(셔츠 · 넥타이 · 커피, 사원증)
     사직로 · 율곡로(광화문 앞), 세종대로(광장 남쪽 서쪽 보도), 교보생명빌딩 앞, 새문안로
   - 조계사 일주문 앞(우정국로 서쪽 보도): 줄 서 있는 사람들. 길 가장자리에 한 줄로 서서 길 가운데는 비워 둔다
   모두 지어낸 연출용 인물(실존 인물 아님). 길찾기 · 걷는 길에는 영향이 없고, 내 아바타는 game.js pushPeople로 비켜 간다.
   갤럭시 성능: 가까이(약 45m) 있을 때만 보이고 움직인다(멀면 그리지 않는다) */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, W = G.W, P = G.P, clamp = G.clamp;
const R = G.D.realMap; if (!R || !R.on) { api.streetFolk = { on: false }; return; }
const root = new THREE.Group(); G.outG.add(root);
const SHOW = 45, SHOW2 = SHOW * SHOW;

/* 옷: 관광객은 밝은 겉옷 · 모자 · 배낭, 직장인은 셔츠(흰 · 하늘)나 짙은 겉옷에 넥타이 */
const TOUR = [
  { top: 0xe58a2a, pants: 0x3a4f6e, hair: 0xc9a46a, hat: 0xf2e3c2, pack: 0x2f5d50, cam: true },
  { top: 0x6fa8c7, pants: 0x4a4f57, hair: 0x2a2320, pack: 0xb5523d },
  { top: 0xd65b6b, pants: 0x2d3340, hair: 0x5a3a2a, hat: 0x353a38, phone: true },
  { top: 0x8fbf6a, pants: 0x5a5048, hair: 0xe0c48a, pack: 0x353a38, cam: true },
  { top: 0xf2d36b, pants: 0x3a3f47, hair: 0x2a2320, hat: 0xd65b6b }
];
const WORK = [
  { top: 0xf4f4f0, pants: 0x2d3340, hair: 0x2a2320, tie: 0x2f4b6e, cup: true, badge: true },
  { top: 0x353a40, pants: 0x2a2d33, hair: 0x2a2320, collar: 0xf4f4f0, tie: 0x9d5144, bag: true },
  { top: 0xcfe0ee, pants: 0x3a3f47, hair: 0x3a2a22, tie: 0x353a38, badge: true },
  { top: 0x5a5f66, pants: 0x2a2d33, hair: 0x2a2320, cup: true, bag: true },
  { top: 0xf4f4f0, pants: 0x4a4f57, hair: 0x4a3a30, bun: true, badge: true, cup: true },
  { top: 0x2f3a4a, pants: 0x23262b, hair: 0x2a2320, collar: 0xf4f4f0, tie: 0x526454 }
];
function person(c) {
  const A = W.buildAvatar({ top: c.top, pants: c.pants, shoe: c.shoe || 0x2a2320, hair: c.hair, lite: true, bun: !!c.bun, hat: c.hat || 0, collar: c.collar || 0, tie: c.tie || 0 });
  if (c.pack) { W.part(A.body, W.uBox, c.pack, 0, .6, -.19, .26, .34, .16); W.part(A.body, W.uBox, 0x2b2320, 0, .78, -.19, .2, .04, .14); }   // 배낭
  if (c.cam) W.part(A.body, W.uBox, 0x23262b, 0, .55, .2, .13, .09, .07);                                                                 // 목에 건 카메라
  if (c.badge) W.part(A.body, W.uBox, 0xf8f2e7, .06, .5, .19, .06, .08, .01);                                                              // 사원증(글자 없음)
  if (c.cup) W.part(A.armR, W.uCyl, 0xf8f2e7, 0, -.27, .05, .035, .09, .035);                                                              // 테이크아웃 커피
  if (c.phone) W.part(A.armR, W.uBox, 0x23262b, 0, -.28, .06, .07, .12, .015);
  if (c.bag) W.part(A.armL, W.uBox, 0x3a2a22, 0, -.36, .02, .06, .2, .26);                                                                 // 서류 가방
  root.add(A.root); return A;
}
const st = () => ({ speed: 0, phase: Math.random() * 6, gait: 0, time: Math.random() * 5, reachL: 0, reachR: 0, look: 0, headY: 0, bow: 0, h: 0 });

/* ---------- 걷는 사람들: 보도 가장자리 한 줄(a → b)을 오가고, 끝에서 잠깐 서서 돌아선다 ----------
   좌표는 실제 축척 지도(plaza-real.js 뒤) 그대로. 길 가운데를 막지 않게 각 길의 가장자리 쪽 선을 쓴다 */
const WALKS = [
  /* 사직로 · 율곡로: 광화문 앞 북쪽 보도(궁 담 쪽)와 남쪽 보도 */
  { who: [TOUR[0], TOUR[1], TOUR[2]], a: [-48, -.45], b: [62, -.45], v: 1.0, s: 20, photo: true },        // 관광객 셋
  { who: [WORK[0]], a: [-52, 7.55], b: [6, 7.55], v: 1.35, s: 5 },
  { who: [WORK[1]], a: [12, 7.55], b: [96, 7.55], v: 1.3, s: 60 },
  /* 세종대로(광장 남쪽 서쪽 보도): 담 쪽과 차도 쪽 */
  { who: [TOUR[3], TOUR[4]], a: [-11.5, 151], b: [-11.5, 287], v: .95, s: 30, photo: true },              // 관광객 둘
  { who: [WORK[2]], a: [-7.6, 284], b: [-7.6, 152], v: 1.4, s: 40 },
  { who: [WORK[3], WORK[4]], a: [-7.65, 160], b: [-7.65, 280], v: 1.25, s: 95 },                           // 점심 커피 들고 둘
  /* 교보생명빌딩 앞(세종대로 동쪽), 새문안로 */
  { who: [WORK[5]], a: [24.4, 112], b: [24.4, 140], v: 1.3, s: 8 },
  { who: [WORK[0]], a: [-100, 153.4], b: [-14, 153.4], v: 1.35, s: 50 }
];
const groups = WALKS.map(w => {
  const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz);
  return { w, L, ux: dx / L, uz: dz / L, s: w.s % L, dir: 1, pause: 0, snap: 0, h: Math.atan2(dx, dz), on: null,
    m: w.who.map((c, i) => ({ A: person(c), n: st(), back: i ? .9 + (i - 1) * .55 : 0, side: i === 0 ? 0 : (i % 2 ? .55 : -.5) })) };
});
function setVis(g, on) { if (g.on === on) return; g.on = on; g.m.forEach(m => { m.A.root.visible = on; }); }
function stepWalk(g, dt) {
  const w = g.w;
  if (g.pause > 0) { g.pause -= dt; if (g.pause <= 0 && g.turn) { g.dir = -g.dir; g.turn = false; } }
  else {
    g.s += g.dir * w.v * dt;
    if (g.s >= g.L || g.s <= 0) { g.s = clamp(g.s, 0, g.L); g.pause = 2.5 + Math.random() * 2; g.turn = true; }
    else if (w.photo && Math.random() < dt / 14) { g.pause = 3.2; g.snap = 3.2; }   // 가끔 멈춰 사진 한 장
  }
  if (g.snap > 0) g.snap -= dt;
  const moving = g.pause <= 0, fx = g.ux * g.dir, fz = g.uz * g.dir, th = Math.atan2(fx, fz);
  g.h += clamp(G.angDiff(g.turn && g.pause < 1.4 ? th + Math.PI : th, g.h), -dt * 3, dt * 3);
  const hx = Math.sin(g.h), hz = Math.cos(g.h);
  const cx = g.ux * g.s + w.a[0], cz = g.uz * g.s + w.a[1];
  return { moving, cx, cz, hx, hz };
}
function drawWalk(g, k, dt) {
  g.m.forEach((m, i) => {
    const n = m.n, x = k.cx - k.hx * m.back + k.hz * m.side, z = k.cz - k.hz * m.back - k.hx * m.side;
    n.speed += ((k.moving ? g.w.v : 0) - n.speed) * Math.min(1, dt * 6); n.phase += n.speed * dt * 3.6; n.time += dt; n.h = g.h;
    const snapK = g.snap > 0 && i === 0 ? Math.min(1, g.snap * 2, (3.2 - g.snap) * 3) : 0;   // 앞사람이 카메라를 눈높이로
    n.reachL = n.reachR = snapK; n.look = -.12 * snapK; n.headY = i && !k.moving ? Math.sin(n.time * .8 + i) * .5 : 0;
    m.A.root.position.set(x, G.groundY(x, z), z); m.A.root.rotation.y = g.h; W.poseAvatar(m.A, n);
  });
}

/* ---------- 조계사 일주문 앞 줄: 우정국로 서쪽 보도 가장자리, 일주문(남쪽)을 보고 선다 ---------- */
const QC = [TOUR[0], WORK[2], TOUR[2], { top: 0x9d5144, pants: 0x353a38, hair: 0x8c8782 }, TOUR[1], { top: 0xdba85f, pants: 0x4a4f57, hair: 0x2a2320, bun: true }, WORK[4], TOUR[3], { top: 0x526454, pants: 0x2d3340, hair: 0x5a3a2a, hat: 0xf8f2e7 }];
const gate = (R.jogyesa && R.jogyesa.gate) || { x: 71.9, z: 20 };
const queue = QC.map((c, i) => { const A = person(c), n = st(); n.x = gate.x + 1.12 + (i % 2 ? .08 : -.04); n.z = gate.z - 1.35 - i * 1.02; n.h = (i % 3 - 1) * .12; n.k = i;
  if (c.phone || i === 4) { n.phone = true; if (!c.phone) W.part(A.armR, W.uBox, 0x23262b, 0, -.28, .06, .07, .12, .015); }
  A.root.position.set(n.x, G.groundY(n.x, n.z), n.z); A.root.rotation.y = n.h; W.poseAvatar(A, n); return { A, n }; });
let qOn = null;

G.hooks.update.push(dt => {
  const out = !G.indoor();
  groups.forEach(g => {
    const k = stepWalk(g, dt);
    const near = out && (k.cx - P.x) ** 2 + (k.cz - P.z) ** 2 < SHOW2; setVis(g, near);
    if (near) drawWalk(g, k, dt);
  });
  const qn = out && (gate.x - P.x) ** 2 + (gate.z - 5 - P.z) ** 2 < SHOW2;
  if (qn !== qOn) { qOn = qn; queue.forEach(q => { q.A.root.visible = qn; }); }
  if (qn) queue.forEach(q => { const n = q.n; n.time += dt;   // 서서 기다리는 몸짓: 두리번, 휴대폰 보기, 앞사람 쪽 보기
    n.headY = Math.sin(n.time * .45 + n.k * 1.7) * .35; n.reachR = n.phone ? .55 : 0; n.look = n.phone ? .35 : 0; W.poseAvatar(q.A, n); });
});
api.streetFolk = { on: true, groups, queue };
});
})();
