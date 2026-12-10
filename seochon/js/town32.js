/* 한국이랑 · 서촌이랑 동네 기능 32: 윤보선길(2026-12-09, OpenStreetMap 대조)
   - 안국역 1번 출구 옆 율곡로에서 북쪽으로 올라 북촌로5길(정독도서관 · 가회동)과 만나는 좁은 길. 걷는 구역은 data.js realMap.links.walk 'ybs'
   - 실제 순서(남 → 북): 왼편 서울공예박물관 · 덕성여고, 오른편 헌법재판소 뒤편 → 재동 백송(헌법재판소 안) → 윤보선가 → 북촌로5길
   - 실제 길은 북북서로 약 17° 기울고 끝에서 동쪽으로 꺾이지만, 감고당길처럼 곧게 폈다
   실제 장소는 겉모습과 이름만(안에는 못 들어간다). 이름표 · 설명은 town27.js의 site()가 붙인다(keep: true) */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const D = G.D, W = G.W, C = W.C, R = D.realMap, LK = R && R.on && R.links;
const yb = LK && D.walk.find(r => r.id === 'ybs');
if (!yb) { api.yunboseon = { on: false }; return; }
const Z = 'ybs32', OUT = G.outG, PI = Math.PI;
const GREY = 0x4a4f57, INK = 0x2f4b6e, HANJI = 0xfff3d6, PINE = 0x2f5d50;
const box = (x, y, z, sx, sy, sz, col) => W.box(Z, x, y, z, sx, sy, sz, col);
const site = id => LK.sites.find(s => s.id === id);
function guide(x, z, face, lines) {
  W.cyl(Z, x, 0, z, .05, 3.5, GREY, 8);
  lines.forEach((l, i) => W.sign(OUT, l[0], x + (face === 'E' ? .05 : face === 'W' ? -.05 : 0), 3.1 - i * .5, z + (face === 'S' ? .05 : face === 'N' ? -.05 : 0), face, { w: Math.max(2.0, .45 + l[0].length * .2), h: .44, bg: l[1] || INK, fg: HANJI }));
}
function hanok(x, z, w, d, alongZ, h) {
  h = h || 2.1; box(x, 0, z, w, h, d, C.plaster); box(x, 0, z, w + .06, .5, d + .06, C.wallBase);
  W.ridge(Z, x, h, z, (alongZ ? d : w) + .9, 1.05, (alongZ ? w : d) + .9, .82, C.tile, alongZ ? PI / 2 : 0);
}
/* 길 서쪽(x)에 붙은 한옥 담: 기와 얹은 흙담 */
function houseWall(x, z1, z2) {
  const len = z2 - z1, cz = (z1 + z2) / 2;
  box(x, 0, cz, .5, .5, len, C.wallBase); box(x, .5, cz, .38, 1.35, len, C.wall);
  W.ridge(Z, x, 1.85, cz, len, .4, .9, .98, C.tile, PI / 2);
}

/* ---------- 헌법재판소(동쪽, 길에서는 뒤편). 밝은 화강석 건물, 세로 창 ---------- */
const CC = site('ccourt');
if (CC) {
  const x = CC.x, z = CC.z, L = CC.w;
  box(x, 0, z, CC.d, .5, L, 0xbdb6a8);
  box(x, .5, z, CC.d - .4, 5.4, L - 1, 0xe6e0d4);
  for (let u = -L / 2 + 2; u <= L / 2 - 1.9; u += 2.4) { box(x - CC.d / 2 + .18, 1.3, z + u, .06, 3.7, .95, C.glassD); box(x + CC.d / 2 - .18, 1.3, z + u, .06, 3.7, .95, C.glassD); }
  box(x, 5.9, z, CC.d + .1, .45, L - .6, 0xcfc8ba); box(x, 6.35, z, CC.d - .8, .3, L - 2, 0x8f8a80);
  W.sign(OUT, '헌법재판소', x + CC.d / 2 + .02, 3.4, z, 'E', { w: 2.3, h: .5, bg: 0x2a2018, fg: 0xf1d9a0, border: true });   // 북촌로 쪽(정문 쪽)에서도 보이게
}
/* 재동 백송(헌법재판소 안 뒤편): 담 너머 흰 줄기 소나무. 숫자는 예전 좁은 판 기준 → 실제 동서 거리로(east-real.js) */
const PMe = HG.plazaMap, EX = (x, z) => PMe && PMe.eaX ? PMe.eaX(x, z) : x, ea = on => { if (PMe && PMe.inEA) PMe.eaOn = on; };
const BS = { x: CC ? CC.x + .2 : EX(93.0, -83.4), z: CC && CC.z === -45 ? -65 : -83.4 }, bx0 = BS.x - 93.0;   // 12-10 OSM 대조: 백송 z≈-66   // 헌법재판소 안 뒤편: 건물 자리를 따라간다
box(90.62 + bx0, 0, BS.z, .34, 1.7, 10.4, 0xbdb6a8); box(90.62 + bx0, 1.7, BS.z, .5, .14, 10.6, 0x9a9488);
box(92.8 + bx0, 0, BS.z - 5.35, 4.8, 1.7, .3, 0xbdb6a8);
const BARK = 0xe9e5da;
W.cyl(Z, BS.x, 0, BS.z, .34, 2.0, BARK, 8);
[[-.42, -.2, .2], [.36, .28, .22], [.05, .45, .18]].forEach(a => { W.cyl(Z, BS.x + a[0], 1.8, BS.z + a[1], a[2], 2.8, BARK, 7); });
[[0, 4.1, 0, 1.8], [-.6, 4.9, -.4, 1.3], [.7, 5.0, .4, 1.3], [0, 5.9, 0, 1.0]].forEach(a => W.cyl(Z, BS.x + a[0], a[1], BS.z + a[2], a[3], 1.2, C.pine, 9, .1));
W.sign(OUT, '서울 재동 백송', 90.42 + bx0, 1.32, BS.z, 'W', { w: 1.9, h: .36, bg: 0x2a2018, fg: 0xf1d9a0, border: true });
W.sign(OUT, '천연기념물 · 헌법재판소 안', 90.42 + bx0, .9, BS.z, 'W', { w: 1.9, h: .28, bg: 0xf4ecd8, fg: 0x3b2a20 });
G.addThing({ id: 'site:baeksong', label: '서울 재동 백송', aria: '재동 백송 설명 보기', x: 90.42 + bx0, z: BS.z, ringY: .04, ringR: .001, hitY: 1.1, hit: [.5, 1.2, 2.0], labelY: 2.2, reach: 10, solid: true,
  ax: 89.0 + bx0, az: BS.z, ah: -PI / 2, enabled: () => true,
  act: () => { G.hint('서울 재동 백송 · 천연기념물. 흰 줄기 소나무로 헌법재판소 안 뒤편에 있어요. 게임에서는 담 너머로 보기만 해요', 6400); G.emit('realSite', 'baeksong'); } });

/* ---------- 안국동 윤보선가(사적): 길 쪽 담과 대문, 안쪽 기와지붕 ---------- */
const YB = site('yunbo');
if (YB) {
  const x0 = YB.x - YB.d / 2 + .2, z1 = YB.z - YB.w / 2, z2 = YB.z + YB.w / 2, gz = YB.z + 2.4;
  houseWall(x0, z1, gz - 1.5); houseWall(x0, gz + 1.5, z2);
  [-1.4, 1.4].forEach(k => box(x0, 0, gz + k, .34, 2.4, .34, C.woodD));
  box(x0 - .04, 0, gz, .12, 2.1, 2.5, 0x5a3c28); box(x0 - .1, 1.0, gz, .04, .12, 2.4, 0x2a2420);
  W.ridge(Z, x0 + .2, 2.4, gz, 4.0, .75, 1.9, .9, C.tile, PI / 2);
  hanok(YB.x + .5, YB.z - 4, 3.4, 5.6, true, 2.4); hanok(YB.x + .5, YB.z + 4.4, 3.4, 5.4, true, 2.2);
  W.pine(Z, YB.x + 1.2, YB.z + .6, .9);
}

/* ---------- 덕성여자고등학교(서쪽): 붉은 벽돌 담, 마당 나무, 학교 건물 ---------- */
const DS = site('deoksung');
if (DS) {
  const xe = DS.x + DS.d / 2, z = DS.z, L = DS.w;
  box(xe + .15, 0, z, .3, 1.4, L, 0x9c5a44); box(xe + .15, 1.4, z, .36, .1, L + .1, 0x6b6f75);
  for (let u = -L / 2 + .6; u <= L / 2 - .5; u += 1.2) box(xe + .15, 1.5, z + u, .05, .55, .05, 0x6b6f75);
  const BL = Math.min(22, L - 3); W.bldg(Z, DS.x - 1.1, z + 1, 6.2, BL, 7.2, 0xe8dcc6); box(DS.x - 1.1, 7.2, z + 1, 6.4, .25, BL + .2, 0xa4583f);
  [-14, -2, 10].filter(u => Math.abs(u) < L / 2 - 1).forEach(u => W.tree(Z, xe - 1.3, z + u, .75));
}

/* ---------- 길 바닥 가장자리 · 갈림길 안내 ---------- */
box(yb.x1 - .08, -.06, (yb.z1 + yb.z2) / 2, .16, .1, yb.z2 - yb.z1, 0xb3ad9f); box(yb.x2 + .08, -.06, (yb.z1 + yb.z2) / 2, .16, .1, yb.z2 - yb.z1, 0xb3ad9f);
ea(true);
guide(90.45, -1.3, 'S', [['↑ 윤보선길 · 헌법재판소'], ['윤보선가 · 북촌로5길', PINE]]);
ea(false);
/* 12-10 윤보선길 · 북촌로5길이 실제 꺾은선(east-real.js): 갈림길 안내도 그 자리로 */
guide(121.5, -90.6, 'S', [['← 정독도서관 · 감고당길'], ['→ 북촌로 · 가회동 한옥길', PINE]]);
guide(108.6, -92.2, 'S', [['↓ 윤보선길 · 헌법재판소'], ['안국역 1번 출구 · 율곡로', PINE]]);

const m = W.flushZone(Z); if (m) OUT.add(m);
api.yunboseon = { on: true, walk: [yb.x1, yb.x2, yb.z1, yb.z2], sites: ['ccourt', 'deoksung', 'yunbo', 'baeksong'] };
});
})();
