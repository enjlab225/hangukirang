/* 한국이랑 · 서촌이랑 동네 기능 27: 막혀 있던 길 끝을 실제 지도처럼 잇는다(data.js realMap.links).
   - 자하문로 북쪽 끝 → 창성동 골목 → 효자로(경복궁 서쪽 담, 영추문 · 보안여관) → 분수대 광장 · 청와대 정문 → 청와대로(신무문) → 삼청로(동쪽 담, 건춘문 · 국립현대미술관) → 율곡로
     궁을 한 바퀴 도는 길. 1칸은 궁 안과 같은 약 4.5m
   - 감고당길 · 북촌로를 정독도서관 앞까지 늘리고, 북촌로5가길 · 5길, 계동길(북촌문화센터), 가회동 한옥길
   - 체부동 골목(세종마을 음식문화거리 ↔ 통인시장 공동 식탁 마당), 이상의 집 · 홍종문 가옥
   - 옥인길을 실제 비율만큼 늘려 수성동계곡까지(world.js가 계곡 묶음을 서쪽으로 민다), 옥인1길(박노수미술관 · 상촌재)
   실제 장소는 겉모습과 이름만(안에는 못 들어간다). 누르면 한 줄 설명 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, C = W.C, R = D.realMap, LK = R && R.on && R.links;
if (!LK) { api.links = { on: false }; return; }
const Z = 'lk27', OUT = G.outG, PI = Math.PI;
const GREY = 0x4a4f57, ALLEY = 0xd3ccbc, WALK = 0xc9c4b8, INK = 0x2f4b6e, HANJI = 0xfff3d6, PINE = 0x2f5d50;
const box = (x, y, z, sx, sy, sz, col) => W.box(Z, x, y, z, sx, sy, sz, col);
const wk = id => D.walk.find(r => r.id === id);
const floor = (r, col, h) => box((r.x1 + r.x2) / 2, -.2, (r.z1 + r.z2) / 2, r.x2 - r.x1 + .3, h || .212, r.z2 - r.z1 + .3, col);
const post = (x, z, h) => W.cyl(Z, x, 0, z, .05, h || 3.4, GREY, 8);
/* 길 안내 표지: 기둥 하나에 두 줄까지. face는 읽는 사람이 서 있는 쪽 */
function guide(x, z, face, lines) {
  post(x, z, 3.5);
  lines.forEach((l, i) => W.sign(OUT, l[0], x + (face === 'E' ? .05 : face === 'W' ? -.05 : 0), 3.1 - i * .5, z + (face === 'S' ? .05 : face === 'N' ? -.05 : 0), face, { w: Math.max(2.0, .45 + l[0].length * .2), h: .44, bg: l[1] || INK, fg: HANJI }));
}
function hanok(x, z, w, d, alongZ, h) {
  h = h || 2.1; box(x, 0, z, w, h, d, C.plaster); box(x, 0, z, w + .06, .5, d + .06, C.wallBase);
  W.ridge(Z, x, h, z, (alongZ ? d : w) + .9, 1.05, (alongZ ? w : d) + .9, .82, C.tile, alongZ ? PI / 2 : 0);
}
/* 예전 축소판 자리를 채우던 한옥(실측 서촌을 다시 깐 곳)도 lowBldg와 같은 기준으로 짓지 않는다: 2026-12-12 충돌 점검에서 자하문로10길 위를 덮고 있었다 */
function oldHanok(x, z, w, d) { if (HG.cullOldBox && HG.cullOldBox(x - w / 2, z - d / 2, x + w / 2, z + d / 2)) return; hanok(x, z, w, d, true); }
function lowBldg(x, z, w, d, h, col) { if (HG.cullOldBox && HG.cullOldBox(x - w / 2, z - d / 2, x + w / 2, z + d / 2)) return; W.bldg(Z, x, z, w, d, h, col);   // 지붕만 떠 남지 않게(world.js bldg와 같은 기준)
  box(x, h, z, w + .1, .2, d + .1, 0x8f8a80); }

/* ---------- 바닥: 새 길 ---------- */
LK.walk.forEach(r => floor(r, /^(hyN|hyS|cwr|scr|bkr)$/.test(r.id) ? WALK : ALLEY));
const jh = wk('jaha'); if (jh) box(-65.7, -.2, (LK.jahaN + -52) / 2, 9.8, .21, -52 - LK.jahaN + .4, WALK);    // 늘린 자하문로
const gm = wk('gmg'); if (gm) floor({ x1: gm.x1, x2: gm.x2, z1: gm.z1, z2: -15 }, ALLEY);
const og = wk('ogin'); if (og) box((og.x1 - 152) / 2, -.2, -58.2, -152 - og.x1 + .4, .2, 6.1, 0xcfc6b4);   // 늘린 옥인길
/* 차도처럼 가운데 줄: 효자로 · 청와대로 · 삼청로 · 북촌로(율곡로처럼 길 위를 걷는다) */
[['hyN', 'z'], ['hyS', 'z'], ['cwr', 'x'], ['scr', 'z'], ['bkr', 'z']].forEach(a => { const r = wk(a[0]); if (!r) return; const w = r.x2 - r.x1, d = r.z2 - r.z1;
  W.roadBand(Z, (r.x1 + r.x2) / 2, (r.z1 + r.z2) / 2, a[1] === 'z' ? w - 1.2 : w - 1, a[1] === 'z' ? d - 1 : d - 1.2, a[1]); });
W.zebra(Z, 52.2, 3.5, 4.0, 4.6, 'x'); { const bk = wk('bkr'); if (bk) W.zebra(Z, (bk.x1 + bk.x2) / 2, 3.5, 4.0, 4.6, 'x'); } W.zebra(Z, -49.75, 3.5, 3.6, 4.6, 'x');
/* 새 길 뒤쪽 바탕 땅(먼 산을 북쪽으로 민 자리) */
box(-30, -.62, -268, 470, .57, 80, C.base);

/* ---------- 경복궁 바깥 담과 세 문 ---------- */
const WL = LK.wall;
function wallZ(x, z1, z2) { const len = Math.abs(z2 - z1), cz = (z1 + z2) / 2; box(x, 0, cz, 1.0, .8, len, C.wallBase); box(x, .8, cz, .8, 2.1, len, C.wall); W.ridge(Z, x, 2.9, cz, len, .55, 1.5, .98, C.tile, PI / 2); }
function wallX(z, x1, x2) { W.wallRun(Z, x1, x2, z); }
const GA = LK.gates, gz = id => GA.find(g => g.id === id);
const yc = gz('yeongchu'), sm = gz('sinmu'), gc = gz('geonchun');
wallZ(WL.sw.x, -40, WL.sw.z); wallX(WL.sw.z, WL.west, WL.sw.x);
wallZ(WL.west, WL.sw.z, yc.z + 4.6); wallZ(WL.west, yc.z - 4.6, WL.north);
/* 동쪽 담: 실제 꺾은선(east-real.js WL.eastLine)이 있으면 비스듬한 마디로, 건춘문 앞뒤 4.6은 비운다 */
function wallSeg(ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) + .5, cx = (ax + bx) / 2, cz = (az + bz) / 2, ry = Math.atan2(dx, dz);
  W.box(Z, cx, 0, cz, 1.0, .8, L, C.wallBase, ry); W.box(Z, cx, .8, cz, .8, 2.1, L, C.wall, ry); W.ridge(Z, cx, 2.9, cz, L, .55, 1.5, .98, C.tile, ry + PI / 2); }
const EL = WL.eastLine, eX = z => WL.eastX ? WL.eastX(z) : WL.east;
wallX(WL.north, WL.west, sm.x - 4.6); wallX(WL.north, sm.x + 4.6, EL ? EL[EL.length - 1][0] : WL.east);
if (EL) { const g1 = gc.z + 4.6, g2 = gc.z - 4.6;   // z가 줄어드는 순서
  EL.slice(1).forEach((b, i) => { const a = EL[i], at = z => [a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]), z];
    const lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]);
    if (hi <= g2 || lo >= g1) return wallSeg(a[0], a[1], b[0], b[1]);
    if (a[1] > g1) { const p = at(g1); wallSeg(a[0], a[1], p[0], p[1]); }
    if (b[1] < g2) { const p = at(g2); wallSeg(p[0], p[1], b[0], b[1]); } }); }
else { wallZ(WL.east, -33.5, gc.z + 4.6); wallZ(WL.east, gc.z - 4.6, WL.north); }
/* 궁문: 돌 축대에 홍예(아치) 하나, 위에 단층 문루. face는 바깥쪽 */
function gate(g) {
  const ns = g.face === 'N' || g.face === 'S', L = 9.2, Dp = 4.2, sx = ns ? L : Dp, sz = ns ? Dp : L, out = g.face === 'W' ? -1 : g.face === 'E' ? 1 : g.face === 'N' ? -1 : 1;
  box(g.x, 0, g.z, sx, 3.4, sz, C.stoneD); box(g.x, 3.4, g.z, sx + .2, .2, sz + .2, C.stone || 0xd9d3c4);
  /* 12-11: 네모 구멍 → 반원 머리 홍예(문 안 그늘) + 테두리 돌 + 앞면 돌 줄눈 */
  [-1, 1].forEach(k => { const fx = ns ? g.x : g.x + k * (Dp / 2 + .01), fz = ns ? g.z + k * (Dp / 2 + .01) : g.z, R = 1.2, Y0 = 1.6, D = 0x2a2420,
    face = (u, y, w, h, col, t) => box(ns ? fx + u : fx, y, ns ? fz : fz + u, ns ? w : (t || .05), h, ns ? (t || .05) : w, col);
    face(0, 0, 2 * R, Y0, D);
    for (let i = 0; i < 8; i++) { const y1 = Y0 + (i + 1) * R / 8, hw = Math.sqrt(Math.max(0, R * R - (Y0 + i * R / 8 - Y0) ** 2)); face(0, Y0 + i * R / 8, 2 * hw, y1 - (Y0 + i * R / 8) + .005, D); }
    for (let a = 0; a <= 10; a++) { const t = Math.PI * a / 10; face(Math.cos(t) * (R + .1), Y0 + Math.sin(t) * (R + .1) - .09, .2, .2, 0xcdc5b3, .07); }
    for (let y = .68; y < 3.35; y += .68) { const L = ns ? sx : sz; [-1, 1].forEach(s2 => { const w = (L / 2 - R - .25); if (y > Y0 + R + .15) { if (s2 > 0) face(0, y, L, .035, 0x6f6a60, .06); } else face(s2 * (R + .25 + w / 2), y, w, .035, 0x6f6a60, .06); }); } });
  box(g.x, 3.6, g.z, ns ? 7.2 : 2.8, 1.9, ns ? 2.8 : 7.2, C.red); box(g.x, 5.5, g.z, ns ? 7.8 : 3.3, .3, ns ? 3.3 : 7.8, C.green);
  W.hip(Z, g.x, 5.8, g.z, ns ? 10.4 : 5.6, 1.7, ns ? 5.6 : 10.4, .5, C.tile);
  const px = ns ? g.x : g.x + out * 1.43, pz = ns ? g.z + out * 1.43 : g.z;
  W.sign(OUT, g.name, px, 4.55, pz, g.face, { w: 1.9, h: .6, bg: 0x1d1a18, fg: 0xe9c46a, border: true });
  const ax = ns ? g.x + 2.4 : g.x + out * 3.2, az = ns ? g.z + out * 3.4 : g.z + 2.4;
  G.addThing({ id: 'gate:' + g.id, label: g.name, aria: g.name + ' 설명 보기', x: ns ? g.x : g.x + out * 2.2, z: ns ? g.z + out * 2.2 : g.z, ringY: .04, ringR: .001, hitY: 1.6, hit: ns ? [3, 3.2, .6] : [.6, 3.2, 3], labelY: 3.2, reach: 10, solid: true,
    ax, az, ah: g.face === 'W' ? PI / 2 : g.face === 'E' ? -PI / 2 : g.face === 'N' ? 0 : PI, enabled: () => true,
    /* 영추문(서) · 신무문(북)은 실제로 관람객이 드나드는 문: 누르거나 문 너머를 누르면 걸어가 궁 안으로 들어간다(낮 · 밤은 자동). 건춘문(동)은 실제로 닫혀 있어 설명만 */
    act: () => { const IN = g.id === 'yeongchu' ? { x: -46, z: -65.5, h: Math.PI } : g.id === 'sinmu' ? { x: 12.2, z: -183.5, h: Math.PI } : null;
      if (IN && api.enterPalace) { G.hint(g.name + '으로 경복궁에 들어가요 · 관람료 · 관람 시간은 경복궁 공식 안내를 확인하세요', 4200); api.enterPalace(IN); return; }
      G.hint(g.name + ' · 경복궁 동쪽 문이에요. 실제로는 닫혀 있어서 광화문 · 영추문 · 신무문으로 들어가요', 5600); },
    walkIn: g.id === 'geonchun' ? null : (x, z) => { const P = G.P; return ns ? (P.z < g.z - 2 && Math.abs(x - g.x) < 3.2 && z > g.z - 2.6 && z < g.z + 16) : (P.x < g.x - 2 && Math.abs(z - g.z) < 3.2 && x > g.x - 2.6 && x < g.x + 16); } });
  /* 카메라가 문루 · 축대 속으로 들어가지 않게(game.js hooks.camSolids): 지붕 처마까지의 바닥 넓이와 용마루 높이 */
  G.hooks.camSolids.push({ x1: g.x - (ns ? 5.4 : 3), x2: g.x + (ns ? 5.4 : 3), z1: g.z - (ns ? 3 : 5.4), z2: g.z + (ns ? 3 : 5.4), top: 7.8 });
}
GA.forEach(gate);
/* 담 안쪽 빈 땅은 잔디로(서쪽 연못 남쪽 모퉁이, 북쪽 뒤뜰, 동쪽) */
box((WL.west + WL.sw.x) / 2 + .3, -.2, -66.2, WL.sw.x - WL.west - .6, .215, 11.6, C.grass);
box((WL.west - 23.6) / 2, -.2, -155.4, -23.6 - WL.west - .6, .215, 69.4, C.grass);
if (EL) for (let z = -14; z > WL.north; z -= 4) { const z2 = Math.max(z - 4, WL.north + .3), xe = Math.min(eX(z), eX(z2), eX((z + z2) / 2)) - .7; box((17.2 + xe) / 2, -.2, (z + z2) / 2, xe - 17.2, .215, z - z2, C.grass); }
else box((17.2 + WL.east) / 2 - .3, -.2, (-34 + WL.north) / 2, WL.east - 17.2 - .6, .215, -34 - WL.north - .6, C.grass);
/* 담 안쪽 나무 윗부분이 담 너머로 보이게 */
for (let z = -70; z > -186; z -= 13) W.pine(Z, WL.west + 3.2, z, 1.25);
for (let x = -50; x < 44; x += 14) if (Math.abs(x - sm.x) > 7) W.pine(Z, x, WL.north + 3.4, 1.3);
for (let z = -42; z > -186; z -= 14) if (Math.abs(z - gc.z) > 7) W.pine(Z, eX(z) - 3.2, z, 1.2);

/* ---------- 효자로 서쪽: 창성동 · 통의동 낮은 집과 가게 ----------
   2026-12-09: z -124 한옥을 북쪽으로 줄여 자하문로10길 골목(z -126.7~-124.3)과 살로몬 · 보안여관 자리를 비운다(town37.js) */
[[-71, -66, 12, 9, 'b', 0xe2d8c4], [-70.4, -84, 10, 10, 'h'], [-70.8, -97, 11, 8, 'b', 0xd8cfbf], [-70.4, -131.5, 10, 7, 'h'], [-71, -140, 12, 10, 'b', 0xdcd2c0], [-70.4, -153, 10, 9, 'h'], [-70.8, -164, 11, 7, 'b', 0xe6dcc6], [-71, -188, 12, 6, 'b', 0xd3cbbb]]
  .forEach(a => a[4] === 'h' ? oldHanok(a[0], a[1], a[2], a[3]) : lowBldg(a[0], a[1], a[2], a[3], 4.4, a[5]));
for (let z = -70; z > -190; z -= 16) W.tree(Z, -64.2, z, .85);
/* 창성동 골목 남쪽: 낮은 담 */
box(-58.6, 0, -55.6, 18, 1.5, .3, C.wall); box(-58.6, 1.5, -55.6, 18.2, .14, .5, C.tile);

/* ---------- 분수대 광장과 청와대 정문 앞 ---------- */
const FT = LK.fountain;
W.cyl(Z, FT.x, 0, FT.z, 3.0, .55, C.stoneD, 24); W.cyl(Z, FT.x, .5, FT.z, 2.7, .07, C.water, 24);
W.cyl(Z, FT.x, 0, FT.z, .9, 1.7, C.stone || 0xd9d3c4, 12); W.cyl(Z, FT.x, 1.7, FT.z, .55, .9, 0xc9a24a, 10); W.ball(Z, FT.x, 2.9, FT.z, .5, .55, .3, 0xd8b45a);
D.blocks.push({ id: 'fountain', x1: FT.x - 3.1, x2: FT.x + 3.1, z1: FT.z - 3.1, z2: FT.z + 3.1 });
const jets = new THREE.Group(); OUT.add(jets);
const jetMat = new THREE.MeshBasicMaterial({ color: 0xdff2f4, transparent: true, opacity: .55, depthWrite: false });
for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, m = new THREE.Mesh(new THREE.CylinderGeometry(.03, .07, 1.2, 5), jetMat); m.position.set(FT.x + Math.cos(a) * 1.6, 1.15, FT.z + Math.sin(a) * 1.6); m.rotation.z = Math.cos(a) * .35; m.rotation.x = -Math.sin(a) * .35; jets.add(m); }
G.addThing({ id: 'site:fountain', label: '분수대', aria: '분수대 설명 보기', x: FT.x, z: FT.z, ringY: .04, ringR: .001, hitY: 1.4, hit: [5, 2.8, 5], labelY: 3.6, reach: 12, solid: true, ax: FT.x + 4.2, az: FT.z + 2, ah: -PI / 2, enabled: () => true,
  act: () => G.hint('청와대 앞 분수대 광장 · 효자로와 청와대로가 만나는 효자동삼거리 옆이에요', 5200) });
/* 청와대: 정문(돌기둥 · 철문), 담장 너머 잔디와 본관(푸른 기와) */
const BH = LK.bluehouse, GX = BH.gate.x, GZ = BH.gate.z;
[-1, 1].forEach(k => { box(GX + k * 4.2, 0, GZ, 1.1, 3.2, 1.1, 0xe7e2d6); box(GX + k * 4.2, 3.2, GZ, 1.4, .3, 1.4, 0xcfc8b6); });
for (let x = GX - 3.5; x <= GX + 3.6; x += .5) box(x, 0, GZ, .06, 2.4, .06, 0x2b2f36); box(GX, 2.3, GZ, 7.4, .1, .1, 0x2b2f36); box(GX, .4, GZ, 7.4, .1, .1, 0x2b2f36);
const fence = (x1, x2) => { box((x1 + x2) / 2, 0, GZ - .2, x2 - x1, .6, .5, C.stoneD); for (let x = x1; x <= x2; x += 1.4) box(x, .6, GZ - .2, .08, 1.6, .08, 0x2b2f36); box((x1 + x2) / 2, 2.1, GZ - .2, x2 - x1, .08, .08, 0x2b2f36); };
fence(-44, GX - 4.8); fence(GX + 4.8, 24);
box(-10, -.2, -238, 70, .22, 60, C.grass);
const MX = BH.main.x, MZ = BH.main.z;
box(MX, 0, MZ, 34, .7, 13, C.stoneL); box(MX, .7, MZ, 30, 5.2, 10, 0xf2efe6);
for (let x = MX - 13.5; x <= MX + 13.6; x += 2.25) W.cyl(Z, x, .7, MZ + 5.2, .22, 5.2, 0xf2efe6, 8);
box(MX, .7, MZ + 4.6, 3.2, 3.2, .3, 0x3a2f2a); box(MX, 5.9, MZ, 32, .4, 12, 0xd9d3c4);
W.hip(Z, MX, 6.3, MZ, 36, 4.4, 16, .45, 0x2f5fa6);
[[-36, -222], [-28, -232], [16, -222], [22, -234], [-40, -250], [24, -252]].forEach(a => W.pine(Z, a[0], a[1], 1.5));
W.sign(OUT, '청와대', GX, 3.75, GZ + .62, 'S', { w: 2.0, h: .56, bg: 0x1d1a18, fg: 0xe9c46a, border: true });
G.addThing({ id: 'site:bluehouse', label: '청와대 정문', aria: '청와대 정문 설명 보기', x: GX, z: GZ + .4, ringY: .04, ringR: .001, hitY: 1.3, hit: [7.6, 2.6, .8], labelY: 3.0, reach: 12, solid: true, ax: GX + 2, az: GZ + 3.4, ah: PI, enabled: () => true,
  act: () => G.hint('청와대 정문 · 청와대로 북쪽이에요. 게임에서는 정문 앞에서 보기만 해요(실제 관람은 공식 안내를 확인하세요)', 6200) });
/* 청와대로 북쪽: 소나무 숲(칠궁 쪽 · 삼청동 쪽) */
[[-56, -212], [-48, -220], [-58, -230], [-50, -240], [34, -212], [44, -220], [30, -230], [42, -240], [50, -210]].forEach(a => W.pine(Z, a[0], a[1], 1.4));

/* ---------- 삼청로 동쪽: 미술관 길과 한옥 ---------- */
[[EL ? 55.5 : 62, EL ? -143 : -140, EL ? 9 : 12, EL ? 8 : 9, 'h'], [62.5, -156, 13, 10, 'b', 0xe9e6df], [62, -172, 12, 8, 'h'], [62.5, -186, 13, 9, 'b', 0xd8cfbf], [62, -94, 12, 6, 'h']]
  .forEach(a => a[4] === 'h' ? hanok(a[0], a[1], a[2], a[3], true) : lowBldg(a[0], a[1], a[2], a[3], 4.0, a[5]));
{ const SR = D.realMap && D.realMap.east && D.realMap.east.scrLine, sx = z => { for (let i = 1; i < SR.length; i++) { const a = SR[i - 1], b = SR[i]; if ((z - a[1]) * (z - b[1]) <= 0) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return 55.2 - 3.8; };
  for (let z = -12; z > -196; z -= 16) if (z < -20 || z > -6) { const tx = SR ? sx(z) + 3.8 : 55.2; if (!SR || !(z < -136 && z > -190)) W.tree(Z, tx, z, .8); } }
/* 북촌 쪽 한옥(감고당길 · 북촌로 사이와 동쪽). 숫자는 예전 좁은 판 기준 → ea(true) 동안 실제 동서 거리로(east-real.js) */
const PMe = HG.plazaMap, ea = on => { if (PMe && PMe.inEA) PMe.eaOn = on; };
ea(true);
[[118, -100, 8, 7], [108, -72, 8, 7], [112, -56, 10, 6], [92, -133, 10, 7], [118, -140, 9, 8]].forEach(a => hanok(a[0], a[1], a[2], a[3], false, 2.2));   // [92, -133]: 12-10 북촌로11길(z -143)을 비켜 남쪽으로
ea(false);
/* 가회동 한옥길: 양쪽에 한옥 지붕이 줄지어(사진 찍는 곳). 12-10 실제 자리(가회동 31번지 내리막, east-real.js가 hok을 옮김) */
{ const hk = wk('hok'); if (hk) { const cx = (hk.x1 + hk.x2) / 2;
  for (let z = hk.z2 - 4; z > hk.z1 + 2; z -= 5.4) { hanok(cx - 4.7, z, 4.6, 4.6, true, 2.0); hanok(cx + 4.7, z, 4.6, 4.6, true, 2.0); }
  box(cx, 0, hk.z1 - .2, 4.6, 1.2, .3, C.wall); } }
/* 정독도서관 앞마당(실제는 나무가 많은 정원): 앞마당 길 양옆에 나무 */
{ const JL = D.realMap && D.realMap.east && D.realMap.east.jdkLine; if (JL) JL.slice(1).forEach((b, i) => { const a = JL[i], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; W.tree(Z, mx - 3.4, mz, .9); W.tree(Z, mx + 3.4, mz - 2, .85); }); }

/* ---------- 체부동 골목 · 옥인길 · 옥인1길 ---------- */
box(-106.1, 0, -20.5, .26, 1.5, 38, C.wall); box(-106.1, 1.5, -20.5, .44, .13, 38.2, C.tile);   // 골목 서쪽 담(뒤는 큰 상가 건물)
const OG = og ? og.x1 : -176;
box((OG - 160.2) / 2, 0, -61.45, -160.2 - OG, 1.7, .3, C.wall); box((OG - 160.2) / 2, 1.7, -61.45, -160.2 - OG + .2, .14, .5, C.tile);
box(-153.95, 0, -61.45, 3.7, 1.7, .3, C.wall); box(-153.95, 1.7, -61.45, 3.9, .14, .5, C.tile);
box((OG - 152.1) / 2, 0, -55, -152.1 - OG, 1.5, .3, C.wall); box((OG - 152.1) / 2, 1.5, -55, -152.1 - OG + .2, .14, .5, C.tile);
[-158, -169].forEach(x => hanok(x, -50.4, 8, 6, false, 2.0));
hanok(-168, -66.4, 7.4, 6, false, 2.2);
/* 옥인1길: 남쪽 담, 북쪽은 박노수미술관 · 상촌재 사이 담. 옥인길로 돌아 나오는 짧은 골목(og1n) */
box(-144.75, 0, -71.3, 22.5, 1.6, .3, C.wall); box(-144.75, 1.6, -71.3, 22.7, .14, .5, C.tile);
box(-155.25, 0, -75.95, 9.5, 1.6, .3, C.wall); box(-155.25, 1.6, -75.95, 9.7, .14, .5, C.tile);
box(-139.4, 0, -75.95, 5.6, 1.6, .3, C.wall); box(-139.4, 1.6, -75.95, 5.8, .14, .5, C.tile);
box(-160.3, 0, -68.5, .3, 1.6, 14.2, C.wall); box(-155.7, 0, -66.4, .3, 1.6, 9.9, C.wall);
hanok(-166, -76, 8, 7, false, 2.0);

/* ---------- 실제 장소: 겉모습 · 이름 · 한 줄 설명 ---------- */
function site(o) {
  const F = o.face, ns = F === 'S' || F === 'N', sx = ns ? o.w : o.d, sz = ns ? o.d : o.w, fx = F === 'E' ? 1 : F === 'W' ? -1 : 0, fz = F === 'S' ? 1 : F === 'N' ? -1 : 0;
  const front = (k) => ({ x: o.x + fx * (o.d / 2 + k), z: o.z + fz * (o.d / 2 + k) });
  const along = (u, k) => { const p = front(k); return ns ? { x: p.x + u, z: p.z } : { x: p.x, z: p.z + u }; };
  const fb = (u, k, y, w, h, t, col) => { const p = along(u, k); box(p.x, y, p.z, ns ? w : t, h, ns ? t : w, col); };
  if (!o.keep) {
    if (o.style === 'hanok') { hanok(o.x, o.z, sx, sz, !ns, o.h); for (let i = 0; i <= 3; i++) fb(-o.w / 2 + .2 + i * (o.w - .4) / 3, .03, 0, .18, o.h, .1, C.woodD); }
    else if (o.style === 'old') { box(o.x, 0, o.z, sx, o.h, sz, 0xb79f82); box(o.x, o.h, o.z, sx + .2, .25, sz + .2, 0x6b5844); for (let u = -1.6; u <= 1.7; u += 1.6) { fb(u, .03, .9, .9, .9, .06, 0x5d6a6e); fb(u, .03, 2.6, .9, .9, .06, 0x5d6a6e); } fb(0, .04, 0, 1.0, 2.0, .06, 0x4a3a2c); }
    else if (o.style === 'villa') { box(o.x, 0, o.z, sx, 2.6, sz, 0x9c5a44); box(o.x, 2.6, o.z, sx, 2.2, sz, 0xf0ebe0); W.hip(Z, o.x, 4.8, o.z, sx + .8, 1.8, sz + .8, .3, 0x3d4247); for (let u = -2; u <= 2.1; u += 2) fb(u, .03, 3.2, .9, 1.0, .06, 0x5d6a6e); fb(0, .04, 0, 1.0, 2.0, .06, 0x4a3a2c); }
    else if (o.style === 'hall') { box(o.x, 0, o.z, sx, o.h, sz, 0xf0ebe0); fb(0, .03, .4, o.w * .7, o.h - 1.2, .06, C.glass); W.ridge(Z, o.x, o.h, o.z, (ns ? sx : sz) + 1, 1.4, (ns ? sz : sx) + 1, .82, C.tile, ns ? 0 : PI / 2); }
    else if (o.style === 'modern') { box(o.x, 0, o.z, sx, o.h, sz, 0xeeeae2); fb(-o.w * .2, .03, .3, o.w * .45, 2.6, .06, C.glass); const p = along(o.w * .3, -o.d * .3); box(p.x, 0, p.z, ns ? o.w * .3 : o.d * .5, o.h + 1.4, ns ? o.d * .5 : o.w * .3, 0xa4583f); }
    else if (o.style === 'library') { box(o.x, 0, o.z, sx, o.h, sz, 0x9a4f3c); for (let f = 0; f < 3; f++) for (let u = -o.w / 2 + 1.6; u < o.w / 2 - 1; u += 2.2) fb(u, .03, 1 + f * 2.1, 1.1, 1.2, .06, 0xe9e4d8); box(o.x, o.h, o.z, sx + .3, .35, sz + .3, 0xe9e4d8); fb(0, .2, 0, 4, .45, 1.6, C.stoneD); }
  }
  const sp = front(.06), face = F;
  W.sign(OUT, o.name, sp.x, Math.min(o.h - .35, 3.3) + (o.keep ? .2 : 0), sp.z, face, { w: Math.min(Math.max(o.w - .4, 1.6), .6 + o.name.length * .34), h: .5, bg: 0x2a2018, fg: 0xf1d9a0, border: true });
  if (o.note) { const p2 = front(.08); W.sign(OUT, o.note, p2.x + (ns ? 0 : 0), 1.75, p2.z, face, { w: Math.min(o.w - .3, .6 + o.note.length * .17), h: .3, bg: 0xf4ecd8, fg: 0x3b2a20 }); }
  const st = front(1.4);
  G.addThing({ id: 'site:' + o.id, label: o.name, aria: o.name + ' 설명 보기', x: sp.x, z: sp.z, ringY: .04, ringR: .001, hitY: 1.2, hit: ns ? [Math.min(o.w, 4), 2.4, .5] : [.5, 2.4, Math.min(o.w, 4)], labelY: 2.6, reach: 10, solid: true,
    ax: st.x, az: st.z, ah: F === 'E' ? -PI / 2 : F === 'W' ? PI / 2 : F === 'S' ? PI : 0, enabled: () => true,
    act: () => { G.hint(o.name + (o.note ? ' · ' + o.note : '') + ' · 게임에서는 겉모습과 이름만 있어요', 6000); G.emit('realSite', o.id); } });
}
LK.sites.forEach(site);

/* ---------- 갈림길 안내 표지 ---------- */
guide(-72.6, -57.4, 'S', [['→ 창성동 골목 · 효자로 · 청와대'], ['경복궁 서쪽 담 · 보안여관', 0x2f5d50]]);
guide(-47.4, -54.8, 'S', [['← 효자로 · 청와대 · 영추문'], ['↓ 사직로 · 경복궁역', 0x2f5d50]]);
guide(-58.9, -63.4, 'E', [['↑ 효자로 · 영추문 · 청와대']]);
guide(-58.9, -193.6, 'S', [['→ 청와대로 · 신무문 · 삼청로'], ['← 분수대 광장 · 청와대 사랑채', 0x2f5d50]]);
guide(EL ? 77 : 48.9, -193.6, 'S', [['↓ 삼청로 · 국립현대미술관'], ['정독도서관 · 북촌 · 광화문', 0x2f5d50]]);
ea(true);
guide(56.6, -105.6, 'S', [['→ 북촌로5가길 · 정독도서관 · 북촌'], ['↑ 청와대로 · 청와대', 0x2f5d50]]);
guide(EL ? 50.6 : 49.9, EL ? -109.4 : -111.4, 'N', [['← 정독도서관 · 북촌'], ['↓ 율곡로 · 광화문', 0x2f5d50]]);
guide(56.4, -1.2, 'S', [['↑ 삼청로 · 국립현대미술관 · 청와대']]);
guide(103.6, -104.6, 'S', [['↑ 가회동 한옥길 · 사진 찍는 곳']]);
ea(false);
/* 12-10 실제 안국역 사거리 · 북촌로4길 · 북촌로5가길(east-real.js) 자리 */
guide(84.6, -98.4, 'S', [['↑ 정독도서관'], ['↓ 감고당길 · 안국동사거리', 0x2f5d50]]);
guide(150.2, -22.6, 'S', [['↑ 북촌로 · 북촌문화센터 · 가회동']]);
guide(145.4, -76.6, 'S', [['→ 북촌로4길 · 계동길 · 북촌문화센터']]);
guide(-100.2, -1.2, 'S', [['↑ 체부동 골목 · 통인시장'], ['이상의 집 · 홍종문 가옥', 0x2f5d50]]);
guide(-133.9, -70.6, 'E', [['← 옥인1길 · 박노수미술관 · 상촌재']]);
guide(-155.4, -61.0, 'S', [['↑ 옥인1길 · 박노수미술관']]);
{ const hk = wk('hok'); if (hk) W.sign(OUT, '가회동 · 북촌 한옥길', (hk.x1 + hk.x2) / 2, 1.0, hk.z1, 'S', { w: 2.6, h: .44, bg: 0x2a2018, fg: 0xf1d9a0, border: true }); }

const m = W.flushZone(Z); if (m) OUT.add(m);
/* 분수 물줄기: 천천히 오르내린다 */
let ft = 0; G.hooks.update.push(dt => { if (Math.abs(G.P.x - FT.x) > 60 || Math.abs(G.P.z - FT.z) > 60) return; ft += dt; jets.children.forEach((j, i) => { j.scale.y = .8 + .35 * Math.sin(ft * 2.2 + i); }); });
api.links = { on: true, walk: LK.walk.map(r => r.id), sites: LK.sites.map(s => s.id), gates: GA.map(g => g.id) };
});
})();
