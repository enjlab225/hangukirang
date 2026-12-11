/* 한국이랑 · 서촌이랑 거리 사람들(2026-12-10 대표: "큰 대로변에 사람이 없으니 무서워. 관광객 둘셋, 주변 직장인들, 조계사는 줄 서 있는 사람들로")
   - 큰 길 보도 가장자리를 걷는 사람들: 관광객 무리(모자 · 배낭 · 카메라, 가끔 멈춰 사진), 직장인(셔츠 · 넥타이 · 커피, 사원증)
     사직로 · 율곡로(광화문 앞), 세종대로(광장 남쪽 서쪽 보도), 교보생명빌딩 앞, 새문안로
   - 조계사 일주문 앞(우정국로 서쪽 보도): 줄 서 있는 사람들. 길 가장자리에 한 줄로 서서 길 가운데는 비워 둔다
   모두 지어낸 연출용 인물(실존 인물 아님). 길찾기 · 걷는 길에는 영향이 없고, 내 아바타는 game.js pushPeople로 비켜 간다.
   갤럭시 성능: 110m 안에 있을 때만 보이고 움직인다(그 너머는 안개 속이라 작게만 보인다) */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, W = G.W, P = G.P, clamp = G.clamp;
const R = G.D.realMap; if (!R || !R.on) { api.streetFolk = { on: false }; return; }
const root = new THREE.Group(); G.outG.add(root);
const SHOW = 110, SHOW2 = SHOW * SHOW;   // 2026-12-10 대표 "사람들 갑자기 나타나지 않기": 안개가 짙어지기 시작하는 거리(130m) 가까이서 켠다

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

/* ---------- 궁 안 한복 관광객(2026-12-10 대표: 경복궁 · 덕수궁 안에 한복 입은 사람들 바글바글, 몇 명은 카메라, 동양 · 서양 사람 섞어서) ----------
   생김새는 피부색과 머리색만 다양하게(과장된 생김새 없음). 한복은 게임 속 한복 대여 옷(data.js outfits)과 같은 짜임에 색만 바꿨다.
   마당 안에서 아무 데나 골라 천천히 걷고, 멈춰서 둘러보거나 사진을 찍는다. 둘씩 온 사람은 한 명이 찍고 한 명이 손을 흔든다 */
const SKIN = [0xf6d7bd, 0xeec3a0, 0xe0ac84, 0xc68e63, 0x9c6a48, 0x6e4a33, 0xf3dcc8];
const HAIR = [0x2a2320, 0x2a2320, 0x3a2a22, 0x5a3a2a, 0x8c6a4a, 0xd8b46a, 0xe6cf98, 0xa0522d, 0x8c8782, 0x2a2320];
const HB = [   // 저고리 · 치마나 바지 · 고름
  { top: 0xf6dfe6, pants: 0xc8456b, tie: 0x8a2f4b, skirt: 0xc8456b }, { top: 0xf4edd2, pants: 0x2f4b7c, tie: 0xc8456b, skirt: 0x2f4b7c },
  { top: 0xfff3d6, pants: 0x526454, tie: 0x9d5144, skirt: 0x526454 }, { top: 0xe9d8f0, pants: 0x6b4d8a, tie: 0xdba85f, skirt: 0x6b4d8a },
  { top: 0xf4c542, pants: 0xd63a52, tie: 0x2f4b7c, skirt: 0xd63a52, saek: [0xd63a52, 0xf4c542, 0x4fa36a, 0x3f73c4, 0xef8fb3] },
  { top: 0x8fbcae, pants: 0x34507a, tie: 0x2c3e66 }, { top: 0x5b6fa8, pants: 0xe9dcc0, tie: 0x2f3f66 }, { top: 0xc79a4b, pants: 0xf1e6cc, tie: 0x9d5144 },
  { top: 0xdfe8f0, pants: 0x9d5144, tie: 0x9d5144, skirt: 0x9d5144 }, { top: 0x3f6aa8, pants: 0xf1e6cc, tie: 0xdba85f }
];
let pseed = 7; const prnd = () => (pseed = (pseed * 16807) % 2147483647) / 2147483647;
/* 마당(걷는 길 칸 id)과 사람 수. 칸은 data.js walk(경복궁 p*, 덕수궁 dsg*) */
const YARDS = [['p2a', 6], ['p2b', 5], ['p3', 13], ['p4', 6], ['p6', 5], ['dsg0b', 7], ['dsg2', 10], ['dsg3', 6], ['dsg4', 4]];
const WALK = G.D.walk || [], tourists = [];
YARDS.forEach(y => { const r = WALK.find(w => w.id === y[0]); if (!r) return;
  for (let i = 0; i < y[1]; i++) {
    const hb = HB[Math.floor(prnd() * HB.length)], hair = HAIR[Math.floor(prnd() * HAIR.length)];
    const A = W.buildAvatar({ top: hb.top, pants: hb.pants, shoe: 0xf7f3ea, hair, skin: SKIN[Math.floor(prnd() * SKIN.length)], lite: true, bun: prnd() < .35, collar: 0xf7f3ea, tie: hb.tie, cuff: hb.tie, skirt: hb.skirt || 0, saek: hb.saek || null });
    const cam = prnd() < .4; if (cam) W.part(A.armR, W.uBox, 0x23262b, 0, -.28, .07, .1, .08, .07);   // 카메라 · 휴대폰
    root.add(A.root);
    const pick = () => { for (let k = 0; k < 8; k++) { const x = r.x1 + .6 + prnd() * (r.x2 - r.x1 - 1.2), z = r.z1 + .6 + prnd() * (r.z2 - r.z1 - 1.2); if (G.inWalk(x, z)) return [x, z]; } return [(r.x1 + r.x2) / 2, (r.z1 + r.z2) / 2]; };
    const p0 = pick(), n = st(); n.time = prnd() * 9;
    tourists.push({ A, n, r, pick, cam, x: p0[0], z: p0[1], h: prnd() * 6.28, tx: p0[0], tz: p0[1], wait: prnd() * 5, snap: 0, wave: 0, mate: null, on: null, v: .55 + prnd() * .35, gateYard: y[0] === 'p2a' || y[0] === 'dsg0b', dsg: /^dsg/.test(y[0]) });
  } });
for (let i = 0; i + 1 < tourists.length; i += 4) if (tourists[i].r === tourists[i + 1].r && tourists[i].cam) { tourists[i].mate = tourists[i + 1]; tourists[i + 1].follow = tourists[i]; }   // 둘씩 온 사람
function stepTourist(t, dt) {
  const n = t.n; n.time += dt;
  if (t.follow) { const f = t.follow; if (f.snap > 0) { t.wait = Math.max(t.wait, .5); t.wave = Math.min(1, f.snap); } else t.wave = Math.max(0, t.wave - dt * 2);
    if (t.wait <= 0 && Math.hypot(t.tx - f.x, t.tz - f.z) > 2.2) { t.tx = f.x + 1.1; t.tz = f.z + .9; } }
  if (t.wait > 0) { t.wait -= dt; n.speed += (0 - n.speed) * Math.min(1, dt * 6);
    if (t.snap > 0) { t.snap -= dt; const m = t.mate; if (m) t.h += clamp(G.angDiff(Math.atan2(m.x - t.x, m.z - t.z), t.h), -dt * 3, dt * 3); } }
  else {
    const dx = t.tx - t.x, dz = t.tz - t.z, d = Math.hypot(dx, dz);
    if (d < .2) { t.wait = 2 + prnd() * 5; if (t.cam && prnd() < .6) { t.snap = Math.min(t.wait, 3); } if (!t.follow) { const q = t.pick(); t.tx = q[0]; t.tz = q[1]; } }
    else { const s = Math.min(d, t.v * dt), nx = t.x + dx / d * s, nz = t.z + dz / d * s; if (G.inWalk(nx, nz)) { t.x = nx; t.z = nz; } else { const q = t.pick(); t.tx = q[0]; t.tz = q[1]; }
      t.h += clamp(G.angDiff(Math.atan2(dx, dz), t.h), -dt * 4, dt * 4); n.speed += (t.v - n.speed) * Math.min(1, dt * 6); }
  }
  n.phase += n.speed * dt * 3.6; n.h = t.h;
  const sk = t.snap > 0 ? Math.min(1, t.snap * 2) : 0; n.reachR = sk; n.reachL = sk * .8; n.look = -.1 * sk; n.vsign = t.wave;   /* 2026-12-11 대표: 찍히는 사람은 손 흔들기 대신 V */ n.headY = t.wait > 0 && !sk ? Math.sin(n.time * .7) * .5 : 0;
  t.A.root.position.set(t.x, G.groundY(t.x, t.z), t.z); t.A.root.rotation.y = t.h; W.poseAvatar(t.A, n);
}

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
  /* 궁 안 사람은 궁 안에 있을 때(70m), 궁 밖에서는 문 바로 안 마당만(문 너머로 보이는 만큼). 담 너머 사람까지 그리면 광장 드로콜이 1,000을 넘는다 */
  const inP = out && G.inPalace(P.x, P.z), inD = out && P.x < -11 && P.x > -100 && P.z > 230 && P.z < 280;   // 경복궁 안 / 덕수궁 담 안
  tourists.forEach(t => { const d2 = (t.x - P.x) ** 2 + (t.z - P.z) ** 2, near = out && ((t.dsg ? inD : inP) ? d2 < 4900 : t.gateYard && d2 < 3600); if (near !== t.on) { t.on = near; t.A.root.visible = near; } if (near) stepTourist(t, dt); });
});
api.streetFolk = { on: true, groups, queue, tourists };
});
})();
