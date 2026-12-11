/* 한국이랑 · 서촌이랑 동네 기능 29: 덕수궁 가는 길과 덕수궁, 돌담길(data.js realMap.links.deoksu)
   - 광화문광장 남쪽 끝(광화문 사거리)에서 세종대로 서쪽 보도를 따라 남쪽으로 → 서울광장 건너편 대한문
   - 대한문 앞 수문장(게임 속 연출. 실제 교대식 시간은 공식 안내), 대한문으로 걸어 들어가면 금천교 → 중화문 · 중화전,
     서쪽 석조전과 분수 정원, 북쪽 함녕전 · 석어당
   - 대한문 왼쪽(남쪽)에서 궁 담을 따라 서쪽으로 덕수궁 돌담길 → 정동제일교회 모퉁이에서 정동길로 북쪽 → 새문안로를 따라 동쪽 → 광화문 사거리(한 바퀴)
   - 건물은 겉모습과 이름만. 거리와 크기는 줄였다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, C = W.C, P = G.P, R = D.realMap, DS = R && R.on && R.links && R.links.deoksu;
if (!DS) { api.deoksu = { on: false }; return; }
const Z = 'ds29', OUT = G.outG, PI = Math.PI;
/* 광화문~덕수궁 실제 거리(plaza-real.js): 이 파일의 그림은 숫자를 직접 적었으므로 그리는 동안 같은 변환을 쓴다(PM.lit).
   데이터(DS · D.walk)는 이미 옮겼으므로 그 부분은 raw()로 변환 없이 그린다 */
const PM = HG.plazaMap, ZM = z => PM ? PM.mapZE(z) : z, raw = f => { const l = PM && PM.lit; if (PM) PM.lit = false; try { f(); } finally { if (PM) PM.lit = l; } };
if (PM) { PM.lit = true; PM.dsOn = true; }   // 궁 · 돌담길 범위는 동서로 줄여 그린다(plaza-real.js DSW)
const GREY = 0x4a4f57, WALK = 0xc9c4b8, BRICK = 0xcdb9a0, YARD = 0xd8d0bd, PAVE = 0xcfc8b6, INK = 0x2f4b6e, HANJI = 0xfff3d6, PINE = 0x2f5d50;
const box = (x, y, z, sx, sy, sz, col) => W.box(Z, x, y, z, sx, sy, sz, col);
const wk = id => D.walk.find(r => r.id === id);
const floor = (r, col, h) => box((r.x1 + r.x2) / 2, -.2, (r.z1 + r.z2) / 2, r.x2 - r.x1 + .3, h || .212, r.z2 - r.z1 + .3, col);
const post = (x, z, h) => W.cyl(Z, x, 0, z, .05, h || 3.4, GREY, 8);
function guide(x, z, face, lines) {
  post(x, z, 3.5);
  lines.forEach((l, i) => W.sign(OUT, l[0], x + (face === 'E' ? .05 : face === 'W' ? -.05 : 0), 3.1 - i * .5, z + (face === 'S' ? .05 : face === 'N' ? -.05 : 0), face, { w: Math.max(2.0, .45 + l[0].length * .2), h: .44, bg: l[1] || INK, fg: HANJI }));
}
const label = (t, x, y, z, face, w) => W.sign(OUT, t, x, y, z, face, { w: w || Math.max(1.6, .6 + t.length * .32), h: .5, bg: 0x2a2018, fg: 0xf1d9a0, border: true });
let seed = 29; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/* 누르면 한 줄 설명(겉모습만) */
function info(id, name, x, z, hit, ax, az, ah, text, fixed) {
  if (!fixed) { z = ZM(z); az = ZM(az); if (PM && PM.inDS(x, z)) { x = PM.dsx(x); z = PM.dsz(z); } if (PM && PM.inDS(ax, az)) { ax = PM.dsx(ax); az = PM.dsz(az); } }
  G.addThing({ id: 'ds:' + id, label: name, aria: name + ' 설명 보기', x, z, ringY: .04, ringR: .001, hitY: hit[1] / 2, hit, labelY: hit[1] + .6, reach: 12, solid: true, ax, az, ah, enabled: () => true,
    act: () => { G.hint(name + ' · ' + text, 6400); G.emit('realSite', id); } });
}

/* ---------- 바닥 ---------- */
box(-35, -.62, 260, 260, .57, 64, C.base);                           // 원래 땅은 z 230까지라 남쪽을 더 깐다
raw(() => { ['sjdN', 'sjd', 'smr', 'jdg'].forEach(id => { const r = wk(id); if (r) floor(r, WALK); }); floor(wk('ddg'), BRICK); });
box(-57.5, -.21, 221.75, 81, .2, 67.5, YARD);                         // 궁 안 마당 흙
raw(() => ['dsg0', 'dsg0b', 'dsg1', 'dsg2a', 'dsg2', 'dsg3', 'dsg4'].forEach(id => { const r = wk(id); if (r) floor(r, PAVE, .214); }));
W.roadBand(Z, 3.5, 183, 20, 214, 'z');                               // 세종대로(차도)
W.roadBand(Z, -63, 72.3, 86, 6.6, 'x');                              // 새문안로(차도)
W.zebra(Z, -9.5, 71.5, 4.6, 5.6, 'x');
/* 돌담길 바닥 무늬: 벽돌 줄 */
for (let x = -98; x < -12; x += 2.4) box(x, .005, 260.5, .06, .006, 5.8, 0xb9a58c);

/* ---------- 덕수궁 담(돌담): 아래는 돌, 위는 회벽, 기와 ---------- */
const STONE = [0x9c9488, 0xa8a094, 0x8f877b, 0xb1a99c];
function doldam(x1, z1, x2, z2) {   // 곧은 담 한 줄(x 또는 z 방향)
  const alongX = z1 === z2, len = alongX ? Math.abs(x2 - x1) : Math.abs(z2 - z1), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
  box(cx, 0, cz, alongX ? len : 1.1, 1.5, alongX ? 1.1 : len, 0x9c9488);
  for (let t = -len / 2 + .5; t < len / 2 - .3; t += .9 + rnd() * .5) for (let y = .12; y < 1.4; y += .46) { const w = .6 + rnd() * .5;
    [-1, 1].forEach(s => box(alongX ? cx + t : cx + s * .56, y, alongX ? cz + s * .56 : cz + t, alongX ? w : .02, .38, alongX ? .02 : w, STONE[Math.floor(rnd() * 4)])); }
  box(cx, 1.5, cz, alongX ? len : .9, 1.2, alongX ? .9 : len, C.wall);
  W.ridge(Z, cx, 2.7, cz, len, .55, 1.6, .98, C.tile, alongX ? 0 : PI / 2);
}
const WA = DS.wall;
raw(() => {
doldam(WA.x1, WA.z2, WA.x2, WA.z2);                  // 남쪽(돌담길 쪽)
doldam(WA.x1, WA.z1, WA.x1, WA.z2);                  // 서쪽(정동길 쪽)
doldam(WA.x2, WA.z1, WA.x2, ZM(232));                // 동쪽(세종대로 쪽), 대한문 북쪽
doldam(WA.x2, ZM(244), WA.x2, WA.z2);                // 대한문 남쪽
W.wallRun(Z, WA.x1, WA.x2, WA.z1);                   // 북쪽
});

/* ---------- 대한문(동쪽 정문, 세종대로를 본다) ---------- */
const GT = DS.gate;
if (PM) PM.lit = false;   // 대한문 · 수문장 · 깃발 · 북은 데이터 자리(GT)
(function daehan() {
  const x = GT.x, z = GT.z;
  box(x, 0, z, 6, .4, 15, C.stoneD);
  [-1, 1].forEach(s => { box(x, .4, z + s * 4.1, 4.4, 3.0, 4.2, C.red); for (let k = 0; k < 3; k++) W.cyl(Z, x + 2.25, .4, z + s * (2.1 + k * 2.1), .2, 3.0, C.redD, 8); });
  [-1.6, 1.6].forEach(dz => W.cyl(Z, x + 2.25, .4, z + dz, .2, 3.0, C.redD, 8));
  box(x, 2.7, z, 4.4, .7, 3.4, C.red);
  box(x, 3.4, z, 5, .4, 14.6, C.green); box(x, 3.8, z, 7.4, .1, 16.6, C.cap); W.hip(Z, x, 3.85, z, 7.2, 2.2, 16.4, .5, C.tile);
  for (let k = 0; k < 3; k++) box(x + 3.3 + k * .4, 0, z, .4, .3 - k * .1, 4, C.stoneL);
})();
label('大漢門', GT.x + 2.56, 3.15, GT.z, 'E', 2.2);
/* 수문장(게임 속 연출): 대한문 양옆에 둘, 깃발 둘, 북 하나. 가까이 멈추면 한 번 인사 */
const pose0 = { speed: 0, phase: 0, gait: 0, time: 0, reachL: 0, reachR: .2, headY: 0, look: 0, bow: 0 };
const guards = [[GT.x + 3.4, GT.z - 3.6], [GT.x + 3.4, GT.z + 3.6]].map((p, i) => {
  const A = W.buildAvatar({ top: 0xb3322a, pants: 0x2a2a3a, shoe: 0x1d1a18, hair: 0x2a2320, lite: true, hat: 0x1d1a18 }); A.root.position.set(p[0], 0, p[1]); A.root.rotation.y = PI / 2; OUT.add(A.root);
  W.part(A.armR, W.uCyl, 0x6b4d36, 0, -.5, .1, .03, 1.6, .03);   // 창 자루
  const g = Object.assign({ A, x: p[0], z: p[1], bowT: 0, said: false, still: 0, t: i * 1.7 }, pose0); W.poseAvatar(A, g); return g; });
[[GT.x + 4.6, GT.z - 6.4, 0x2f5d9a], [GT.x + 4.6, GT.z + 6.4, 0xc8a12a]].forEach(f => { W.cyl(Z, f[0], 0, f[1], .05, 4.2, C.woodD, 6); box(f[0], 2.6, f[1] + (f[1] < GT.z ? .6 : -.6), .04, 1.4, 1.1, f[2]); });
W.cyl(Z, GT.x + 3.2, 0, GT.z - 6.6, .5, .5, C.woodD, 10); W.cyl(Z, GT.x + 3.2, .5, GT.z - 6.6, .45, .55, 0xa3402f, 12);
if (PM) PM.lit = true;
G.addThing({ id: 'ds:gate', label: '대한문', aria: '대한문 설명 보기', x: GT.x + 2.6, z: GT.z, ringY: .04, ringR: .001, hitY: 3.4, hit: [.4, 1.2, 3.6], labelY: 4.6, reach: 14, solid: false,
  ax: GT.x + 7.4, az: GT.z, ah: -PI / 2, enabled: () => true,
  act: () => { G.hint('대한문 · 덕수궁 정문. 실제로는 대한문 옆 매표소에서 관람권을 사요. 게임에서는 그냥 걸어 들어가요. 관람료 · 관람 시간 · 수문장 교대식 시간은 덕수궁 공식 안내를 확인하세요', 7200); G.emit('realSite', 'daehanmun'); } });
G.addThing({ id: 'ds:guard', label: '수문장', aria: '수문장에게 인사하기', x: guards[0].x, z: guards[0].z, ringY: .04, ringR: .45, hitY: .9, hit: [.7, 1.9, .7], labelY: 2.2, reach: 10, solid: true,
  ax: guards[0].x + 1.3, az: guards[0].z, ah: -PI / 2, enabled: () => true,
  act: () => { guards.forEach(g => { g.bowT = 1.2; }); G.hint('수문장이 인사해요 · 실제 덕수궁 수문장 교대식은 대한문 앞에서 열려요(시간은 공식 안내 확인). 여기서는 게임 속 연출이에요', 6000); } });

/* ---------- 궁 안: 금천교와 마른 물길 ---------- */
const ch = (z1, z2) => { const cz = (z1 + z2) / 2, d = z2 - z1; box(-37, -.24, cz, 3.2, .1, d, 0x8a8577); [-1, 1].forEach(s => box(-37 + s * 1.7, -.2, cz, .3, .34, d, C.stoneD)); };
ch(214, 232.4); ch(239.6, 254.4);
box(-37, 0, 236, 5.4, .14, 7.6, C.stoneL);
[-1, 1].forEach(s => { box(-37, .14, 236 + s * 3.55, 5.2, .1, .14, C.stoneD); for (let x = -39.4; x <= -34.5; x += 1.6) box(x, .14, 236 + s * 3.55, .2, .62, .2, C.stoneD); box(-37, .7, 236 + s * 3.55, 5.2, .08, .12, C.stoneD); });
label('금천교', -37, 1.25, 239.7, 'S', 1.6);

/* ---------- 중화문 · 중화전 ---------- */
(function junghwa() {
  const gx = -57, gz = 227.4;
  box(gx, 0, gz, 15, .35, 5.2, C.stoneD);
  [-1, 1].forEach(s => { box(gx + s * 4.6, .35, gz, 4.6, 2.8, 3.8, C.red); for (let k = 0; k < 3; k++) W.cyl(Z, gx + s * (2.5 + k * 2.1), .35, gz + 1.95, .18, 2.8, C.redD, 8); });
  box(gx, 2.55, gz, 4.6, .6, 3.8, C.red);
  box(gx, 3.15, gz, 14.6, .32, 4.4, C.green); W.hip(Z, gx, 3.47, gz, 16.6, 1.5, 7.2, .55, C.tile); W.ridge(Z, gx, 4.6, gz, 9, 1.0, 3.4, .6, C.tile);
  label('中和門', gx, 2.9, gz + 2.0, 'S', 1.8);
  W.corridor(Z, -69.8, 214, 22, true); W.corridor(Z, -44.2, 214, 22, true);
  const hx = -57;
  box(hx, 0, 197.5, 26, .5, 13, C.stoneD); box(hx, .5, 196.5, 22, .45, 10, C.stone);
  for (let k = 0; k < 3; k++) box(hx, k * .3, 204.6 - k * .45, 4.4, .32, .5, C.stoneL);
  box(hx, .95, 195.6, 18, 4.2, 7.6, C.red);
  for (let x = -8.4; x <= 8.5; x += 2.1) W.cyl(Z, hx + x, .95, 199.5, .24, 4.2, C.redD, 8);
  for (let x = -7.35; x <= 7.4; x += 2.1) box(hx + x, 1.3, 199.42, 1.5, 2.8, .05, 0x7b4a2a);
  box(hx, 5.15, 195.6, 19, .4, 8.6, C.green); box(hx, 5.55, 195.6, 23, .1, 12.6, C.cap);
  W.hip(Z, hx, 5.6, 195.6, 22.6, 2.4, 12.2, .55, C.tile); W.ridge(Z, hx, 7.6, 195.6, 12, 1.4, 4.4, .55, C.tile);
  [[-66, 203.4], [-48, 203.4]].forEach(a => { W.cyl(Z, a[0], 0, a[1], .55, .25, 0x4e4a3e, 10); W.cyl(Z, a[0], .25, a[1], .7, .7, 0x5b5a4a, 12, 1.15); });   // 드므(불 막는 물항아리)
  for (let z = 207; z <= 220.1; z += 2.6) [-59.6, -54.4].forEach(x => box(x, 0, z, .34, .55, .24, C.stoneL));   // 품계석
})();
label('中和殿', -57, 4.55, 199.62, 'S', 2.2);
/* 석어당(단청 없는 2층 목조) */
(function seogeo() {
  const x = -38.5, z = 212;
  box(x, 0, z, 6.6, .35, 5.4, C.stoneD); box(x, .35, z, 6, 2.4, 4.8, 0x9a7a58); box(x, 2.75, z, 6.6, .18, 5.4, 0x6b5844);
  box(x, 2.93, z, 5.4, 2.0, 4.2, 0xa8875f); W.ridge(Z, x, 4.93, z, 7.4, 1.3, 5.8, .7, C.tile);
  for (let k = -2; k <= 2; k++) W.cyl(Z, x + k * 1.4, .35, z + 2.45, .12, 2.4, 0x6b5844, 6);
})();
/* 함녕전(고종의 침전) */
(function hamnyeong() {
  const x = -27, z = 202;
  box(x, 0, z, 14, .45, 7.6, C.stoneD); box(x, .45, z - .4, 12, 2.9, 5.2, C.redL);
  for (let k = -5; k <= 5.1; k += 2) W.cyl(Z, x + k, .45, z + 2.3, .18, 2.9, C.redD, 8);
  box(x, 3.35, z - .4, 12.8, .3, 6, C.green); W.hip(Z, x, 3.65, z - .4, 15, 1.7, 8.4, .5, C.tile); W.ridge(Z, x, 5.0, z - .4, 8, 1.0, 3.2, .55, C.tile);
  for (let k = 0; k < 3; k++) box(x, k * .15, z + 4.1 + k * .3, 3, .16, .35, C.stoneL);
})();
label('咸寧殿', -27, 3.0, 204.62, 'S', 1.8);
/* 석조전(1910, 돌로 지은 서양식 건물)과 분수 정원 */
(function seokjo() {
  const x = -88, z = 206.5, ST = 0xeee8da, STD = 0xd9d1bf;
  box(x, 0, z, 18, .8, 10, STD); box(x, .8, z - .4, 16, 6.6, 8.2, ST);
  box(x, .8, z + 4.3, 13, .8, 1.8, STD); for (let k = 0; k < 4; k++) box(x, k * .2, z + 5.3 + k * .32, 6, .22, .4, STD);
  for (let u = -6; u <= 6.1; u += 1.71) W.cyl(Z, x + u, 1.6, z + 4.6, .3, 4.4, 0xf4efe4, 12);
  for (let u = -5.1; u <= 5.2; u += 1.71) { box(x + u, 2.0, z + 3.72, .9, 1.6, .05, 0x5d6a6e); box(x + u, 4.2, z + 3.72, .9, 1.2, .05, 0x5d6a6e); }
  box(x, 6.0, z + 4.4, 13.6, .9, 2.2, ST); box(x, 7.4, z - .4, 16.6, .35, 8.8, STD);
  W.ridge(Z, x, 6.9, z + 4.4, 2.4, 1.6, 13.4, .98, ST, PI / 2);   // 정면 삼각 지붕(박공)
  [-1, 1].forEach(s => { box(x + s * 7.2, .8, z - .4, 2, 7.0, 8.4, STD); });
  /* 분수 정원 */
  const fx = -88, fz = 230;
  W.cyl(Z, fx, 0, fz, 3.4, .55, STD, 24); W.cyl(Z, fx, .5, fz, 3.05, .06, C.water, 24); W.cyl(Z, fx, .5, fz, .7, 1.1, STD, 12); W.cyl(Z, fx, 1.6, fz, 1.1, .2, STD, 12); W.cyl(Z, fx, 1.8, fz, .3, .7, STD, 10);
  [[-94, 222], [-82, 222], [-94, 238], [-82, 238]].forEach(a => box(a[0], -.02, a[1], 3, .06, 5, C.grass));
})();
const jetMat = new THREE.MeshBasicMaterial({ color: 0xdff2f5, transparent: true, opacity: .6 }), jets = new THREE.Group(); jets.position.z = (PM ? PM.dsz(ZM(230)) : 230) - 230; if (PM) jets.position.x = PM.dsx(-88) + 88; OUT.add(jets);
for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, m = new THREE.Mesh(new THREE.CylinderGeometry(.03, .06, 1.0, 5), jetMat); m.position.set(-88 + Math.cos(a) * 1.9, 1.0, 230 + Math.sin(a) * 1.9); m.rotation.z = Math.cos(a) * .4; m.rotation.x = -Math.sin(a) * .4; jets.add(m); }
{ const m = new THREE.Mesh(new THREE.CylinderGeometry(.04, .08, 1.4, 6), jetMat); m.position.set(-88, 2.8, 230); jets.add(m); }
/* 궁 안 나무 */
[[-44, 250], [-54, 250], [-66, 250], [-76, 250], [-28, 251], [-74, 226], [-42, 228], [-94, 190.5], [-80, 196], [-34, 192], [-20, 214], [-72, 206], [-41, 202]].forEach(a => W.tree(Z, a[0], a[1], 1.0 + rnd() * .3));
[[-92, 250], [-48, 192], [-66, 191], [-20, 250]].forEach(a => W.pine(Z, a[0], a[1], 1.2));
guide(-21.4, 246.4, 'E', [['→ 함녕전 · 석어당'], ['↑ 중화전 · 석조전', PINE]]);
guide(-50, 239.6, 'E', [['→ 중화문 · 중화전'], ['↑ 석조전 · 분수 정원', PINE]]);

/* ---------- 세종대로 서쪽(광화문 사거리 → 대한문) ---------- */
[[-26, 92, 20, 12, 14, 0x8d939a], [-26, 109, 20, 14, 18, 0x9aa1a8], [-26, 128, 20, 16, 11, 0xa59d92], [-26, 148, 20, 14, 16, 0x7f8790]].forEach(b => W.bldg(Z, b[0], b[1], b[2], b[3], b[4], b[5]));
(function council() {   // 서울시의회 본관(1935년 지은 옛 부민관)
  const x = -27, z = 172;
  box(x, 0, z, 20, 8.4, 16, 0xcfc6b2); for (let f = 0; f < 3; f++) for (let u = -6; u <= 6.1; u += 2) box(x + 10.03, 1.2 + f * 2.4, z + u, .06, 1.3, 1.0, 0x5d6a6e);
  box(x + 7, 0, z - 6.4, 5, 15, 5, 0xc6bca6); box(x + 7, 15, z - 6.4, 5.4, .4, 5.4, 0x8f8a80);
  box(x, 8.4, z, 20.4, .4, 16.4, 0x8f8a80);
})();
label('서울시의회', -16.9, 3.0, 175, 'E', 2.4);
/* 광화문광장 양옆 실제 이름난 곳(2026-12-10 대표 '유명한 곳 광화문에 추가'): OSM 위치에 맞는 건물 벽에 이름 글자만. 로고 없음. 광장 안은 그대로 둔다 */
const bigName = (t, x, z, face, w) => W.sign(OUT, t, x, 6.2, z, face, { w, h: 1.15, bg: 0x2a2018, fg: 0xf1d9a0, border: true });
bigName('세종문화회관', -16.4, 48, 'E', 7.2);
bigName('대한민국역사박물관', 24.9, 30, 'W', 9.4);
bigName('KT 광화문빌딩', 24.9, 46, 'W', 7.4);
/* 동쪽: 청계광장, 사무실 건물, 서울광장, 서울도서관(옛 시청), 서울시청 */
box(24, -.2, 86, 20, .21, 12, C.stone); box(42, -.16, 86, 18, .12, 3.4, C.water); [-1, 1].forEach(s => box(42, -.12, 86 + s * 1.9, 18, .2, .4, C.stoneD));
guide(15.2, 80.6, 'W', [['청계광장 · 청계천 시작']]);
[[27, 108, 22, 14, 20, 0x8a96a3], [27, 130, 22, 16, 14, 0x9c9a94], [27, 152, 22, 14, 18, 0x7a8691], [27, 175, 22, 16, 12, 0xa8a399], [27, 198, 22, 14, 16, 0x8d939a]].forEach(b => W.bldg(Z, b[0], b[1], b[2], b[3], b[4], b[5]));
W.cyl(Z, 27, -.18, 238, 12.4, .2, C.stoneD, 40); W.cyl(Z, 27, -.15, 238, 11.6, .2, C.grass, 40);
guide(15.4, 233, 'W', [['서울광장'], ['→ 서울시청 · 서울도서관', PINE]]);
(function cityhall() {
  const x = 46, z = 238;
  box(x, 0, z, 8, 7.4, 20, 0xcdc3ad); box(x - 4.2, 0, z, 1.8, 10.4, 5.4, 0xc6bca6); box(x - 4.2, 10.4, z, 2.2, .4, 5.8, 0x8f8a80);
  box(x - 5.16, 8.2, z, .06, 1.2, 1.2, 0xf4ecd8); box(x - 5.2, 8.75, z, .04, .5, .07, 0x2a2420);   // 시계
  for (let f = 0; f < 2; f++) for (let u = -8; u <= 8.1; u += 2) if (Math.abs(u) > 3) box(x - 4.03, 1.4 + f * 2.8, z + u, .06, 1.6, 1.0, 0x5d6a6e);
  box(x, 7.4, z, 8.4, .4, 20.4, 0x8f8a80);
  box(60, 0, z, 14, 15, 28, C.glassD); box(54.4, 6, z, 4, 10, 28, C.glass); box(60, 15, z, 14.4, .4, 28.4, 0x9aa3a8);
})();
label('서울도서관(옛 시청)', 41.7, 6.2, 238, 'W', 3.2);
label('서울시청', 52.3, 13.2, 238, 'W', 2.2);

/* ---------- 새문안로 북쪽 · 정동 안쪽 블록 ---------- */
[[-96, 58, 16, 14, 12, 0x9aa1a8], [-78, 58, 16, 14, 16, 0x8d939a], [-60, 58, 16, 14, 10, 0xa59d92], [-44, 58, 12, 14, 14, 0x7f8790]].forEach(b => W.bldg(Z, b[0], b[1], b[2], b[3], b[4], b[5]));
[[-88, 100, 16, 16, 9, 0xa59d92], PM && PM.dsglLine ? [-63, 100, 12, 16, 12, 0x9aa1a8] : [-52, 100, 18, 16, 12, 0x9aa1a8], [-84, 130, 16, 14, 8, 0xb0a594]].forEach(b => W.bldg(Z, b[0], b[1], b[2], b[3], b[4], b[5]));
/* 성공회 서울주교좌성당(로마네스크 양식). 12-10 밤: 덕수궁길을 실제처럼 북동쪽으로 휘게 하면서 길 자리(-60, 200)에서 길 동쪽 · 서울시의회 서쪽으로 옮김.
   실제 자리(-23, 235)는 게임 덕수궁 안이라, 길과 시의회 사이 같은 차례(길 → 성당 → 시의회)로 둔다. 숫자는 새 좌표(raw) */
const AGC = PM && PM.dsglLine ? { x: -47, z: 209.5 } : null;
(AGC ? raw : f => f())(function anglican() {
  const x = AGC ? AGC.x : -60, z = AGC ? AGC.z : 156;
  box(x, 0, z, 8, 6, 20, 0xc9b9a0); W.ridge(Z, x, 6, z, 20.6, 2.4, 9, .9, 0xa3533c, PI / 2);
  box(x, 0, z + 2, 16, 5, 6, 0xc9b9a0); W.ridge(Z, x, 5, z + 2, 16.6, 2.0, 6.8, .9, 0xa3533c);
  W.cyl(Z, x, 0, z - 10, 3.6, 5.4, 0xc9b9a0, 16); box(x + 3, 0, z + 9, 3, 9, 3, 0xc2b196); W.hip(Z, x + 3, 9, z + 9, 3.6, 1.6, 3.6, .1, 0xa3533c);
  if (AGC) label('성공회 서울주교좌성당', x - 8.05, 3.2, z + 2, 'W', 3.6);
});
{ const DG = PM && PM.dsglLine, near = a => { const z = ZM(a[1]), x = PM.inDS(a[0], z) ? PM.dsx(a[0]) : a[0], qz = PM.inDS(a[0], z) ? PM.dsz(z) : z;
    if (AGC && Math.abs(x - AGC.x) < 10.5 && Math.abs(qz - AGC.z) < 13) return true; if (qz > 212 && qz < 226 && x > -73 && x < -17) return true;
    for (let i = 1; i < DG.length; i++) { const p = DG[i - 1], q = DG[i], dx = q[0] - p[0], dz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (qz - p[1]) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - p[0] - t * dx, qz - p[1] - t * dz) < 3.5) return true; } return false; };
  [[-70, 180], [-46, 180], [-90, 160], [-36, 140], [-92, 112], [-66, 120], [-40, 120]].filter(a => DG ? !near(a) : Math.abs(a[0] + 75.6) > 2.5).forEach(a => W.tree(Z, a[0], a[1], 1.1)); }
/* 정동길 · 새문안로 서쪽 꺾임(2026-12-10 실제 길대로): 길은 plaza-real.js가 OSM 선으로 깔았다(jdl · dsgl · smw).
   여기 숫자는 새 좌표 그대로(raw). 정동제일교회는 실제처럼 정동 로터리 북서쪽, 정동길 남서쪽 */
raw(() => {
  /* 새문안로 · 정동길 · 덕수궁길 사이(정동 안쪽) 건물 */
  [[-91, 172, 16, 12, 9, 0x9aa1a8], [-90, 196, 18, 14, 12, 0xa59d92], [-95, 224, 14, 14, 8, 0x8d939a], [-88, 248, 10, 12, 7, 0xb0a594], [-114, 214, 12, 12, 10, 0x7f8790]].forEach(b => W.bldg(Z, b[0], b[1], b[2], b[3], b[4], b[5]));
  /* 정동길 남서쪽 · 새문안로 북서쪽 */
  [[-134, 248, 14, 12, 9, 0x9aa1a8], [-146, 228, 12, 14, 12, 0x8d939a], [-130, 165, 14, 12, 14, 0xa59d92], [-150, 186, 12, 12, 8, 0x7f8790]].forEach(b => W.bldg(Z, b[0], b[1], b[2], b[3], b[4], b[5]));
  (function chungdong() {   // 정동제일교회(1897년 붉은 벽돌 예배당)
    const x = -106, z = 270, BR = 0x9c4a3a;
    box(x, 0, z, 12, 5.4, 10, BR); W.ridge(Z, x, 5.4, z, 12.6, 3.0, 10.6, .92, 0x4a4f57);
    box(x + 7, 0, z - 4, 3, 9.6, 3, BR); W.hip(Z, x + 7, 9.6, z - 4, 3.4, 3.2, 3.4, .02, 0x4a4f57); W.cyl(Z, x + 7, 12.8, z - 4, .04, .9, 0xe9e2cf, 4);
    for (let u = -3; u <= 3.1; u += 2) box(x + 6.03, 1.4, z + u + 1, .06, 2.6, .8, 0x5d6a6e);
  })();
  label('정동제일교회', -99.2, 3.4, 266.5, 'E', 2.6);
  /* 길가 나무: 정동길 양옆, 덕수궁길 서쪽 */
  const JD = [[-80, 279], [-88, 265.5], [-98, 257.5], [-109, 249.5], [-120, 241], [-129, 230], [-135, 217]];
  for (let i = 1; i < JD.length; i++) { const a = JD[i - 1], b = JD[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
    [-1, 1].forEach(s => { const t = .5, x = a[0] + (b[0] - a[0]) * t + nx * s * 2.6, z = a[1] + (b[1] - a[1]) * t + nz * s * 2.6; if (!(Math.abs(x + 106) < 8 && Math.abs(z - 270) < 7)) W.tree(Z, x, z, .95); }); }
  for (let z = 160; z < 282; z += 13) W.tree(Z, -78.4, z, .9);
  guide(-78.6, 284.6, 'E', [['↖ 정동길 · 새문안로'], ['↑ 덕수궁길'], ['→ 덕수궁 돌담길', PINE]]);
});
info('chungdong', '정동제일교회', -100, 270, [.6, 6, 6], -96.5, 263, -PI * .75, '1897년 지은 붉은 벽돌 예배당이 남아 있는 교회. 게임에서는 겉모습만 있어요', true);

/* ---------- 돌담길 남쪽: 서울시립미술관, 건물, 가로수 · 벤치 · 등 ---------- */
(function sema() {   // 서울시립미술관(옛 대법원 건물 정면)
  const x = -72, z = 278, BR = 0x9a5b43;
  box(x, 0, z, 26, 6.4, 10, BR); box(x, 6.4, z, 26.4, .4, 10.4, 0xd9cfbb);
  for (let k = -1; k <= 1; k++) { box(x + k * 3, 0, z - 5.03, 2.2, 3.4, .06, 0x2a2420); box(x + k * 3, 3.4, z - 5.03, 1.5, .5, .06, 0x2a2420); box(x + k * 3, 3.9, z - 5.03, .8, .3, .06, 0x2a2420); }
  for (let u = -11; u <= 11.1; u += 2.4) if (Math.abs(u) > 5) { box(x + u, 1.2, z - 5.03, 1.0, 1.6, .06, 0x5d6a6e); box(x + u, 3.8, z - 5.03, 1.0, 1.6, .06, 0x5d6a6e); }
  box(x, -.2, 268.5, 6, .21, 9, C.stone);
})();
label('서울시립미술관', -72, 5.4, 272.9, 'N', 3.0);
[[-40, 277, 22, 12, 10, 0x9aa1a8], [-20, 277, 14, 12, 16, 0x8d939a], [-100, 279, 12, 12, 8, 0xa59d92]].forEach(b => W.bldg(Z, b[0], b[1], b[2], b[3], b[4], b[5]));
const lampPos = [];
for (let x = -100; x < -14; x += 9) { W.tree(Z, x, 265.2, .9 + rnd() * .2); }
for (let x = -96; x < -14; x += 18) { W.cyl(Z, x + 4.5, 0, 264.6, .06, 2.6, 0x2f3338, 8); box(x + 4.5, 2.6, 264.6, .38, .5, .38, 0xf3e3c0); lampPos.push([PM ? PM.dsx(x + 4.5) : x + 4.5, ZM(264.6)]);
  box(x + 9, .4, 264.4, 1.8, .08, .5, C.woodD); box(x + 9, 0, 264.4, .1, .4, .4, GREY); }
[[-11, 120], [-11, 160], [-11, 200], [-60, 80.6]].forEach(a => { W.cyl(Z, a[0] - (a[0] < -100 ? 1.6 : 0) - (a[0] === -11 ? 1.6 : 0), 0, a[1] + (a[1] === 80.6 ? .6 : 0), .06, 2.6, 0x2f3338, 8); });
guide(-60, 264.6, 'E', [['덕수궁 돌담길', 0x2a2018]]);
W.sign(OUT, '옛 이야기: 연인이 함께 걸으면 헤어진다는 말이 있었대요', -59.95, 2.1, 264.6, 'E', { w: 4.8, h: .36, bg: 0xf4ecd8, fg: 0x3b2a20 });
guide(-12.6, 251, 'N', [['→ 덕수궁 돌담길'], ['↑ 광화문광장', PINE]]);
guide(-9.5, 264.4, 'N', [['↓ 숭례문 · 서울역(준비 중)', GREY]]);
guide(-12.6, 82.6, 'N', [['↓ 덕수궁 대한문 · 서울광장'], ['← 새문안로 · 정동길', PINE]]);

/* ---------- 누르면 설명 ---------- */
info('junghwajeon', '중화전', -57, 199.6, [18, 5, .8], -57, 205.6, PI, '덕수궁의 으뜸 전각. 1902년 지었고 1904년 불탄 뒤 단층으로 다시 지었어요. 게임에서는 겉모습만 있어요');
info('seokjojeon', '석조전', -88, 210.6, [13, 6, .8], -88, 216.4, PI, '1910년 완공한 돌로 지은 서양식 건물. 지금은 대한제국역사관이에요. 게임에서는 겉모습만 있어요');
info('hamnyeongjeon', '함녕전', -27, 204.6, [12, 3.4, .8], -27, 208.6, PI, '고종이 머물던 침전. 1919년 고종이 이곳에서 세상을 떠났어요. 게임에서는 겉모습만 있어요');
info('seogeodang', '석어당', -38.5, 214.5, [6, 4.6, .6], -33.4, 214.5, -PI / 2, '단청을 칠하지 않은 2층 목조 건물. 게임에서는 겉모습만 있어요');
info('sema', '서울시립미술관', -72, ZM(272.9), [8, 4, .6], -70, ZM(260.5), 0, '옛 대법원 건물의 정면을 남긴 미술관이에요. 돌담길 끝 정동 쪽. 게임에서는 겉모습만 있어요', true);
info('cityhall', '서울시청 · 서울광장', 15.2, 238, [.6, 3, 4], -9.6, 238, PI / 2, '대한문 건너편. 앞쪽 옛 청사는 서울도서관, 뒤쪽 유리 건물이 지금의 시청이에요. 게임에서는 건너가지 않아요');

/* ---------- 밤 등 · 분수 · 수문장 ---------- */
const glow = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc56a, transparent: true, opacity: .25, depthWrite: false, blending: THREE.AdditiveBlending }), lampPos.length);
const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v3 = new THREE.Vector3(), sc = new THREE.Vector3(.7, .7, .7);
lampPos.forEach((a, i) => { m4.compose(v3.set(a[0], 2.85, a[1]), q0, sc); glow.setMatrixAt(i, m4); }); glow.visible = false; OUT.add(glow);
if (PM) { PM.lit = false; PM.dsOn = false; }
const m = W.flushZone(Z); if (m) OUT.add(m);
const near = () => P.z > 60 && P.z < 330 && P.x > -140 && P.x < 70;
let ft = 0;
G.hooks.update.push(dt => {
  const on = near() && !G.indoor(); jets.visible = on; guards.forEach(g => { g.A.root.visible = on; });
  const n = on && X.isNight(); if (glow.visible !== n) glow.visible = n;
  if (!on) return; ft += dt;
  jets.children.forEach((j, i) => { j.scale.y = .8 + .3 * Math.sin(ft * 2.4 + i); });
  const k = Math.min(1, dt * 6);
  guards.forEach(g => { g.t += dt; if (g.bowT > 0) g.bowT = Math.max(0, g.bowT - dt); g.bow = .24 * Math.sin(PI * Math.min(1, g.bowT / 1.2));
    const d = Math.hypot(P.x - g.x, P.z - g.z);
    if (d < 3 && P.speed < .05 && P.mode === 'free') g.still += dt; else g.still = 0;
    if (g.still > .6 && !g.said) { g.said = true; g.bowT = 1.2; } if (d > 6) g.said = false;
    g.headY += ((d < 5 ? G.clamp(G.angDiff(Math.atan2(P.x - g.x, P.z - g.z), PI / 2), -.8, .8) : 0) - g.headY) * k; W.poseAvatar(g.A, g); });
});
/* 걸어서 지나는 문: 카메라가 문루 지붕 속으로 들어가지 않고 아바타 뒤 낮은 눈높이로 문 아래를 지나간다(game.js gateNear) */
{ const at = (x, z) => { z = ZM(z); if (PM && PM.inDS(x, z)) { x = PM.dsx(x); z = PM.dsz(z); } return { x, z }; }, j = at(-57, 227.4), j2 = wk('dsg2a');
  G.hooks.camGates.push({ id: 'daehan', x: GT.x, z: GT.z, ax: 'x', hd: 3.2, hw: 1.6 });
  G.hooks.camGates.push({ id: 'junghwa', x: j2 ? (j2.x1 + j2.x2) / 2 : j.x, z: j.z, ax: 'z', hd: 2.6, hw: j2 ? (j2.x2 - j2.x1) / 2 : 2.4 }); }
api.deoksu = { on: true, guards, gate: GT, walk: ['sjdN', 'sjd', 'smr', 'ddg', 'dsg0', 'dsg0b', 'dsg1', 'dsg2a', 'dsg2', 'dsg3', 'dsg4'] };
});
})();
