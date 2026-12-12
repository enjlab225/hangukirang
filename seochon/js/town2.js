/* 한국이랑 · 서촌이랑 동네 기능 2: 경복궁 야간 산책(게임 속 연출), 수문장, 겨울 광장(사람들·스케이트장·트리·전광판), 영화루 시간대
   광장 사람들은 연출용 등장인물이다. 실제 접속자 수에 넣지 않는다. */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, TX = G.TX, S = G.S(), hooks = G.hooks, C = W.C;
const clamp = G.clamp, lerp = G.lerp, angDiff = G.angDiff;
const hex = s => parseInt(String(s).slice(1), 16);

/* ================= 경복궁 야간 산책 ================= */
const nightSky = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#0b1230'); g.addColorStop(.18, '#1a2548'); g.addColorStop(.3, '#39405f'); g.addColorStop(1, '#39405f'); x.fillStyle = g; x.fillRect(0, 0, 64, 256);
  x.fillStyle = 'rgba(255,255,255,.85)'; [[6, 9], [20, 22], [33, 6], [47, 30], [58, 14], [12, 40], [40, 46], [27, 33], [53, 3]].forEach(s => x.fillRect(s[0], s[1], 1, 1));
  return new THREE.CanvasTexture(c); })();
const nightG = new THREE.Group(); nightG.visible = false; G.outG.add(nightG);
(function buildNight() {
  const z1 = 'ng';
  const lantern = (x, y, z, col) => { W.box(z1, x, y, z, .16, .26, .16, col); W.box(z1, x, y + .26, z, .2, .04, .2, 0x2b2320); W.box(z1, x, y - .05, z, .05, .05, .05, 0xf6d98a); };
  /* 행각 처마의 청사초롱 */
  [-1, 1].forEach(s => { for (let z = -43; z <= -23; z += 4) lantern(s * 12.75, 2.0, z, z % 8 ? 0xd9482f : 0x3f6aa8); for (let x = 5.6; x <= 16; x += 3.4) lantern(s * x, 2.0, -46.3, 0xd9482f); });
  for (let z = -73; z <= -51; z += 3.7) { lantern(16.8, 2.0, z, z < -62 ? 0x3f6aa8 : 0xd9482f); if (z > -57 || z < -68.5) lantern(-16.8, 2.0, z, 0xd9482f); }
  /* 마당의 낮은 등: 삼도 양옆 */
  const lows = []; const low = (x, z) => { W.cyl(z1, x, 0, z, .07, .22, 0xf6d98a, 8); lows.push([x, z]); };
  for (let z = -24.5; z >= -32.5; z -= 2.7) [-2.5, 2.5].forEach(x => low(x, z));
  for (let z = -38.4; z >= -43.6; z -= 2.6) [-2.5, 2.5].forEach(x => low(x, z));
  for (let z = -54.5; z >= -72.5; z -= 3) [-2.5, 2.5].forEach(x => low(x, z));
  for (let x = -19; x >= -30; x -= 3.6) [-64.7, -67.8].forEach(z => low(x, z));
  for (let x = -33; x >= -49; x -= 4) low(x, -70.2);
  /* 근정전 창호와 경회루 기둥 사이 불빛 */
  for (let x = -7.5; x <= 7.5; x += 3) W.box(z1, x, 1.95, -79.42, 2.0, 2.8, .04, 0xf3c26b);
  for (let ix = 0; ix < 6; ix++) W.box(z1, -48 + ix * 3, 3.9, -86.05, 2.4, 1.9, .04, 0xf3c26b);
  /* 광화문 문루와 관람 입구 */
  [-7.2, -3.6, 0, 3.6, 7.2].forEach(x => W.box(z1, x, 6.62, -5.3, 2.5, .5, .04, (W.PAL && W.PAL.amber) || 0xe9b45a));
  const m = W.flushZone(z1, true); if (m) nightG.add(m);
  /* 바닥에 번지는 빛 */
  const pool = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 16), new THREE.MeshBasicMaterial({ color: 0xffd98a, map: HG.world.poolMap, transparent: true, opacity: .08, depthWrite: false, blending: THREE.AdditiveBlending }), lows.length);
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), v = new THREE.Vector3(), sc = new THREE.Vector3(.6, .6, 1);
  lows.forEach((p, i) => { mm.compose(v.set(p[0], .03, p[1]), q, sc); pool.setMatrixAt(i, mm); }); pool.frustumCulled = false; pool.renderOrder = 2; nightG.add(pool);
  /* 경회루 연못의 물그림자: 기둥마다 길게, 살짝 일렁인다 */
  const refMat = new THREE.MeshBasicMaterial({ color: 0xf3c26b, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending });
  api.reflections = [];
  for (let ix = 0; ix < 7; ix++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(.9, 12), refMat); r.rotation.x = -Math.PI / 2; r.position.set(-49.5 + ix * 3, -.01, -78.6); r.renderOrder = 2; nightG.add(r); api.reflections.push(r); }
  const roofRef = new THREE.Mesh(new THREE.PlaneGeometry(20, 3.2), new THREE.MeshBasicMaterial({ color: 0x4b3a34, transparent: true, opacity: .35, depthWrite: false })); roofRef.rotation.x = -Math.PI / 2; roofRef.position.set(-40.5, -.012, -74.2); nightG.add(roofRef);
  api.refMat = refMat;
})();
const DAY = { hemi: G.hemi.color.getHex(), ground: G.hemi.groundColor.getHex(), hi: G.hemi.intensity, sun: G.sun.color.getHex(), si: G.sun.intensity, fog: G.scene.fog.color.getHex() };   // 낮 값은 game.js가 컬러표에서 넣은 값
let night = null;
function applyNight(force) {
  const open = !!G.indoor() && !!G.IN[G.indoor()].openAir, want = X.isNight() && (!G.indoor() || open);
  if (want === night && !force) return; night = want;
  /* 밤 빛은 컬러표(data.js palette.night)에서: 재질 색은 그대로 두고 빛의 색·세기만 바꾼다. 너무 푸르면 돌바닥·얼굴이 보랏빛으로 떠서 덜 푸르게 */
  const NL = (D.palette && D.palette.night) || {}, hx = (v, d) => v ? new THREE.Color(v).getHex() : d;
  G.hemi.color.setHex(want ? hx(NL.sky, 0x8ea0d6) : DAY.hemi); G.hemi.groundColor.setHex(want ? hx(NL.ground, 0x3a3a4c) : DAY.ground); G.hemi.intensity = want ? (NL.skyI || .76) : DAY.hi;
  G.sun.color.setHex(want ? hx(NL.moon, 0x9fb0ff) : DAY.sun); G.sun.intensity = want ? (NL.moonI || .24) : DAY.si;
  if (!G.indoor() || open) { G.scene.background = want ? nightSky : G.skyTex; G.scene.fog.color.setHex(want ? hx(NL.fog, 0x39405f) : DAY.fog); }
  nightG.visible = want && !open; if (api.treeLights) api.treeLights(want);
}
X.setApply(applyNight); hooks.place.push(() => applyNight(true));
api.night = () => night;

/* ================= 수문장: 창을 들고 서서 가끔 자세를 고친다 ================= */
const guards = [-1, 1].map((s, i) => {
  const A = W.buildAvatar({ top: 0xb3382c, pants: 0x8f2a22, shoe: 0x23201e, hair: 0x23201e, hat: 0x23201e, robe: 0xb3382c, bun: false, lite: true });
  A.root.position.set(s * 3.1, 0, -4.9); A.root.scale.setScalar(1.12); G.outG.add(A.root);
  const hem = W.part(A.body, W.uBox, 0x9c2f25, 0, .22, -.02, .36, .2, .3);   // 바람에 흔들리는 옷자락
  const spear = new THREE.Group(); spear.position.set(s * .34, 0, .12); A.root.add(spear);
  W.part(spear, W.uCyl, 0x5f3f2b, 0, .95, 0, .022, 1.9, .022); W.part(spear, W.uCyl, 0xdfe2e5, 0, 2.0, 0, .035, .24, .012); W.part(spear, W.uSphLo, 0xb3382c, 0, 1.86, 0, .06, .09, .06);
  return { A, hem, spear, s, time: i * 3.1, next: 5 + i * 4, shift: 0, dir: 1, st: { speed: 0, phase: 0, time: 0, gait: 0, reachL: 0, reachR: 0, headY: 0, bow: 0, look: 0 } };
});
function updateGuards(dt) {
  if (G.indoor() || P.z > 20 || P.z < -8 || Math.abs(P.x) > 24) return;
  guards.forEach(g => {
    g.time += dt; g.st.time = g.time;
    if ((g.next -= dt) < 0) { g.next = 7 + Math.random() * 6; g.shift = 2.2; g.dir = Math.random() < .5 ? -1 : 1; }
    let k = 0; if (g.shift > 0) { g.shift -= dt; k = Math.sin(Math.PI * clamp(1 - g.shift / 2.2, 0, 1)); }
    g.st.headY = g.dir * .55 * k; g.st[g.s < 0 ? 'reachL' : 'reachR'] = .42 + .08 * k;
    W.poseAvatar(g.A, g.st);
    g.A.body.rotation.z = g.dir * .045 * k; g.A.body.position.x = g.dir * .03 * k;
    g.spear.rotation.z = -g.s * .03 * k; g.spear.position.y = .02 * k;
    g.hem.rotation.x = .1 + Math.sin(g.time * 1.7) * .09 + Math.sin(g.time * 4.3) * .03; g.hem.rotation.z = Math.sin(g.time * 1.1 + g.s) * .06;
  });
}
api.guards = guards;

/* ================= 겨울 광장 ================= */
const winter = D.seasons.now === 'winter';
const RK = D.rink, TR = D.tree;
const plazaG = new THREE.Group(); G.outG.add(plazaG);
const rinkG = new THREE.Group(); plazaG.add(rinkG);
let treeGlow = null, treeMesh = null, twinkles = [];
/* 광장 행사: 스케이트 시즌에는 링크, 시즌이 끝나면 같은 자리에 블럭월드 본행사. 날짜는 data.js의 seasons.rink */
let modeOverride = null; const modeFns = [];
const inSeason = () => { const d = X.kstNow().toISOString().slice(0, 10), r = D.seasons.rink; return d >= r.from && d <= r.to; };
const plazaMode = () => modeOverride || (winter && inSeason() ? 'rink' : (D.features && D.features.blocks === false ? 'off' : 'blocks')), rinkOpen = () => plazaMode() === 'rink';
function applyMode() { rinkG.visible = rinkOpen(); if (!rinkOpen() && skate) takeOff(); modeFns.forEach(f => f(plazaMode())); }
api.plazaMode = plazaMode; api.setPlazaMode = v => { modeOverride = v; applyMode(); }; api.onPlazaMode = f => { modeFns.push(f); }; api.rinkG = rinkG; api.plazaG = plazaG; api.showOn = () => false;
(function buildPlaza() {
  const z = 'pbase', zr = 'rink', zt = 'xtree', zg = 'winterGlow';
  /* 벤치(등장인물 자리와 사진 자리) */
  [[-9.75, 37.5, -1], [9.75, 15.5, 1]].map(b => [b[0], HG.plazaMap ? HG.plazaMap.mapZ(b[1]) : b[1], b[2]]).forEach(b => {   /* 숫자로 적은 자리: 광장 실제 거리로(plaza-real.js) */ W.box(z, b[0], .3, b[1], .5, .08, 1.7, C.wood); W.box(z, b[0] + b[2] * .27, .38, b[1], .07, .46, 1.7, C.wood); [-.7, .7].forEach(dz => W.box(z, b[0], 0, b[1] + dz, .44, .3, .08, 0x4a4f57)); });
  /* 전광판을 단 빌딩 */
  const B = D.billboard; W.box(z, B.bx, 0, B.bz, B.bw, B.bh, B.bd, 0xcfd3d6); for (let y = 2.2; y < B.bh - 1; y += 2) W.box(z, B.bx, y, B.bz, B.bw + .04, .7, B.bd + .04, 0x9fb3c0);
  if (winter) {
    /* 스케이트장 */
    const cx = (RK.x1 + RK.x2) / 2, cz = (RK.z1 + RK.z2) / 2, w = RK.x2 - RK.x1, d = RK.z2 - RK.z1;
    W.box(zr, cx, 0, cz, w, .02, d, 0xdff1f7); W.box(zr, cx, .02, cz, w - 1.2, .004, d - 1.2, 0xeaf7fb);
    [[cx, RK.z1, w + .3, .16], [cx, RK.z2, w + .3, .16]].forEach(a => W.box(zr, a[0], 0, a[1], a[2], .1, a[3], 0xf7f3ea)); [[RK.x1, cz], [RK.x2, cz]].forEach(a => W.box(zr, a[0], 0, a[1], .16, .1, d, 0xf7f3ea));
    for (let i = 0; i < 6; i++) W.put(zr, W.gBox(), 0xcfe6ee, cx - 1.6 + (i % 3) * 1.5, .026, RK.z1 + 3 + i * 2.1, 1.6, .003, .03, .5 + i);
    /* 대여대 */
    const sx = RK.stand.x, sz = RK.stand.z;
    /* 2026-12-10: 데스크는 대여 구역 남쪽 울타리 자리에 서서 북쪽(구역 안)을 본다. 광장에서 걸어오는 쪽에도 간판을 단다 */
    /* RK.faceS(광장 실측 판, 12-10 대표): 매대는 링크 입구 바로 앞에서 남쪽(걸어오는 나)을 보고, 직원은 매대 뒤(북쪽)에 선다. 폭도 줄였다 */
    const F = RK.faceS ? -1 : 1, DW = RK.faceS ? 1.7 : 2.6;
    W.box(zr, sx, 0, sz, DW, .5, .6, 0x2f7d6b); W.box(zr, sx, .5, sz, DW + .1, .06, .7, 0xf7f3ea); W.box(zr, sx - DW / 2 + .05, .56, sz + .25 * F, .08, 1.5, .08, 0x4a4f57); W.box(zr, sx + DW / 2 - .05, .56, sz + .25 * F, .08, 1.5, .08, 0x4a4f57); W.box(zr, sx, 2.0, sz + .25 * F, DW + .1, .1, .7, 0x2f7d6b);
    if (!RK.faceS) W.sign(rinkG, '스케이트 대여 · 무료', sx, 2.36, sz - .12, 'N', { w: 2.4, h: .4, bg: 0xf7f3ea, fg: 0x2f7d6b });
    W.sign(rinkG, '스케이트 대여 · 무료', sx, 2.36, RK.faceS ? sz + .12 : sz + .62, 'S', { w: DW - .1, h: .36, bg: 0xf7f3ea, fg: 0x2f7d6b });
    /* 큰 트리 */
    const tx = TR.x, tz = TR.z;
    W.cyl(zt, tx, 0, tz, .5, .5, 0x9c6b4a, 10, 1.1); W.cyl(zt, tx, .5, tz, .16, .6, 0x6b4d36, 8);
    [[1.25, 1.5, .9], [1.0, 1.4, 1.9], [.76, 1.3, 2.8], [.5, 1.2, 3.6]].forEach(c => W.cyl(zt, tx, c[2], tz, c[0], c[1], 0x2f6b4a, 12, .08));
    const cols = [0xf6d98a, 0xd9482f, 0x8fd0f0, 0xf5a3c0, 0xfff6e0];
    for (let i = 0; i < 46; i++) { const t = i / 46, y = 1.05 + t * 3.5, r = 1.2 * (1 - t) + .12, a = i * 2.4; W.ball(zg, tx + Math.cos(a) * r, y, tz + Math.sin(a) * r, .07, .07, .07, cols[i % 5]); }
    W.ball(zg, tx, 4.95, tz, .2, .2, .08, 0xffe27a); W.box(zg, tx, 4.86, tz, .46, .1, .05, 0xffe27a); W.box(zg, tx, 4.72, tz, .1, .46, .05, 0xffe27a);
  }
  const m = W.flushZone(z); if (m) plazaG.add(m); const mr = W.flushZone(zr); if (mr) rinkG.add(mr); treeMesh = W.flushZone(zt); if (treeMesh) plazaG.add(treeMesh);
  treeGlow = W.flushZone(zg, true); if (treeGlow) plazaG.add(treeGlow);
  if (winter) for (let i = 0; i < 7; i++) { const a = i * 2.1 + .6, t = (i + .5) / 7, r = 1.24 * (1 - t) + .14; twinkles.push(W.part(plazaG, W.uSphLo, 0xfff6e0, TR.x + Math.cos(a) * r, 1.1 + t * 3.4, TR.z + Math.sin(a) * r, .1)); twinkles[i].material = new THREE.MeshBasicMaterial({ color: 0xfff6e0 }); }
})();
const treeLit = () => winter && X.treeOn();
api.treeLights = () => { const on = treeLit(); if (treeMesh) treeMesh.visible = on; if (treeGlow) treeGlow.visible = on; twinkles.forEach(t => { t.visible = on; }); };
api.treeLights(); api.treeLit = treeLit;

/* ----- 스케이트: 누구나 한 켤레를 눌러 신는다. 속도와 조작은 걸을 때와 같다 ----- */
let skate = null, iceHinted = false;
const onIce = (x, z) => rinkOpen() && x > RK.x1 && x < RK.x2 && z > RK.z1 && z < RK.z2;
const boots = [G.avatar.legL, G.avatar.legR].map(leg => { const g = new THREE.Group(); g.visible = false; leg.add(g); const b = W.part(g, W.uSphLo, 0xffffff, 0, -.29, .035, .092, .075, .135); b.material = new THREE.MeshLambertMaterial({ color: 0xffffff }); W.part(g, W.uBox, 0xdfe2e5, 0, -.375, .04, .018, .03, .24); return { g, b }; });
if (winter) RK.skates.forEach(k => {
  const FS = RK.faceS ? -1 : 1, sx = k.x, sz = RK.stand.z;
  const pair = new THREE.Group(); pair.position.set(sx, .56, sz - .05 * FS); pair.rotation.y = RK.faceS ? 0 : Math.PI; rinkG.add(pair); k.pair = pair;
  [-.12, .12].forEach(o => { W.part(pair, W.uSphLo, k.color, o, .09, 0, .09, .09, .15); W.part(pair, W.uCyl, k.color, o, .2, -.05, .07, .16, .07); W.part(pair, W.uBox, 0xdfe2e5, o, .012, 0, .018, .03, .3); });
  k.thing = G.addThing({ id: 'skate:' + k.id, label: k.name + ' 스케이트', aria: k.name + ' 스케이트 신기', x: sx, z: sz - .05 * FS, ringY: .58, ringR: .3, hitY: .8, hit: [.7, .7, .8], labelY: k.id === 'pink' ? .42 : 1.25, below: k.id === 'pink', ax: sx, az: sz - 1.15 * FS, ah: RK.faceS ? Math.PI : 0, enabled: () => rinkOpen() && !api.showOn(), act: () => { if (skate === k) takeOff(TX.skateBack); else wear(k); } });
});
/* 대여대 전체(데스크·간판): 광장에서 누르면 문으로 들어가 데스크 앞에서 하늘색을 신는다. 바깥에서 누른 손가락이 데스크 너머 바닥으로 빠져 광장 쪽에 멈추던 문제를 막는다 */
const outside = () => !!api.zone && api.zone.region(P.x, P.z) === 'out';
if (winter) G.addThing({ id: 'rentdesk', reach: 14, solid: true, label: '스케이트 대여', aria: '스케이트 대여 데스크로 가서 빌리기', x: RK.stand.x, z: RK.stand.z, ringY: .03, ringR: .001, hitY: 1.3, hit: [RK.faceS ? 2.0 : 3.0, 2.8, 1.2], labelY: 2.85,
  ax: RK.skates[0].x, az: RK.stand.z - 1.15 * (RK.faceS ? -1 : 1), ah: RK.faceS ? Math.PI : 0, enabled: () => rinkOpen() && (!!skate || outside() || Math.hypot(P.x - RK.skates[0].x, P.z - (RK.stand.z - 1.15 * (RK.faceS ? -1 : 1))) < .6), act: () => { if (skate) takeOff(TX.skateBack); else wear(RK.skates[0]); } });   // 신고 있으면 데스크를 눌러 반납(링크 출구 안내 '반납은 데스크에서'와 맞춘다)
function wear(k, quiet) { const swap = !!skate && skate !== k; if (skate) skate.pair.visible = true; skate = k; k.pair.visible = false; boots.forEach(b => { b.g.visible = true; b.b.material.color.setHex(k.color); }); RK.skates.forEach(s => { s.thing.chip.textContent = s === k ? '반납' : s.name + '으로 바꾸기'; s.thing.chip.setAttribute('aria-label', s === k ? k.name + ' 스케이트 반납하기' : s.name + ' 스케이트로 바꿔 빌리기'); s.thing.chipW = 0; }); if (quiet) return; G.sfx.tray(); G.hint(swap ? k.name + ' 스케이트로 바꿔 빌렸어요. 한 켤레만 빌려요' : k.name + ' 스케이트를 빌렸어요. 바로 옆 스케이트장 입구로 들어가면 자동으로 타요', 4600); }
function takeOff(msg) { if (!skate) return; skate.pair.visible = true; RK.skates.forEach(s => { s.thing.chip.textContent = s.name + ' 스케이트'; s.thing.chip.setAttribute('aria-label', s.name + ' 스케이트 빌리기'); s.thing.chipW = 0; }); skate = null; boots.forEach(b => { b.g.visible = false; }); if (msg) G.hint(msg, 3600); }
api.skate = () => skate && skate.id; api.onIce = onIce; api.takeOffSkate = takeOff; api.wearSkate = (id, quiet) => { const k = RK.skates.find(s => s.id === id); if (k) wear(k, quiet); };
const solids = [].concat(winter ? [[TR.x, TR.z, TR.r + .3, treeLit], [RK.stand.x, RK.stand.z + .1 * (RK.faceS ? -1 : 1), .95, rinkOpen]].concat(RK.faceS ? [[RK.stand.x - .45, RK.stand.z - .1, .7, rinkOpen], [RK.stand.x + .45, RK.stand.z - .1, .7, rinkOpen]] : [[RK.stand.x - .9, RK.stand.z + .1, .8, rinkOpen], [RK.stand.x + .9, RK.stand.z + .1, .8, rinkOpen]]) : []);
api.solids = solids;
/* 대여대는 길찾기에서도 막힌 자리로(정면으로 걸어오면 밀어내기만으로는 옆으로 못 돌아 멈췄다. 12-10 광장 실측 뒤 제보) */
if (winter) (D.blocks = D.blocks || []).push({ id: 'rinkdesk', x1: RK.stand.x - (RK.faceS ? .95 : 1.8), x2: RK.stand.x + (RK.faceS ? .95 : 1.8), z1: RK.stand.z - (RK.faceS ? 1.05 : .85), z2: RK.stand.z + (RK.faceS ? .6 : 1.05) });
let glide = 0;
function updateSkate(dt) {
  if (G.indoor()) return;
  /* 안내소·트리·대여대는 지나가지 못하게 살짝 밀어낸다 */
  if (P.mode === 'free' && !api.showOn()) solids.forEach(c => { if (c[3] && !c[3]()) return; const dx = P.x - c[0], dz = P.z - c[1], d = Math.hypot(dx, dz); if (d < c[2] && d > .001) { P.x = c[0] + dx / d * c[2]; P.z = c[1] + dz / d * c[2];
    /* 가던 쪽으로 옆으로 비켜 돌아간다(벽과 사이에 끼지 않게, 막힌 쪽이면 반대로) */
    const w = P.path[0]; if (w) { let tx = -dz / d, tz = dx / d; if (tx * (w.x - P.x) + tz * (w.z - P.z) < 0) { tx = -tx; tz = -tz; } if (!G.inWalk(P.x + tx * .7, P.z + tz * .7)) { tx = -tx; tz = -tz; } const s = 2.4 * dt; if (G.inWalk(P.x + tx * s, P.z + tz * s)) { P.x += tx * s; P.z += tz * s; } } } });
  if (!winter) return;
  const ice = onIce(P.x, P.z);
  const want = skate && ice && P.mode === 'free' && !api.showOn() ? 1 : 0; glide += (want - glide) * Math.min(1, dt * 6);
  if (glide > .01) {
    const A = G.avatar, mv = clamp(P.speed / 1.2, 0, 1), sw = Math.sin(P.phase * .5);
    A.legL.rotation.x = lerp(A.legL.rotation.x, -sw * .32 * mv, glide); A.legR.rotation.x = lerp(A.legR.rotation.x, sw * .32 * mv, glide);
    A.legL.rotation.z = lerp(0, .12 + sw * .1 * mv, glide); A.legR.rotation.z = lerp(0, -.12 + sw * .1 * mv, glide);
    A.body.rotation.x += .14 * mv * glide; A.body.rotation.z = sw * .06 * mv * glide; A.body.position.y = .045 * glide;
    A.armL.rotation.z = lerp(A.armL.rotation.z, .7, glide * .8); A.armR.rotation.z = lerp(A.armR.rotation.z, -.7, glide * .8);
  } else if (!api.showOn()) { G.avatar.legL.rotation.z = 0; G.avatar.legR.rotation.z = 0; G.avatar.body.rotation.z = 0; }
}

/* ----- 전광판: 건물 한 면에서만, 소리 없이 정지 이미지가 everySec초마다 부드럽게 바뀐다 ----- */
const BB = D.billboard, bbC = document.createElement('canvas'); bbC.width = 1024; bbC.height = 576; /* 16:9 */ const bbX = bbC.getContext('2d'), bbT = new THREE.CanvasTexture(bbC); bbT.anisotropy = 4;   // 비스듬히 봐도 글자가 덜 뭉개지게
const bbM = new THREE.Mesh(new THREE.PlaneGeometry(BB.w, BB.h), new THREE.MeshBasicMaterial({ map: bbT })); bbM.position.set(BB.x, BB.y, BB.z); bbM.rotation.y = BB.yaw; plazaG.add(bbM);
const bbF = W.part(plazaG, W.uBox, 0x23262b, BB.x - Math.sin(BB.yaw) * .08, BB.y, BB.z - Math.cos(BB.yaw) * .08, BB.w + .3, BB.h + .3, .12); bbF.rotation.y = BB.yaw;
let bbI = -1, bbClock = 0, bbNow = null;
const adList = () => BB.ads.filter(a => (!a.requires || D.regionsOpen[a.requires]) && (!a.night || X.isNight()));
function drawTextTo(x, a) {
  const w = 1024, h = 576, k = h / 312, t1 = a.shop ? D.partners[a.shop].signName : a.t1;
  x.fillStyle = a.bg; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, h - 54 * k, w, 54 * k);
  x.fillStyle = a.fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  let fs = 84 * k; x.font = '800 ' + fs + 'px "Pretendard Variable", "Malgun Gothic", sans-serif'; while (x.measureText(t1).width > w - 60 && fs > 40 * k) { fs -= 4; x.font = '800 ' + fs + 'px "Pretendard Variable", "Malgun Gothic", sans-serif'; } x.fillText(t1, w / 2, 106 * k);
  fs = 34 * k; x.font = '600 ' + fs + 'px "Pretendard Variable", "Malgun Gothic", sans-serif'; while (x.measureText(a.t2).width > w - 44 && fs > 20 * k) { fs -= 2; x.font = '600 ' + fs + 'px "Pretendard Variable", "Malgun Gothic", sans-serif'; } x.fillText(a.t2, w / 2, 196 * k);
  x.globalAlpha = .75; x.font = '500 ' + (20 * k) + 'px "Pretendard Variable", "Malgun Gothic", sans-serif'; x.fillText(a.note || '한국이랑 동네 광고', w / 2, h - 27 * k); x.globalAlpha = 1;   // note: 실제 행사 안내로 헷갈리지 않게 작은 글씨
}
/* 정지 시안(art)이 있는 광고: 사진과 글꼴이 준비되면 시안으로, 아직이면 글자판으로 그린다.
   art.private(의료기관 인물 사진 등 비공개 에셋): 이 컴퓨터(localhost)에서만 사진을 불러오고, 그 밖에서는 사진 없이 시안의 글자만 그린다 */
const LOCAL = /^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const artImg = {}, artReady = {};
function artOf(a) {
  const r = a.art; if (!r || !HG.adStill) return null;
  if (!(a.id in artImg)) {
    const done = () => HG.adStill.fonts(r).then(() => { artReady[a.id] = true; if (bbNow === a) drawAd(a, true); });
    if ((r.private && !LOCAL) || !r.img) { artImg[a.id] = null; done(); }   // 그림 파일 없이 그리는 시안(art.illust)
    else { const im = artImg[a.id] = new Image(); im.decoding = 'async'; im.onload = done; im.onerror = () => { artImg[a.id] = null; done(); }; im.src = r.img; }
  }
  return artReady[a.id] ? { img: artImg[a.id] } : null;
}
/* 바뀔 때는 앞 그림 위에 새 그림을 fadeSec 동안 겹쳐 올린다(정지 이미지만, 영상 없음). 그리는 동안에만 초당 30장 */
const nxC = document.createElement('canvas'), pvC = document.createElement('canvas'); nxC.width = pvC.width = 1024; nxC.height = pvC.height = 576;
const nxX = nxC.getContext('2d'), pvX = pvC.getContext('2d');
let bbPrev = null, fadeT = 1, fadeDrawn = -1;
const fadeLen = () => BB.fadeSec || .8;
function drawAd(a, refresh) {
  const ok = artOf(a);
  if (a !== bbNow && !refresh) { if (bbNow) { pvX.drawImage(bbC, 0, 0); bbPrev = bbNow; fadeT = 0; fadeDrawn = -1; } bbNow = a; }
  if (ok) HG.adStill.draw(nxX, 1024, 576, a.art, ok.img); else drawTextTo(nxX, a);
  if (!(bbPrev && fadeT < fadeLen())) { bbX.drawImage(nxC, 0, 0); bbT.needsUpdate = true; } else fadeTick(0);
}
function fadeTick(dt) {
  if (!bbPrev || fadeT >= fadeLen()) return; fadeT = Math.min(fadeLen(), fadeT + dt);
  const f = Math.floor(fadeT * 30); if (f === fadeDrawn && fadeT < fadeLen()) return; fadeDrawn = f;
  const k = fadeT / fadeLen(), e = k * k * (3 - 2 * k);
  bbX.globalAlpha = 1; bbX.drawImage(pvC, 0, 0); bbX.globalAlpha = e; bbX.drawImage(nxC, 0, 0); bbX.globalAlpha = 1; bbT.needsUpdate = true;
  if (fadeT >= fadeLen()) bbPrev = null;
}
/* 지금 눈에 더 많이 보이는 광고(겹치는 중이면 반을 넘긴 쪽) */
const shownAd = () => (bbPrev && fadeT < fadeLen() / 2 ? bbPrev : bbNow);
api.adArt = () => !!(bbNow && artReady[bbNow.id]); api.adPhoto = () => !!(bbNow && artImg[bbNow.id]);
api.shownAd = () => shownAd() && shownAd().id; api.fading = () => !!(bbPrev && fadeT < fadeLen());
function nextAd() { const l = adList(); bbI = (bbI + 1) % l.length; drawAd(l[bbI]); }
nextAd(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (bbNow) drawAd(bbNow, true); });
api.ad = () => bbNow; api.ads = adList; api.nextAd = nextAd; api.skipFade = () => { fadeT = fadeLen() - 1e-6; fadeTick(1); };
/* 전광판 누르기: 상세 카드가 있는 광고는 카드를 열고, 나머지는 보이는 광고의 목적지로 바로 간다. 손가락을 댄 순간의 광고를 기억한다: 손을 떼기 전에 광고가 바뀌어도 처음 누른 광고로 간다.
   게임 안 목적지는 짧은 페이드로 도착한다(카메라가 길을 따라 날아가지 않는다) */
const press = { a: null, t: 0 };
addEventListener('pointerdown', () => { press.a = shownAd(); press.t = performance.now(); }, true);
function goAd(a) {
  if (!a) return; api.lastAd = a.id; if (a.go) G.hideHint();
  if (a.go && a.go.thing) { const t = G.things.find(k => k.id === a.go.thing); if (!t) return; if (G.indoor() || !G.findPath(P.x, P.z, t.ax, t.az).length) { G.warp({ x: t.ax, z: t.az, h: Math.atan2(t.x - t.ax, t.z - t.az) }); return; } G.setDestination(t.ax, t.az); G.hint((t.label || '그곳') + '까지 걸어가요', 3600); return; }   // 2026-12-10 대표: 순간이동 말고 걸어가기
  if (a.go && a.go.door) { const d = D.doors.find(k => k.id === a.go.door); if (!d) return; if (G.indoor() || !G.findPath(P.x, P.z, d.ax, d.az).length) { G.warp({ x: d.ax, z: d.az, h: d.ah }); return; } G.setDestination(d.ax, d.az); G.hint((d.label || '그곳') + '까지 걸어가요', 3600); return; }
  if (a.link) { window.open(a.link, '_blank', 'noopener'); return; }
  if (a.pending) G.hint(a.pending, 5200);
}
/* 상세 카드가 있는 광고(a.card): 누르면 바로 가지 않고 카드를 연다. "가게 위치 보기"는 이 카드에만 있다 */
let cardAd = null;
G.hooks.sheets = G.hooks.sheets || {};
G.hooks.sheets.adcard = sheet => {
  const a = cardAd, c = a && a.card; if (!c) return;
  sheet.appendChild(G.sheetHead(c.title || (a.art && a.art.shop) || a.t1));
  sheet.appendChild(G.el('p', 'sub', c.menu + ' · ' + c.place));
  sheet.appendChild(G.el('p', 'small', c.note));
  const row = G.el('div', 'row'), b = G.btn('', c.locate, () => { G.closeSheet(); goAd(a); }); b.id = 'b-adlocate'; row.appendChild(b); sheet.appendChild(row);
  if (c.locateNote) sheet.appendChild(G.el('p', 'small', c.locateNote));
};
function pressAd(a) { if (!a) return; if (a.card) { cardAd = a; api.lastAd = a.id; G.openSheet('adcard'); } else goAd(a); }
api.cardAd = () => cardAd && cardAd.id;
G.addThing({ id: 'billboard', label: '전광판 광고', aria: '전광판 광고 · 누르면 광고 안내가 열려요', x: BB.x, z: BB.z, ringY: .03, ringR: .001, hitY: BB.y, hit: [Math.max(4.4, BB.w * .8), BB.h + .4, Math.max(4.4, BB.w * .8)], labelY: BB.y + BB.h / 2 + .45,
  ax: BB.x, az: BB.z, ah: 0, local: true, solid: true, reach: BB.reach || 60, enabled: () => !G.indoor() && !G.inPalace(P.x, P.z),
  act: () => pressAd(press.a && performance.now() - press.t < 2500 ? press.a : shownAd()) });
api.goAd = goAd;

/* ----- 대한민국역사박물관 ㄱ자 대형 전광판: 서쪽 벽 → 둥근 남서 모서리 → 남쪽 벽을 한 장의 그림(또는 영상)으로 감싼다(D.facade) ----- */
(function museumFacade() {
  const F = D.facade; if (!F) return;
  const PM = HG.plazaMap, cz = PM ? PM.mapZ(30) : 30, X0 = 32 - 7, Z1 = cz + 6.5, k = F.r;   // 건물 서쪽 벽 x 25, 남쪽 벽 z(늘린 뒤)
  /* 바닥 평면 위 길: 서쪽 벽 앞(북→남), 모서리 사분원, 남쪽 벽 앞(서→동). 벽에서 d만큼 띄운다.
     12-12 대표 '이어지게 깨지지 않게': 예전엔 둥근 모서리가 건물 모서리보다 안쪽을 지나 건물 모서리가 화면을 뚫고 나와 두 장으로 갈라져 보였다.
     → 모든 길(화면·뒤판)이 건물 모서리 안쪽 한 점(중심)을 같이 쓰는 동심원으로 돌고, 반지름(k + d)이 늘 건물 모서리 바깥을 지나게 한다(d > k(√2-1)) */
  function path(d) {
    const p = [], ox = X0 + k, oz = Z1 - k, rr = k + d;   // 동심원 중심(건물 모서리 안쪽)
    p.push([X0 - d, F.north]); p.push([X0 - d, oz]);
    for (let i = 1; i < 24; i++) { const t = Math.PI - (i / 24) * Math.PI / 2; p.push([ox + rr * Math.cos(t), oz + rr * Math.sin(t)]); }
    p.push([ox, Z1 + d]); p.push([F.east, Z1 + d]);
    return p;
  }
  function strip(d, y1, y2, uv) {
    const pts = path(d), len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = len[len.length - 1], pos = [], uvs = [], idx = [];
    pts.forEach((p, i) => { pos.push(p[0], y1, p[1], p[0], y2, p[1]); const u = len[i] / L; uvs.push(u, 0, u, 1); if (i) { const j = i * 2; idx.push(j - 2, j, j - 1, j - 1, j, j + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  /* 화면(그림·영상)과 그 뒤 검은 테두리 */
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024; const cx = cv.getContext('2d'); cx.fillStyle = '#0b1020'; cx.fillRect(0, 0, 2048, 1024);
  const imgT = new THREE.CanvasTexture(cv); imgT.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: imgT, side: THREE.DoubleSide });
  const scr = new THREE.Mesh(strip(F.out, F.y1, F.y2, true), mat); plazaG.add(scr);
  const back = new THREE.Mesh(strip(F.out - .1, F.y1 - .35, F.y2 + .35, false), new THREE.MeshBasicMaterial({ color: 0x1b1e23, side: THREE.DoubleSide }));
  plazaG.add(back);   // 화면 바로 뒤(같은 중심의 동심 길) → 화면 둘레에 얇은 검은 테, 모서리에서도 끊기지 않는다
  /* 그림: 2:1 캔버스를 꽉 채운다(비율이 다르면 가운데를 잘라 채움) */
  const im = new Image(); im.decoding = 'async';
  im.onload = () => { const s = Math.max(2048 / im.width, 1024 / im.height), w = im.width * s, h = im.height * s; cx.drawImage(im, (2048 - w) / 2, (1024 - h) / 2, w, h); imgT.needsUpdate = true; api.facadeImg = true; };
  im.src = F.img;
  /* 영상: 파일 경로가 있으면 소리 없이 반복 재생. 읽지 못하면 그림 그대로 */
  if (F.video) {
    const v = document.createElement('video'); v.src = F.video; v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.crossOrigin = 'anonymous';
    const vt = new THREE.VideoTexture(v);
    v.addEventListener('playing', () => { mat.map = vt; mat.needsUpdate = true; api.facadeVideo = true; }, { once: true });
    v.addEventListener('error', () => { api.facadeVideo = false; });
    const go = () => v.play().catch(() => {}); go(); addEventListener('pointerdown', go, { once: true });   // 자동 재생이 막힌 폰은 첫 터치에 시작
    api.facadeVideoEl = v;
  }
  api.facade = { scr, path };
})();

/* ----- 광장 사람들 ----- */
const crowdG = new THREE.Group(); G.outG.add(crowdG);
const agents = D.crowd.filter(c => winter || (c.act !== 'skate' && c.act !== 'staff')).map(c => {
  const A = W.buildAvatar({ top: c.top, pants: c.pants, shoe: 0x3a2a22, hair: c.hair, lite: !c.detail, bun: !!c.bun, hat: c.hat || 0, collar: c.hanbok ? 0xf7f3ea : 0, skirt: c.skirt || 0, skirtBand: c.band || 0, tie: c.tie || 0, gat: !!c.gat });
  if (c.scale) A.root.scale.setScalar(c.scale); crowdG.add(A.root);
  const p0 = c.route ? c.route[0] : c.at;
  const n = { c, A, x: p0[0], z: p0[1], h: c.route ? 0 : p0[2], speed: 0, phase: 0, gait: 0, time: c.delay * 1.7, carry: 0, sit: 0, atTable: false, wave: 0, eat: 0, reachL: 0, reachR: 0, sweep: 0, bow: 0, look: 0, headY: 0, clock: -c.delay, i: 1, wait: c.delay, said: false, tick: 0 };
  if (c.bag) { const b = new THREE.Group(); b.position.set(0, -.44, .02); A.armL.add(b); W.part(b, W.uBox, 0x2f5d50, 0, 0, 0, .2, .22, .1); W.part(b, W.uBox, 0x5c9a47, .03, .13, 0, .05, .08, .04); }
  if (c.act === 'photo' || c.act === 'selfie') n.phone = W.part(A.armR, W.uBox, 0x23262b, 0, -.28, .06, .07, .12, .015);
  if (c.act === 'guide') { n.lamp = W.part(A.armL, W.uSphLo, 0xffd98a, 0, -.36, .04, .08, .1, .08); n.lamp.material = new THREE.MeshBasicMaterial({ color: 0xffd98a }); }
  if (c.act === 'sit') { n.sit = 1; n.cup = W.part(A.armR, W.uCyl, 0xf7f3ea, 0, -.26, .06, .035, .08, .035); }
  if (c.dog) {
    const d = new THREE.Group(); crowdG.add(d); n.dog = d; const col = 0xf1e3c8;
    W.part(d, W.uSphLo, col, 0, .2, 0, .11, .1, .19); n.dogHead = W.part(d, W.uSphLo, col, 0, .3, .17, .095, .09, .1); W.part(d, W.uSphLo, 0x2b2320, 0, .29, .265, .022, .02, .02);
    [-1, 1].forEach(s => W.part(d, W.uSphLo, 0xb98a5a, s * .07, .37, .14, .035, .05, .03));
    n.dogLegs = [[-.06, .1], [.06, .1], [-.06, -.1], [.06, -.1]].map(o => W.part(d, W.uCyl, col, o[0], .05, o[1], .028, .1, .028)); n.dogTail = W.part(d, W.uCyl, col, 0, .28, -.2, .02, .1, .02);
    n.leash = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineBasicMaterial({ color: 0x6b4d36 })); n.leash.frustumCulled = false; crowdG.add(n.leash);
    n.dx = n.x - .5; n.dz = n.z + .8; n.dh = 0;
  }
  A.root.position.set(n.x, 0, n.z); A.root.rotation.y = n.h; W.poseAvatar(A, n); return n;
});
const _hv = new THREE.Vector3();
function updateCrowd(dt) {
  const on = !G.indoor() && !G.inPalace(P.x, P.z) && P.z > -40 && P.x > -90; crowdG.visible = on;   // 멀리서 걸어오면 미리 보이게(갑자기 나타나지 않게) if (!on) return;
  const nightNow = X.isNight(), k8 = Math.min(1, dt * 8);
  for (let a = 0; a < agents.length; a++) {
    const n = agents[a], c = n.c; if (c.night) { n.A.root.visible = nightNow; if (!nightNow) continue; }
    if (c.act === 'skate' || c.act === 'staff') { const ro = rinkOpen(); n.A.root.visible = ro; if (!ro) continue; }
    n.time += dt; n.clock += dt; if (n.wave > 0) n.wave = Math.max(0, n.wave - dt); if (n.eat > 0) n.eat = Math.max(0, n.eat - dt / 1.6);
    const pd = Math.hypot(P.x - n.x, P.z - n.z);
    let reachL = 0, reachR = 0, bow = 0, look = 0, headY = 0, sweep = 0, spd = 0;
    if (c.act === 'skate') { const ex = n.x - P.x, ez = n.z - P.z, ed = Math.hypot(ex, ez), R = .8; if (api.rinkFigures) api.rinkFigures().forEach(f => { const fx = n.x - f.x, fz = n.z - f.z, fd = Math.hypot(fx, fz); if (fd < .7 && fd > 1e-3 && onIce(f.x + fx / fd * .7, f.z + fz / fd * .7)) { n.x = f.x + fx / fd * .7; n.z = f.z + fz / fd * .7; } }); if (ed < R) { const ux = ed > 1e-3 ? ex / ed : 1, uz = ed > 1e-3 ? ez / ed : 0, qx = P.x + ux * R, qz = P.z + uz * R; if (onIce(qx, qz)) { n.x = qx; n.z = qz; } } }   // 나를 뚫고 지나가지 않게 비켜 선다(12-10 대표 제보)
    if (c.route) {
      if (n.wait > 0) { n.wait -= dt; headY = Math.sin(n.time * .9) * .5; if (c.act === 'skate') { bow = .18; reachL = reachR = .3; } }
      else {
        const t = c.route[n.i], dx = t[0] - n.x, dz = t[1] - n.z, d = Math.hypot(dx, dz), sp = c.speed;
        if (d < .15) { n.wait = t[2] || 0; n.i = (n.i + 1) % c.route.length; }
        else { const hh = Math.atan2(dx, dz), off = Math.abs(angDiff(hh, n.h)); n.h += clamp(angDiff(hh, n.h), -dt * 5, dt * 5); if (off < 1.0) { const st = Math.min(d, sp * dt); n.x += Math.sin(hh) * st; n.z += Math.cos(hh) * st; spd = sp; n.phase += sp * dt * (c.act === 'skate' ? 1.6 : 3.9); } }
        if (c.act === 'skate') { reachL = .32 + Math.sin(n.time * 3.1) * .22; reachR = .32 + Math.sin(n.time * 2.6 + 1) * .22; bow = .1 + Math.sin(n.time * 1.9) * .05; }
      }
    } else if (c.act === 'photo') {       // 휴대폰을 들고 한 장씩
      reachR = .78; reachL = .5; const cyc = n.clock < 0 ? 9 : n.clock % 6.5; look = -.05;
      if (cyc < .25 && n.tick !== Math.floor(n.clock / 6.5)) { n.tick = Math.floor(n.clock / 6.5); if (pd < 11) G.say(() => G.headPos(n.A), '하나, 둘, 셋!', 1500); agents.forEach(o => { if (o.c.act === 'pose' && !o.c.grp) o.wave = 1.3 + Math.random() * .5; }); }
    } else if (c.act === 'selfie') {      // 광화문을 등지고 둘이서 한 장: 휴대폰을 든 팔을 뻗고, 옆 친구가 손을 흔든다
      reachR = .92; look = -.08; headY = -.12 + Math.sin(n.time * .8) * .05; const cyc = n.clock < 0 ? 9 : n.clock % 7.5;
      if (cyc < .25 && n.tick !== Math.floor(n.clock / 7.5)) { n.tick = Math.floor(n.clock / 7.5); if (pd < 9) G.say(() => G.headPos(n.A), '김치~', 1400); agents.forEach(o => { if (o !== n && o.c.grp === c.grp) o.wave = 1.2; }); }
    } else if (c.act === 'pose') { headY = (c.grp ? .14 : 0) + Math.sin(n.time * .7 + a) * .15; }
    else if (c.act === 'staff') {         // 스케이트를 닦다가 손님이 오면 인사
      const near = pd < 4.6; if (near && !n.said) { n.said = true; n.wave = 1.4; G.say(() => G.headPos(n.A), '스케이트는 무료로 빌려드려요', 2400); } if (pd > 8) n.said = false;
      const face = pd < 16 ? Math.atan2(P.x - n.x, P.z - n.z) : c.at[2]; n.h += clamp(angDiff(face, n.h), -dt * 4, dt * 4);   // 2026-12-10 대표: 매대 안에서 다가오는 나를 바라본다
      if (!near) { reachR = .8; sweep = Math.sin(n.time * 4) * .35; look = .25; bow = .08; } else headY = clamp(angDiff(Math.atan2(P.x - n.x, P.z - n.z), n.h), -1, 1);
    } else if (c.act === 'sit') { headY = Math.sin(n.time * .5) * .6; if (n.eat <= 0 && (n.clock % 9) < dt) n.eat = 1; }
    else if (c.act === 'guide') { reachL = .55; const near = pd < 5.5; if (near && !n.said) { n.said = true; n.wave = 1.4; G.say(() => G.headPos(n.A), '야간 산책은 관람 입구로 들어가요', 2600); } if (pd > 9) n.said = false; headY = near ? clamp(angDiff(Math.atan2(P.x - n.x, P.z - n.z), n.h), -1, 1) : Math.sin(n.time * .6) * .5; }
    n.speed = spd; n.reachL += (reachL - n.reachL) * k8; n.reachR += (reachR - n.reachR) * k8; n.bow += (bow - n.bow) * k8; n.look += (look - n.look) * k8; n.headY += (headY - n.headY) * k8; n.sweep = sweep;
    n.A.root.position.set(n.x, 0, n.z); n.A.root.rotation.y = n.h; W.poseAvatar(n.A, n);
    if (c.act === 'skate') { n.A.legL.rotation.x *= .4; n.A.legR.rotation.x *= .4; n.A.body.rotation.z = Math.sin(n.time * 2.3) * .07; }
    if (n.dog) {                           // 강아지는 반 걸음 뒤에서 따라온다
      const tx = n.x - Math.sin(n.h) * .5 + Math.cos(n.h) * .55, tz = n.z - Math.cos(n.h) * .5 - Math.sin(n.h) * .55, dx = tx - n.dx, dz = tz - n.dz, d = Math.hypot(dx, dz);
      if (d > .12) { const st = Math.min(d, (c.speed + .5) * dt); n.dx += dx / d * st; n.dz += dz / d * st; n.dh += clamp(angDiff(Math.atan2(dx, dz), n.dh), -dt * 7, dt * 7); n.dogLegs.forEach((l, i) => { l.rotation.x = Math.sin(n.time * 13 + (i % 2 ? 0 : Math.PI)) * .6; }); }
      else { n.dogLegs.forEach(l => { l.rotation.x = 0; }); n.dh += clamp(angDiff(Math.atan2(P.x - n.dx, P.z - n.dz), n.dh), -dt * 2, dt * 2) * (pd < 5 ? 1 : 0); }
      n.dog.position.set(n.dx, 0, n.dz); n.dog.rotation.y = n.dh; n.dogTail.rotation.z = Math.sin(n.time * 11) * .6; n.dogTail.rotation.x = -.7; n.dogHead.position.y = .3 + Math.sin(n.time * 3) * .008;
      n.A.armR.getWorldPosition(_hv); const p = n.leash.geometry.attributes.position; p.setXYZ(0, _hv.x, _hv.y - .26, _hv.z); p.setXYZ(1, n.dx + Math.sin(n.dh) * .12, .3, n.dz + Math.cos(n.dh) * .12); p.needsUpdate = true;
    }
  }
}
api.agents = agents; api.crowdOn = () => crowdG.visible;

/* ================= 영화루 사장님의 하루: 아침에는 물컵 준비, 저녁에는 그릇 정리 ================= */
const room = G.rooms.chinese;
function shopPhase() { const h = X.kstNow().getUTCHours(); return h >= 5 && h < 11 ? 'morning' : h >= 17 && h < 23 ? 'evening' : 'day'; }
let phaseNow = null;
function applyShopPhase() {
  if (!room || !room.cups) return; const ph = shopPhase(); if (ph === phaseNow) return; phaseNow = ph;
  room.cups.forEach(c => { if (ph === 'evening') { c.scale.set(.075, .04, .075); c.material = bowlMat; } else { c.scale.set(.036, .085, .036); c.material = cupMat; } });
}
const cupMat = room && room.cups[0] ? room.cups[0].material : null, bowlMat = new THREE.MeshLambertMaterial({ color: 0xf4f1ea });
api.shopPhase = () => phaseNow;
hooks.place.push(id => { if (id === 'chinese') { applyShopPhase(); if (phaseNow === 'morning') G.hint('아침 장사 중이에요. 빈 의자에 앉아 차림표를 눌러요', 3600); else if (phaseNow === 'evening') G.hint('저녁 장사 중이에요. 빈 의자에 앉아 차림표를 눌러요', 3600); } });

/* ================= 매 프레임 ================= */
let slow = 0, wasPalace = false, chime = 4;
hooks.update.push(dt => {
  updateGuards(dt); updateSkate(dt); updateCrowd(dt);
  slow += dt; if (slow > 1) { slow = 0; applyNight(false); api.treeLights(); rinkG.visible = rinkOpen(); }
  if (crowdG.visible) { bbClock += dt; if (bbClock > BB.everySec) { bbClock = 0; nextAd(); } fadeTick(dt); if (treeLit()) twinkles.forEach((t, i) => { t.scale.setScalar(.06 + .05 * Math.abs(Math.sin(P.time * 2.2 + i * 1.3))); }); }
  const inP = G.inPalace(P.x, P.z);
  if (inP && !wasPalace && night) { /* 안내 한 줄은 관람을 고른 뒤 town7.js가 띄운다(낮 관람을 골랐는데 밤 안내가 뜨던 것을 없앰) */ }
  wasPalace = inP;
  if (night && inP) {
    api.refMat.opacity = .24 + .08 * Math.sin(P.time * 1.3); api.reflections.forEach((r, i) => { r.scale.x = 1 + .25 * Math.sin(P.time * 1.7 + i * 1.9); });
    if (G.isSnd() && (chime -= dt) < 0) { chime = 6 + Math.random() * 6; G.tone(1568, .9, 'sine', .025, 0, 1560); G.tone(2093, .7, 'sine', .014, .12); }   // 처마 풍경 소리(연출)
  }
});
applyNight(true); applyMode();
});
})();
