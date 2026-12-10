/* 한국이랑 · 서촌이랑 동네 기능 20: 경복궁 안쪽을 실제 순서대로 — 흥례문, 근정전 뒤 사정전·강녕전·교태전, 경회루 동쪽 물가길, 향원정 연못.
   실제 배치(OSM·국가유산청 자료, 조사표 seochon/RESEARCH.md): 광화문 → 흥례문 → 영제교 → 근정문 → 근정전 → 사정전 → 강녕전 → 교태전이 남북 한 줄,
   경회루는 사정전·강녕전 서쪽 연못 안, 향원정은 다시 가운데 줄 북쪽 연못 안. 거리는 모바일에서 걷기 좋게 줄였다.
   경회루 2층·향원정(취향교)은 특별관람 때만 들어가서 다리는 걷는 구역에 넣지 않고 줄을 쳐 둔다.
   가을 테마(가상 연출): 잎이 남은 나무와 떨어진 잎, 물가의 낙엽, 연잎, 천천히 도는 잉어, 은은한 물결, 밤의 석등.
   모델은 단순화했다. 반복되는 잎·자갈·연잎·잉어는 인스턴스로 묶어 그린다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, W = G.W, P = G.P, hooks = G.hooks, C = W.C;
const Z = 'pal2';
let seed = 20261207; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const HY = { x: -2, z: -172, r: 11, isl: 3.2 };                       // 향원정 연못
const GH = { x1: (HG.data.realMap && HG.data.realMap.on && HG.data.realMap.links) ? -58.4 : -72, x2: -23, z1: -120, z2: -72, cx: -44, cz: -92 };  // 경회루 연못(world.js) — 동쪽 끝은 물가길
const PATH = { x1: -23.0, x2: -19.6, z1: -160.2, z2: -66 };           // data.js walk p5
const AUT = [0xb5452b, 0xc9653a, 0xd98a3a, 0xd9a93a, 0xe6c25a, 0x9c6a3a];

/* ---------- 땅: 근정전 뒤 마당과 향원정 둘레 ---------- */
W.box(Z, -2, -.2, -142, 40, .2, 100, C.sand);
W.box(Z, -2, -.2, -127, 4.2, .21, 58, 0xd8d1c0);   // 가운데 길(어도 느낌의 밝은 돌)

/* ---------- 흥례문: 광화문 안쪽 두 번째 문. 들어오면 등 뒤에 있다 ---------- */
(function heungrye() {
  const z = -15.6;
  W.box(Z, 0, 0, z, 23, .45, 4.8, C.stoneD);
  [-1, 1].forEach(s => { W.box(Z, s * 6.6, .45, z, 9.2, 3.3, 3.4, C.red); for (let x = 2.2; x <= 11; x += 2.2) W.cyl(Z, s * x, .45, z - 1.75, .2, 3.3, C.redD, 8); });
  [-1.5, 1.5].forEach(x => W.cyl(Z, x, .45, z - 1.75, .2, 3.3, C.redD, 8));
  W.box(Z, 0, 3.75, z, 22.6, .35, 3.8, C.green); W.box(Z, 0, 4.1, z, 26, .1, 7.2, C.cap); W.hip(Z, 0, 4.15, z, 25.6, 1.3, 6.9, .6, C.tile);
  W.box(Z, 0, 5.4, z, 15, 1.2, 3.2, C.red); W.box(Z, 0, 6.6, z, 15.2, .3, 3.4, C.green); W.ridge(Z, 0, 6.9, z, 18.6, 2.0, 5.6, .58, C.tile);
  [-1, 1].forEach(s => W.wallRun(Z, s * 11.6, s * 15.2, z));
})();

/* ---------- 근정전 뒤: 사정전 · 강녕전 · 교태전(관람객은 마당을 지나지만, 이번 미리보기에서는 겉모습만. 건물 안은 실제로도 못 들어간다) ---------- */
function hall(cz, w, d, h) {
  W.box(Z, 0, 0, cz, w + 3, .55, d + 3, 0xd6d0c1);
  W.box(Z, 0, .55, cz, w, h, d, C.red);
  for (let x = -w / 2 + .6; x <= w / 2 - .5; x += 2.4) W.cyl(Z, x, .55, cz + d / 2 + .02, .18, h, C.redD, 8);
  for (let x = -w / 2 + 1.8; x <= w / 2 - 1.6; x += 2.4) W.box(Z, x, .9, cz + d / 2 + .03, 1.7, h - .9, .04, 0xc7774f);
  W.box(Z, 0, .55 + h, cz, w + .3, .35, d + .3, C.green); W.box(Z, 0, .9 + h, cz, w + 4, .1, d + 4, C.cap);
  W.ridge(Z, 0, .95 + h, cz, w + 3.8, 2.3, d + 3.8, .6, C.tile);
}
hall(-108, 15, 7, 3.0); hall(-123, 17, 7, 2.8); hall(-138, 14, 7, 2.8);
[-1, 1].forEach(s => { W.box(Z, s * 17.2, 0, -126, .8, 2.4, 52, C.wall); W.box(Z, s * 17.2, 2.4, -126, 1.3, .28, 52.2, C.tile); });   // 침전 구역 담
// 교태전 북쪽 담은 향원정 쪽 시야를 막아 생략(아미산 굴뚝만 남김)
/* 아미산: 교태전 뒤 꽃계단과 굴뚝 넷 */
[0, 1, 2].forEach(i => W.box(Z, 0, 0, -146.2 - i * 1.4, 12 - i * 2, .5 + i * .5, 1.4, 0xc9b79a));
[-3.6, -1.2, 1.2, 3.6].forEach(x => { W.box(Z, x, 1.5, -148.6, .9, 2.4, .9, 0xb4553f); W.box(Z, x, 3.9, -148.6, 1.1, .2, 1.1, C.tile); });

/* ---------- 경회루 동쪽 물가길: 큰 판석 두 줄, 물 쪽 돌 턱과 자갈 ---------- */
for (let z = PATH.z2 - .9; z > PATH.z1; z -= 1.6) [0, 1].forEach(i => W.box(Z, -22.15 + i * 1.65, .04, z, 1.55, .03, 1.5, (i + Math.round(z)) % 3 ? 0xd9d2c2 : 0xcfc7b4));
W.box(Z, -23.25, -.05, -96, .32, .16, 48, C.stoneD);                   // 연못 가장자리 돌 턱(경회루 연못 동쪽)
W.box(Z, -18.9, 0, -113, .5, .5, 94, 0x8f9a7c);                        // 길 동쪽 낮은 생울타리
/* 경회루 다리: 특별관람 때만 건너는 곳 → 줄을 쳐 둔다 */
W.box(Z, -23.5, .4, -92, .06, .06, 1.8, 0xc8322a); [-92.9, -91.1].forEach(z => W.cyl(Z, -23.5, 0, z, .05, .5, C.woodD, 6));

/* ---------- 향원정 연못: 둥근 물, 돌 턱, 섬, 육각 2층 정자, 북쪽 취향교 ---------- */
const water = new THREE.Mesh(new THREE.CircleGeometry(HY.r, 48), new THREE.MeshPhongMaterial({ color: C.water, specular: 0x556677, shininess: 40 }));
water.rotation.x = -Math.PI / 2; water.position.set(HY.x, .004, HY.z); G.outG.add(water);
const ghWater = new THREE.Mesh(new THREE.PlaneGeometry(GH.x2 - GH.x1 - .4, GH.z2 - GH.z1 - .4), water.material);   // 경회루 연못 위에 얇게 덮는 반짝이는 물(가벼운 반사 느낌)
ghWater.rotation.x = -Math.PI / 2; ghWater.position.set((GH.x1 + GH.x2) / 2, -.014, (GH.z1 + GH.z2) / 2); G.outG.add(ghWater);
for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, r = HY.r + .15; W.put(Z, W.gBox(), C.stoneD, HY.x + Math.cos(a) * r, -.02, HY.z + Math.sin(a) * r, 1.15, .14, .34, -a + Math.PI / 2); }
W.cyl(Z, HY.x, -.1, HY.z, HY.isl, .5, 0x8f9a7c, 24); W.cyl(Z, HY.x, -.1, HY.z, HY.isl + .15, .3, C.stoneD, 24);
(function pavilion() {
  const x = HY.x, z = HY.z;
  W.cyl(Z, x, .4, z, 1.9, .35, 0xd6d0c1, 6);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; W.cyl(Z, x + Math.cos(a) * 1.55, .75, z + Math.sin(a) * 1.55, .09, 1.6, C.redD, 6); W.cyl(Z, x + Math.cos(a) * 1.3, 2.75, z + Math.sin(a) * 1.3, .08, 1.15, C.redD, 6); }
  W.cyl(Z, x, 2.35, z, 1.95, .2, C.woodD, 6); W.cyl(Z, x, 2.55, z, 1.75, .12, 0xc8b590, 6);
  W.cyl(Z, x, 2.3, z, 2.45, .08, C.green, 6); W.cyl(Z, x, 2.38, z, 2.5, .5, C.tile, 6, .62);
  W.cyl(Z, x, 3.9, z, 1.6, .2, C.green, 6); W.cyl(Z, x, 4.1, z, 2.05, 1.5, C.tile, 6, .05); W.ball(Z, x, 5.6, z, .18, .3, .18, C.tileL);
})();
(function bridge() {   // 취향교: 섬 북쪽 → 북쪽 물가(건청궁 쪽)
  const z1 = HY.z - HY.isl, z2 = HY.z - HY.r - .6, cz = (z1 + z2) / 2, len = z1 - z2;
  W.box(Z, HY.x, .22, cz, 1.5, .14, len, 0x8a5a33);
  [-1, 1].forEach(s => { W.box(Z, HY.x + s * .72, .62, cz, .06, .06, len, 0xb07a4a); for (let k = 0; k <= 4; k++) W.box(Z, HY.x + s * .72, .22, z2 + k * len / 4, .08, .44, .08, 0xb07a4a); });
  W.box(Z, HY.x, 0, z2 - 3.6, 14, 2.2, 5, C.plaster); W.ridge(Z, HY.x, 2.2, z2 - 3.6, 15.2, 1.3, 6.2, .8, C.tile);   // 건청궁 담장 너머 지붕
})();
/* 섬과 다리는 특별관람 때만: 남쪽 물가에서 보이는 안내 */
W.cyl(Z, 12.6, 0, -157.9, .05, 1.2, C.woodD, 6);

/* ---------- 가을 나무: 잎이 반쯤 남은 단풍·은행·느티 ---------- */
const trees = [];
function autumn(x, z, s, k) {
  W.cyl(Z, x, 0, z, .15 * s, 2.4 * s, C.trunk, 7);
  const c1 = AUT[k % AUT.length], c2 = AUT[(k + 2) % AUT.length], full = (k % 3) !== 0;
  W.ball(Z, x, 3.0 * s, z, (full ? 1.45 : 1.0) * s, (full ? 1.2 : .85) * s, (full ? 1.45 : 1.0) * s, c1);
  if (full) W.ball(Z, x + .5 * s, 3.8 * s, z - .3 * s, .95 * s, .8 * s, .95 * s, c2);
  else { W.put(Z, W.gBox(), C.trunk, x + .5 * s, 3.2 * s, z, .07 * s, 1.3 * s, .07 * s, 0, 0, -.7); W.put(Z, W.gBox(), C.trunk, x - .45 * s, 3.1 * s, z + .2, .06 * s, 1.1 * s, .06 * s, 0, .5, .6); }
  trees.push([x, z, s]);
}
[[-17.4, -80], [-17.6, -99], [-17.4, -118], [-26.5, -124], [-17.5, -136], [-26, -140], [-17.6, -150]].forEach((a, i) => autumn(a[0], a[1], 1.0, i));
for (let i = 0; i < 12; i++) { const a = Math.PI * .1 + i / 12 * Math.PI * 1.8 + Math.PI, r = HY.r + 4 + (i % 3); const x = HY.x + Math.cos(a) * r, z = HY.z + Math.sin(a) * r; if (z > -160.5 && x > -24 && x < 15) continue; if (x > 9.6 && x < 15 && z > -187) continue; autumn(x, z, .9 + (i % 4) * .1, i + 3); }
[[18.5, -164], [18.5, -176], [17.5, -188], [-28, -166], [-30, -178]].forEach((a, i) => autumn(a[0], a[1], 1.1, i + 1));

/* ---------- 정적 메시로 ---------- */
const mesh = W.flushZone(Z); if (mesh) G.outG.add(mesh);

/* ---------- 인스턴스: 떨어진 잎(땅·물 위), 자갈, 연잎 ---------- */
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
function scatter(geo, mat, list) {
  const im = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((o, i) => { e.set(o.rx || -Math.PI / 2, o.ry || 0, 0); q.setFromEuler(e); m4.compose(v.set(o.x, o.y, o.z), q, sc.set(o.s, o.s2 || o.s, o.s3 || o.s)); im.setMatrixAt(i, m4); im.setColorAt(i, col.setHex(o.c)); });
  im.frustumCulled = false; G.outG.add(im); return im;
}
const leaves = [];
trees.forEach(t => { for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, r = .4 + rnd() * 2.6 * t[2]; leaves.push({ x: t[0] + Math.cos(a) * r, y: .02 + rnd() * .01, z: t[1] + Math.sin(a) * r, ry: rnd() * 6.28, s: .16 + rnd() * .1, c: AUT[(rnd() * AUT.length) | 0] }); } });
for (let i = 0; i < 160; i++) leaves.push({ x: PATH.x1 + .2 + rnd() * 3.2, y: .075, z: PATH.z1 + rnd() * (PATH.z2 - PATH.z1), ry: rnd() * 6.28, s: .13 + rnd() * .08, c: AUT[(rnd() * AUT.length) | 0] });   // 판석 위에 흩어진 잎
for (let i = 0; i < 90; i++) { const a = rnd() * Math.PI * 2, r = HY.isl + 1 + rnd() * (HY.r - HY.isl - 1.6); leaves.push({ x: HY.x + Math.cos(a) * r, y: .012, z: HY.z + Math.sin(a) * r, ry: rnd() * 6.28, s: .15 + rnd() * .08, c: AUT[(rnd() * AUT.length) | 0] }); }   // 물 위 낙엽
for (let i = 0; i < 70; i++) leaves.push({ x: GH.x2 - .4 - rnd() * 3, y: -.004, z: GH.z1 + 1 + rnd() * (GH.z2 - GH.z1 - 2), ry: rnd() * 6.28, s: .15 + rnd() * .08, c: AUT[(rnd() * AUT.length) | 0] });
const leafGeo = new THREE.CircleGeometry(.5, 5); leafGeo.scale(1, .62, 1);
scatter(leafGeo, new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), leaves);
const stones = [];
for (let z = PATH.z1; z < -72; z += .16) stones.push({ x: -23.0 + rnd() * .1, y: .06, z: z, rx: rnd() * 3, ry: rnd() * 3, s: .07 + rnd() * .05, s2: .045, s3: .07 + rnd() * .05, c: [0xb9b3a6, 0xa7a090, 0xcfc8b6][(rnd() * 3) | 0] });
for (let i = 0; i < 360; i++) { const a = i / 360 * Math.PI * 2, r = HY.r + .45 + rnd() * .5; stones.push({ x: HY.x + Math.cos(a) * r, y: .02, z: HY.z + Math.sin(a) * r, rx: rnd() * 3, ry: rnd() * 3, s: .07 + rnd() * .05, s2: .045, s3: .07 + rnd() * .05, c: [0xb9b3a6, 0xa7a090, 0xcfc8b6][(rnd() * 3) | 0] }); }
scatter(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff }), stones);
const pads = [];
for (let i = 0; i < 46; i++) { const a = rnd() * Math.PI * 2, r = HY.isl + 1.2 + rnd() * (HY.r - HY.isl - 2.2); pads.push({ x: HY.x + Math.cos(a) * r, y: .01, z: HY.z + Math.sin(a) * r, ry: rnd() * 6.28, s: .32 + rnd() * .25, c: rnd() < .45 ? 0x8a7a3f : 0x5f7a45 }); }
for (let i = 0; i < 40; i++) pads.push({ x: GH.x1 + 2 + rnd() * 9, y: -.006, z: GH.z1 + 2 + rnd() * 12, ry: rnd() * 6.28, s: .32 + rnd() * .25, c: rnd() < .45 ? 0x8a7a3f : 0x5f7a45 });
const padGeo = new THREE.CircleGeometry(1, 12, .3, Math.PI * 1.85);
scatter(padGeo, new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), pads);

/* ---------- 잉어: 몸과 꼬리를 따로 인스턴스로. 연못 가운데(섬·누각)를 피해 천천히 원을 그린다 ---------- */
const FISH = [];
const carpCol = [0xe2772f, 0xf4ecd8, 0xd9a93a, 0xe2772f, 0xc8452b, 0xf4ecd8];
for (let i = 0; i < 9; i++) FISH.push({ cx: GH.x1 < -60 ? GH.cx : (GH.x1 + GH.x2) / 2, cz: GH.cz, rx: GH.x1 < -60 ? 16.5 + rnd() * 3.2 : 13 + rnd() * 2.4, rz: 13.8 + rnd() * 2.4, y: -.004, a: rnd() * 6.28, w: (.05 + rnd() * .035) * (i % 2 ? 1 : -1), s: .9 + rnd() * .4, c: carpCol[i % carpCol.length] });
for (let i = 0; i < 7; i++) { const r = HY.isl + 1.8 + rnd() * (HY.r - HY.isl - 3); FISH.push({ cx: HY.x, cz: HY.z, rx: r, rz: r, y: .014, a: rnd() * 6.28, w: (.07 + rnd() * .04) * (i % 2 ? 1 : -1), s: .75 + rnd() * .3, c: carpCol[(i + 2) % carpCol.length] }); }
const bodyGeo = new THREE.SphereGeometry(.5, 8, 5); bodyGeo.scale(.34, .12, 1);
const tailGeo = new THREE.ConeGeometry(.16, .34, 4); tailGeo.rotateX(Math.PI / 2); tailGeo.scale(1, .3, 1);
const carpMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
const bodies = new THREE.InstancedMesh(bodyGeo, carpMat, FISH.length), tails = new THREE.InstancedMesh(tailGeo, carpMat, FISH.length);
FISH.forEach((f, i) => { bodies.setColorAt(i, col.setHex(f.c)); tails.setColorAt(i, col.setHex(f.c)); });
bodies.frustumCulled = tails.frustumCulled = false; G.outG.add(bodies); G.outG.add(tails);
/* 물결: 고리 몇 개가 천천히 퍼지며 옅어진다 */
const ringMat = [], rings = [];
for (let i = 0; i < 7; i++) { const m = new THREE.MeshBasicMaterial({ color: 0xe9f2f2, transparent: true, opacity: 0, depthWrite: false }); ringMat.push(m); const r = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 28), m); r.rotation.x = -Math.PI / 2; r.renderOrder = 2; G.outG.add(r); rings.push({ m: r, t: i * .9, hy: i < 3 }); }
function placeRing(o) { if (o.hy) { const a = rnd() * 6.28, r = HY.isl + 1 + rnd() * (HY.r - HY.isl - 2); o.m.position.set(HY.x + Math.cos(a) * r, .02, HY.z + Math.sin(a) * r); } else o.m.position.set(GH.x1 + 3 + rnd() * 6, .0, GH.z1 + 3 + rnd() * 40); }
rings.forEach(placeRing);

/* ---------- 밤: 물가길 석등과 정자 윤곽. 바닥 빛은 작게(길 가장자리가 보이게) ---------- */
const night = new THREE.Group(); night.visible = false; G.outG.add(night);
const lampPos = []; for (let z = -72; z > PATH.z1; z -= 7.5) lampPos.push([-19.25, z]);
[-19, -12, 7.5].forEach(x => lampPos.push([x, -155.4])); for (let z = -163; z > -186; z -= 7.5) lampPos.push([14.25, z]);
const sl = 'pal2n';
lampPos.forEach(p => { W.box(sl, p[0], 0, p[1], .32, .5, .32, 0xbfb8a8); W.box(sl, p[0], .5, p[1], .44, .1, .44, 0xbfb8a8); W.box(sl, p[0], .82, p[1], .5, .1, .5, 0x9e978a); });
const lm = W.flushZone(sl); if (lm) G.outG.add(lm);
const amber = (W.PAL && W.PAL.amber) || 0xdba85f;
const flame = new THREE.InstancedMesh(W.uBox, new THREE.MeshBasicMaterial({ color: 0xffdb9a }), lampPos.length);
lampPos.forEach((p, i) => { m4.compose(v.set(p[0], .71, p[1]), q.identity(), sc.set(.26, .2, .26)); flame.setMatrixAt(i, m4); }); flame.frustumCulled = false; night.add(flame);
const glow = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 18), new THREE.MeshBasicMaterial({ color: amber, transparent: true, opacity: .16, depthWrite: false }), lampPos.length);
const qf = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
lampPos.forEach((p, i) => { m4.compose(v.set(p[0], .05, p[1]), qf, sc.set(1.0, 1.0, 1)); glow.setMatrixAt(i, m4); }); glow.frustumCulled = false; glow.renderOrder = 2; night.add(glow);
const outline = new THREE.MeshBasicMaterial({ color: amber });
for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, b = (i + 1) / 6 * Math.PI * 2, r = 2.48; const ax = HY.x + Math.cos(a) * r, az = HY.z + Math.sin(a) * r, bx = HY.x + Math.cos(b) * r, bz = HY.z + Math.sin(b) * r;
  const m = new THREE.Mesh(W.uBox, outline); m.position.set((ax + bx) / 2, 2.4, (az + bz) / 2); m.scale.set(Math.hypot(bx - ax, bz - az), .05, .05); m.rotation.y = -Math.atan2(bz - az, bx - ax); night.add(m); }
const hyRef = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 6), new THREE.MeshBasicMaterial({ color: amber, transparent: true, opacity: .22, depthWrite: false }));
hyRef.rotation.x = -Math.PI / 2; hyRef.position.set(HY.x, .02, HY.z + HY.isl + 3.2); hyRef.renderOrder = 2; night.add(hyRef);

/* ---------- 안내판(고정): 들어갈 수 없는 곳을 알린다 ---------- */
W.sign(G.outG, '향원정 · 취향교는 특별관람 때만', 12.62, 1.05, -157.86, 'S', { w: 2.3, h: .3, bg: 0xf4ecd8, fg: 0x3b2a20, border: true });
W.sign(G.outG, '경회루 다리 · 특별관람 때만', -23.5, .9, -92.9, 'E', { w: 1.9, h: .28, bg: 0xf4ecd8, fg: 0x3b2a20, border: true });

/* ---------- 매 프레임: 궁 안 북쪽에 있을 때만 움직인다 ---------- */
const near = () => !G.indoor() && P.z < -60 && P.x > -80 && P.x < 30;
let t = 0;
hooks.update.push(dt => {
  const n = X.isNight() && !G.indoor(); if (night.visible !== n) night.visible = n;
  if (!near()) return; t += dt;
  FISH.forEach((f, i) => {
    f.a += f.w * dt; const ca = Math.cos(f.a), sa = Math.sin(f.a), x = f.cx + ca * f.rx, z = f.cz + sa * f.rz;
    const dx = -sa * f.rx * Math.sign(f.w), dz = ca * f.rz * Math.sign(f.w), h = Math.atan2(dx, dz), wig = Math.sin(t * 3 + i) * .18;
    e.set(0, h + wig * .3, 0); q.setFromEuler(e); m4.compose(v.set(x, f.y, z), q, sc.set(f.s, f.s, f.s)); bodies.setMatrixAt(i, m4);
    e.set(0, h - wig, 0); q.setFromEuler(e); m4.compose(v.set(x - Math.sin(h) * .55 * f.s, f.y, z - Math.cos(h) * .55 * f.s), q, sc.set(f.s, f.s, f.s)); tails.setMatrixAt(i, m4);
  });
  bodies.instanceMatrix.needsUpdate = true; tails.instanceMatrix.needsUpdate = true;
  rings.forEach(o => { o.t += dt; const k = (o.t % 4.2) / 4.2; if (o.t > 4.2) { o.t = 0; placeRing(o); } o.m.scale.setScalar(.15 + k * 1.1); o.m.material.opacity = .32 * (1 - k) * Math.min(1, k * 6); });
});
api.palace2 = { fish: FISH.length, leaves: leaves.length, stones: stones.length, pads: pads.length, lamps: lampPos.length, nightOn: () => night.visible };
});
})();
