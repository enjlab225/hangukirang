/* 한국이랑 · 서촌이랑 동네 기능 28: 경복궁 흥례문 앞마당(data.js realMap.links.forecourt)
   실제 순서: 광화문을 지나면 넓은 앞마당 → 동쪽 매표소에서 관람권 → 흥례문 → 영제교. 앞마당 서쪽 계단으로 내려가면 국립고궁박물관.
   게임 지도에서는 광화문과 흥례문이 붙어 있어서, 앞마당은 따로 떨어진 자리에 짓고 문으로 오간다(가게 실내와 같은 방식).
   - 관람 입구(광화문 앞) → 앞마당 남쪽(광화문 안쪽)에 선다
   - 매표소: 관람권 받기(게임에서는 무료, 한국 시간 하루 동안). 실제 관람료 · 시간은 공식 안내를 보라고 적는다
   - 흥례문: 관람권이 있으면 궁 안(금천 앞마당)으로. 없으면 매표소 쪽을 알려 준다
   - 광화문(남쪽): 나가기 → 광화문 앞 큰길
   - 국립고궁박물관: 겉모습과 이름만 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, C = W.C, P = G.P, S = G.S(), R = D.realMap, FC = R && R.on && R.links && R.links.forecourt;
if (!FC || !FC.inside) { api.forecourt = { on: false }; return; }
const Z = 'fc28', OUT = G.outG, PI = Math.PI, X0 = FC.x, Z0 = FC.z;
const box = (x, y, z, sx, sy, sz, col) => W.box(Z, X0 + x, y, Z0 + z, sx, sy, sz, col);
const kst = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const hasTicket = () => S.palaceTicket === kst();
const inFC = (x, z) => D.walk.some(r => r.fc && x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2);

/* ---------- 바닥: 박석 마당, 가운데 어도(조금 높은 세 갈래 길), 박물관 쪽 길 ---------- */
box(-12, -.32, 0, 150, .1, 130, C.grass || 0xa9b88a);   // 앞마당 둘레 땅(빈 하늘이 안 보이게)
box(0, -.22, 2, 62, .22, 36, 0xb9b3a2);
box(0, -.2, 3, 48.4, .215, 28, 0xcfc8b6);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 190; i++) { const x = -23 + rnd() * 46, z = -10 + rnd() * 26, w = .8 + rnd() * 1.6, d = .6 + rnd() * 1.2; box(x, .015, z, w, .012, d, rnd() < .5 ? 0xd9d3c4 : 0xc4bdac); }
box(0, 0, 3, 6.2, .05, 28, 0xd8d1c0); box(0, .05, 3, 2.2, .04, 28, 0xe3ddce);
box(-32, -.2, 0, 16.4, .215, 4.8, 0xd3ccbc); box(-47, -.2, 0, 14.4, .215, 18.4, 0xd6d0c1);
for (let i = 0; i < 5; i++) box(-26.4 - i * .5, .02 + i * .0, 0, .45, .02, 4.6, 0xb9b19f);   // 박물관 쪽 계단 턱(낮게)

/* ---------- 북쪽: 흥례문(남쪽 얼굴) ---------- */
(function heungrye() {
  const z = -13.2;
  box(0, 0, z, 23, .45, 4.8, C.stoneD);
  [-1, 1].forEach(s => { box(s * 6.6, .45, z, 9.2, 3.3, 3.4, C.red); for (let x = 2.2; x <= 11; x += 2.2) W.cyl(Z, X0 + s * x, .45, Z0 + z + 1.75, .2, 3.3, C.redD, 8); });
  [-1.5, 1.5].forEach(x => W.cyl(Z, X0 + x, .45, Z0 + z + 1.75, .2, 3.3, C.redD, 8));
  box(0, .45, z + .2, 2.6, 3.0, 3.0, 0x2a2420);   // 가운데 칸: 열린 문
  box(0, 3.75, z, 22.6, .35, 3.8, C.green); box(0, 4.1, z, 26, .1, 7.2, C.cap); W.hip(Z, X0, 4.15, Z0 + z, 25.6, 1.3, 6.9, .6, C.tile);
  box(0, 5.4, z, 15, 1.2, 3.2, C.red); box(0, 6.6, z, 15.2, .3, 3.4, C.green); W.ridge(Z, X0, 6.9, Z0 + z, 18.6, 2.0, 5.6, .58, C.tile);
  [-1, 1].forEach(s => W.wallRun(Z, X0 + s * 11.6, X0 + s * 24.8, Z0 + z));
})();
W.sign(OUT, '興禮門', X0, 5.95, Z0 - 11.55, 'S', { w: 2.0, h: .8, bg: 0x1d1a18, fg: 0xe9c46a, border: true });
/* ---------- 남쪽: 광화문(안쪽 얼굴). 세 홍예 가운데가 나가는 길. 카메라(사람 뒤 7.2)가 문 안에 들어가지 않게 걷는 끝(+9.6)보다 넉넉히 남쪽 ---------- */
(function gwanghwa() {
  const z = 21.6;
  box(0, 0, z, 30, 5.6, 7, C.stone || 0xd9d3c4); box(0, 5.6, z, 30.4, .3, 7.4, C.stoneD);
  [-6, 0, 6].forEach(x => box(x, 0, z - 3.52, x ? 2.6 : 3.2, x ? 3.4 : 3.9, .06, 0x2a2420));
  box(0, 5.9, z, 16, 2.4, 4.4, C.red); for (let x = -7; x <= 7.1; x += 2.33) W.cyl(Z, X0 + x, 5.9, Z0 + z - 2.25, .22, 2.4, C.redD, 8);
  box(0, 8.3, z, 16.6, .35, 5, C.green); W.hip(Z, X0, 8.65, Z0 + z, 21, 1.6, 9.6, .6, C.tile);
  box(0, 10.25, z, 11, 1.7, 3.4, C.red); box(0, 11.95, z, 11.4, .3, 3.8, C.green); W.ridge(Z, X0, 12.25, Z0 + z, 15, 2.4, 6.6, .58, C.tile);
  [-1, 1].forEach(s => W.wallRun(Z, X0 + s * 15, X0 + s * 24.8, Z0 + z - 2.6));
})();
/* ---------- 동 · 서 담(서쪽은 박물관 가는 길로 트임) ---------- */
const wallZ = (x, z1, z2) => { const len = Math.abs(z2 - z1), cz = (z1 + z2) / 2; box(x, 0, cz, 1.0, .8, len, C.wallBase); box(x, .8, cz, .8, 2.1, len, C.wall); W.ridge(Z, X0 + x, 2.9, Z0 + cz, len, .55, 1.5, .98, C.tile, PI / 2); };
wallZ(24.8, -13.2, 19); wallZ(-24.8, -13.2, -2.8); wallZ(-24.8, 2.8, 19);
box(-34, 0, -2.9, 12, 1.1, .3, C.wall); box(-34, 0, 2.9, 12, 1.1, .3, C.wall);   // 박물관 길 양쪽 낮은 담
/* 담 너머 소나무, 멀리 북악산(앞마당에 있을 때만 보인다) */
[[-20, -17], [-14, -19], [14, -19], [20, -17], [-29, -9], [29, -9], [29, 6], [-30, 8], [29, 15], [-30, 15]].forEach(a => W.pine(Z, X0 + a[0], Z0 + a[1], 1.4));
const far = new THREE.Mesh(new THREE.CylinderGeometry(.06, 1, 1, 16), new THREE.MeshLambertMaterial({ color: 0x8ea79b, fog: false }));
far.scale.set(260, 40, 70); far.position.set(X0 + 10, 16, Z0 - 230); far.visible = false; OUT.add(far);

/* ---------- 매표소(동쪽) ---------- */
const TK = { x: 20.6, z: -2 };
box(TK.x + 1.2, 0, TK.z, 4.2, 2.6, 7, C.plaster); box(TK.x + 1.2, 0, TK.z, 4.3, .5, 7.1, C.wallBase);
W.ridge(Z, X0 + TK.x + 1.2, 2.6, Z0 + TK.z, 8.4, 1.1, 5.4, .82, C.tile, PI / 2);
[-2, 0, 2].forEach(k => { box(TK.x - .92, .95, TK.z + k, .06, .9, 1.4, C.glass); box(TK.x - .96, .9, TK.z + k, .1, .08, 1.5, C.woodD); });
box(TK.x - 1.1, .85, TK.z, .4, .06, 6.4, C.woodD);
D.blocks.push({ id: 'ticketbooth', x1: X0 + TK.x - .9, x2: X0 + TK.x + 3.4, z1: Z0 + TK.z - 3.6, z2: Z0 + TK.z + 3.6 });
W.sign(OUT, '매표소', X0 + TK.x - .97, 2.15, Z0 + TK.z, 'W', { w: 1.6, h: .48, bg: 0x2f4b6e, fg: 0xfff3d6, border: true });
W.sign(OUT, '관람권 · 게임에서는 무료', X0 + TK.x - .97, 1.75, Z0 + TK.z - 2, 'W', { w: 1.9, h: .28, bg: 0xf4ecd8, fg: 0x3b2a20 });
/* ---------- 국립고궁박물관(서쪽 마당의 북쪽, 남쪽을 보는 정면 · 겉모습만). 화면이 늘 북쪽을 보므로 정면을 남쪽으로 ---------- */
const MU = { x: -47, z: -14.6 };
box(MU.x, -.2, MU.z + 2.4, 24, .215, 6, C.stoneD);
box(MU.x, 0, MU.z, 24, .5, 6.4, C.stoneD); box(MU.x, .5, MU.z - .4, 22, 4.6, 5.6, 0xe9e4d8);
for (let x = -9; x <= 9.1; x += 3) box(MU.x + x, 1.0, MU.z + 2.42, 1.8, 3.2, .06, C.glassD);
box(MU.x, 5.1, MU.z - .4, 23.4, .3, 6.6, 0x8f8a80); W.ridge(Z, X0 + MU.x, 5.4, Z0 + MU.z - .4, 25, 1.6, 8.4, .82, C.tile);
for (let i = 0; i < 3; i++) box(MU.x, .02 + i * .08, MU.z + 3.6 + i * .5, 8, .08, .5, C.stoneL);
[[-58.5, -8], [-35.5, -8], [-58.5, 6], [-35.5, 6]].forEach(a => W.tree(Z, X0 + a[0], Z0 + a[1], 1.0));
box(-47, 0, 9.4, 14.4, .9, .3, C.wall);
W.sign(OUT, '국립고궁박물관', X0 + MU.x, 4.2, Z0 + MU.z + 2.46, 'S', { w: 3.4, h: .56, bg: 0x2a2018, fg: 0xf1d9a0, border: true });
W.sign(OUT, (D.interiors['rs-gogung'] ? '조선 왕실 유물 박물관 · 들어가 둘러봐요' : '조선 왕실 유물 박물관 · 게임에서는 겉모습만'), X0 + MU.x, 3.6, Z0 + MU.z + 2.46, 'S', { w: 3.6, h: .3, bg: 0xf4ecd8, fg: 0x3b2a20 });
/* ---------- 안내 표지 ---------- */
const post = (x, z) => W.cyl(Z, X0 + x, 0, Z0 + z, .05, 2.6, 0x4a4f57, 8);
post(-21.5, 6.5); W.sign(OUT, '← 국립고궁박물관', X0 - 21.5, 2.3, Z0 + 6.55, 'S', { w: 2.3, h: .4, bg: 0x2f5d50, fg: 0xfff3d6 });
W.sign(OUT, '→ 매표소 · ↑ 흥례문', X0 - 21.5, 1.85, Z0 + 6.55, 'S', { w: 2.3, h: .4, bg: 0x2f4b6e, fg: 0xfff3d6 });
post(4.2, 6.2); W.sign(OUT, '흥례문 앞마당', X0 + 4.2, 2.3, Z0 + 6.25, 'S', { w: 2.0, h: .42, bg: 0x1d1a18, fg: 0xe9c46a, border: true });
W.sign(OUT, '관람권은 오른쪽 매표소에서', X0 + 4.2, 1.86, Z0 + 6.25, 'S', { w: 2.4, h: .32, bg: 0xf4ecd8, fg: 0x3b2a20 });
/* 밤 등불 */
const lampPos = [[-8, -9], [8, -9], [-8, 4], [8, 4], [-20, -9], [20, -9], [-46, -7], [-46, 7]];
lampPos.forEach(a => { W.cyl(Z, X0 + a[0], 0, Z0 + a[1], .07, 1.6, C.woodD, 6); box(a[0], 1.6, a[1], .42, .5, .42, 0xf3e3c0); });
const glow = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc56a, transparent: true, opacity: .25, depthWrite: false, blending: THREE.AdditiveBlending }), lampPos.length);
const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v3 = new THREE.Vector3(), sc = new THREE.Vector3(.6, .6, .6);
lampPos.forEach((a, i) => { m4.compose(v3.set(X0 + a[0], 1.85, Z0 + a[1]), q0, sc); glow.setMatrixAt(i, m4); }); glow.visible = false; OUT.add(glow);

const m = W.flushZone(Z); if (m) OUT.add(m);

/* ---------- 누르는 것: 매표소 창구, 흥례문, 광화문(나가기), 박물관 ---------- */
G.addThing({ id: 'fc:ticket', label: '매표소 · 관람권', aria: '매표소에서 경복궁 관람권 받기', x: X0 + TK.x - 1.1, z: Z0 + TK.z, ringY: .04, ringR: .5, hitY: 1.2, hit: [.8, 2.4, 6.6], labelY: 2.7, reach: 12, solid: true,
  ax: X0 + TK.x - 2.2, az: Z0 + TK.z, ah: -PI / 2, enabled: () => true,
  act: () => {
    if (hasTicket()) { G.hint('오늘 관람권이 이미 있어요. 북쪽 흥례문으로 들어가요', 3800); return; }
    S.palaceTicket = kst(); G.saveNow(); if (G.sfx && G.sfx.coin) G.sfx.coin();
    G.hint('경복궁 관람권을 받았어요(게임에서는 무료, 오늘 하루). 실제 관람료 · 관람 시간은 경복궁 공식 안내를 확인하세요. 이제 북쪽 흥례문으로 들어가요', 6400); G.emit('palaceTicket');
  } });
G.addThing({ id: 'fc:heungrye', label: '흥례문 · 들어가기', aria: '흥례문 지나 궁 안으로 들어가기', x: X0, z: Z0 - 11.0, ringY: .08, ringR: 1.2, hitY: 1.8, hit: [3.2, 3.4, .8], labelY: 3.6, reach: 12, solid: true,
  ax: X0, az: Z0 - 9.6, ah: PI, enabled: () => true,
  act: () => {
    if (!hasTicket()) { S.palaceTicket = kst(); G.saveNow(); G.emit('palaceTicket'); G.hint('관람권을 받고 들어가요(게임에서는 무료, 오늘 하루). 실제 관람료 · 관람 시간은 경복궁 공식 안내를 확인하세요', 5600); }   // 묻거나 되돌려 보내지 않는다(12-11 대표). 매표소는 그대로 둔다
    G.warp(FC.inside);
  }, walkIn: (x, z) => inFC(P.x, P.z) && Math.abs(x - X0) < 12 && z < Z0 - 11.6 && z > Z0 - 60 });
G.addThing({ id: 'fc:out', label: '광화문 · 나가기', aria: '광화문 지나 광화문 앞 큰길로 나가기', x: X0, z: Z0 + 17.9, ringY: .08, ringR: 1.2, hitY: 1.8, hit: [3.4, 3.6, .8], labelY: 4.4, reach: 12, solid: true,
  ax: X0, az: Z0 + 9.2, ah: 0, enabled: () => true, act: () => G.warp({ x: 0, z: -4.4, h: 0 }),
  walkIn: (x, z) => inFC(P.x, P.z) && Math.abs(x - X0) < 14 && z > Z0 + 10.2 && z < Z0 + 40 });
G.addThing({ id: 'fc:museum', label: '국립고궁박물관', aria: '국립고궁박물관 설명 보기', x: X0 + MU.x, z: Z0 + MU.z + 2.5, ringY: .04, ringR: .001, hitY: 1.6, hit: [6, 3.2, .6], labelY: 3.2, reach: 12, solid: true,
  ax: X0 + MU.x, az: Z0 + MU.z + 6.6, ah: PI, enabled: () => true,
  act: () => { G.hint('국립고궁박물관 · 조선 왕실 유물을 모은 박물관이에요. 실제로는 흥례문 앞마당 서쪽 계단으로 내려가요. 게임에서는 겉모습만 있어요', 6400); G.emit('realSite', 'gogung'); } });

/* 앞마당에 있을 때만 먼 산 · 밤 등불 */
G.hooks.update.push(() => { const here = inFC(P.x, P.z) && !G.indoor(); if (far.visible !== here) far.visible = here; const n = here && X.isNight(); if (glow.visible !== n) glow.visible = n; });
api.forecourt = { on: true, inFC, hasTicket, ticketDay: kst, spawn: Object.assign({}, D.doors.find(d => d.id === 'palace-in').to), inside: FC.inside };
});
})();
