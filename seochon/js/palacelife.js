/* 한국이랑 · 서촌이랑 궁 안 살아 있는 장면(2026-12-11 대표: "궁 안이 휑해. 의미 없이 걷기만 하는 아바타 말고 진짜 있을 법한 행동,
   수문장 교대식 같은 재현 행사를 북적북적하게, 연못에는 물고기 떼가 헤엄치고 튀어 오르고, 청둥오리 떼와 엄마 오리 · 아기 오리")
   - 군중은 인스턴스로 그린다: 사람 수와 상관없이 부위 종류(구 · 원기둥 · 다리 · 소매 …)마다 드로콜 하나. 갤럭시에서 가볍게
   - 경복궁 흥례문 앞마당: 수문장 교대식 재현(취타대 · 깃발 · 창 든 수문군 · 수문장), 줄 뒤 구경꾼(휴대폰으로 찍기 · 박수 · 셀카에 V), 매표소 줄
   - 경복궁 안: 해설사 따라 듣는 무리, 근정전 앞 단체 사진(V · 어깨동무 · 점프), 어깨동무하고 걷는 친구, 투호 놀이 체험(눌러서 해 보기)
   - 덕수궁: 대한문 앞 수문장 교대식 재현과 구경꾼, 대한문 옆 매표소 줄, 중화전 앞 단체 사진, 함녕전 앞 해설 무리
   - 연못(경회루 · 향원정): 잉어 떼, 여러 군데서 튀어 오르는 잉어, 청둥오리 떼(수컷 초록 머리 · 암컷 갈색), 엄마 오리 뒤를 줄지어 따르는 아기 오리
   모두 지어낸 연출용 인물(실존 인물 아님) · 단순 모형. 교대식은 게임 속 재현이며 실제 시간은 공식 안내를 확인하라고 적는다.
   걷는 길 · 기존 체험은 건드리지 않는다(추가만). 카메라 코드는 건드리지 않는다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, W = G.W, P = G.P, D = G.D, clamp = G.clamp, PI = Math.PI;
const R = D.realMap; if (!R || !R.on || !R.links) { api.palaceLife = { on: false }; return; }
let seed = 20261211; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const lerp = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const OUT = G.outG, col = new THREE.Color();
const isNight = () => !!(X.isNight && X.isNight());

/* =====================================================================================
   인스턴스 군중: 뼈대 하나(Object3D)를 사람마다 자세를 바꿔 가며 계산하고, 부위 행렬을 인스턴스 배열에 옮겨 적는다
   ===================================================================================== */
const GEO = {
  sph: new THREE.SphereGeometry(1, 12, 9), lo: new THREE.SphereGeometry(1, 8, 6), cyl: new THREE.CylinderGeometry(1, 1, 1, 10), box: new THREE.BoxGeometry(1, 1, 1),
  leg: new THREE.CylinderGeometry(1, .86, 1, 8), sleeve: new THREE.CylinderGeometry(.78, 1, 1, 8), hem: new THREE.CylinderGeometry(.84, 1, 1, 12),
  skirt: new THREE.CylinderGeometry(.62, 1, 1, 12), hair: new THREE.SphereGeometry(1, 12, 7, 0, PI * 2, 0, 1.78), cone: new THREE.CylinderGeometry(.25, 1, 1, 8)
};
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const shadowMat = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, 'rgba(40,30,20,.5)'); g.addColorStop(1, 'rgba(40,30,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }); })();
const shadowGeo = new THREE.PlaneGeometry(.78, .78); shadowGeo.rotateX(-PI / 2);
const tint = hex => W.lam(hex).color;   // 아바타와 같은 색 바꿈표(낮 · 밤 팔레트)

/* 뼈대 */
const rig = { parts: [] };
rig.root = new THREE.Object3D(); rig.body = new THREE.Object3D(); rig.root.add(rig.body);
const node = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
rig.head = node(rig.body, 0, .99, 0);
rig.legL = node(rig.body, .09, .36, 0); rig.legR = node(rig.body, -.09, .36, 0);
rig.armL = node(rig.body, .205, .69, 0); rig.armR = node(rig.body, -.205, .69, 0);
rig.handR = node(rig.armR, 0, -.25, .03); rig.handL = node(rig.armL, 0, -.25, .03);
rig.upR = node(rig.handR, 0, 0, 0); rig.upR.rotation.order = 'ZYX';   // 창 · 깃대처럼 팔을 움직여도 곧게 서는 물건
rig.cloth = node(rig.upR, 0, 1.95, 0);                                 // 깃발 천(바람에 흔들림)
rig.gcloth = node(rig.upR, 0, 1.02, 0);
/* part(부모, 모양, 색 이름, 위치, 크기, 회전, 조건) */
function part(par, g, c, x, y, z, sx, sy, sz, rx, ry, rz, opt) {
  const o = new THREE.Object3D(); o.position.set(x, y, z); o.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); o.rotation.set(rx || 0, ry || 0, rz || 0); par.add(o);
  rig.parts.push({ o, g, c, opt: opt || null }); return o;
}
const K = 1.055, B = rig.body, H = rig.head;
part(rig.root, 'shadow', null, 0, .025, 0, 1);
part(B, 'sph', 'pants', 0, .42, 0, .19, .14, .172);
part(B, 'sph', 'top', 0, .58, 0, .202, .2, .182);
part(B, 'hem', 'top', 0, .462, 0, .214, .1, .192);
part(B, 'skirt', 'skirt', 0, .3, 0, .262, .4, .236, 0, 0, 0, 'skirt');
part(B, 'cyl', 'belt', 0, .5, 0, .212, .035, .192, 0, 0, 0, 'belt');
part(B, 'cyl', 'skin', 0, .775, 0, .08, .09, .078);
part(B, 'cyl', 'collar', 0, .758, -.004, .128, .05, .118, .2);
[-1, 1].forEach(k => part(B, 'box', 'collar', k * .05, .668, .16, .046, .21, .024, -.16, 0, k * .5, 'hanbok'));
part(B, 'box', 'tie', .05, .556, .181, .032, .12, .014, 0, 0, -.14, 'hanbok');
part(B, 'box', 'pack', 0, .6, -.19, .26, .34, .16, 0, 0, 0, 'pack');                    // 배낭
part(B, 'box', 'dark', 0, .55, .2, .13, .09, .07, 0, 0, 0, 'neckcam');                  // 목에 건 카메라
part(B, 'cyl', 'drum', 0, .52, .27, .17, .15, .17, PI / 2 - .35, 0, 0, 'drum');         // 용고(배에 단 북)
part(B, 'cyl', 'gold', 0, .52, .27, .178, .04, .178, PI / 2 - .35, 0, 0, 'drum');
part(H, 'sph', 'skin', 0, 0, 0, .27 * K, .255 * K, .26 * K);
part(H, 'hair', 'hair', 0, 0, 0, .287 * K, .275 * K, .28 * K, -.42);
[-1, 1].forEach(s => { part(H, 'lo', 'hair', s * .264, -.05, -.02, .072, .104, .104); part(H, 'lo', 'eye', s * .1, -.015, .257, .03, .038, .016); });
part(H, 'lo', 'hair', 0, .285, -.074, .094, .088, .094, 0, 0, 0, 'bun');
part(H, 'cyl', 'hat', 0, .262, -.01, .212, .09, .212, 0, 0, 0, 'cap'); part(H, 'sph', 'hat', 0, .322, -.01, .222, .1, .222, 0, 0, 0, 'cap');
part(H, 'cyl', 'hat', 0, .2, -.01, .4, .014, .4, 0, 0, 0, 'jeon'); part(H, 'cone', 'hat', 0, .3, -.01, .17, .2, .17, 0, 0, 0, 'jeon'); part(H, 'lo', 'plume', 0, .42, -.01, .07, .07, .07, 0, 0, 0, 'jeon');   // 전립(수문장 모자)
[rig.legL, rig.legR].forEach(l => { part(l, 'leg', 'pants', 0, -.115, 0, .084, .21, .088); part(l, 'lo', 'shoe', 0, -.297, .04, .09, .066, .13); });
[rig.armL, rig.armR].forEach(a => { part(a, 'lo', 'top', 0, 0, 0, .078); part(a, 'sleeve', 'top', 0, -.1, 0, .07, .2, .07); part(a, 'sph', 'skin', 0, -.238, 0, .068); });
/* 오른손 물건 */
part(rig.handR, 'box', 'dark', 0, -.03, .04, .07, .12, .015, 0, 0, 0, 'phone');
part(rig.handR, 'box', 'dark', 0, -.02, .06, .1, .08, .07, 0, 0, 0, 'cam');
[-1, 1].forEach(k => part(rig.handR, 'box', 'skin', k * .022, -.1, .0, .018, .09, .018, 0, 0, k * .28, 'vf'));   // V 손가락
part(rig.handR, 'cyl', 'horn', 0, .02, .32, .018, .62, .018, PI / 2, 0, 0, 'horn'); part(rig.handR, 'cone', 'gold', 0, .02, .66, .07, .1, .07, PI / 2, 0, 0, 'horn');   // 나발
part(rig.handR, 'cyl', 'wood', 0, -.04, .12, .012, .3, .012, 1.25, 0, 0, 'sticks'); part(rig.handL, 'cyl', 'wood', 0, -.04, .12, .012, .3, .012, 1.25, 0, 0, 'sticks');   // 북채
part(rig.handR, 'cyl', 'wood', 0, -.03, .16, .01, .5, .01, 1.35, 0, 0, 'arrow');        // 투호 화살
part(rig.upR, 'cyl', 'wood', 0, .5, 0, .022, 1.9, .022, 0, 0, 0, 'spear'); part(rig.upR, 'cyl', 'steel', 0, 1.5, 0, .035, .24, .012, 0, 0, 0, 'spear'); part(rig.upR, 'lo', 'plume', 0, 1.36, 0, .06, .09, .06, 0, 0, 0, 'spear');
part(rig.upR, 'cyl', 'wood', 0, 1.0, 0, .026, 2.7, .026, 0, 0, 0, 'flag'); part(rig.upR, 'lo', 'gold', 0, 2.38, 0, .06, .08, .06, 0, 0, 0, 'flag');
part(rig.cloth, 'box', 'flag', 0, 0, .4, .02, .78, .74, 0, 0, 0, 'flag'); part(rig.cloth, 'box', 'flag2', 0, -.42, .4, .022, .08, .76, 0, 0, 0, 'flag');
part(rig.upR, 'cyl', 'wood', 0, .55, 0, .014, 1.1, .014, 0, 0, 0, 'gflag'); part(rig.gcloth, 'box', 'flag', 0, 0, .15, .012, .22, .28, 0, 0, 0, 'gflag');   // 해설사 작은 깃발

/* 군중 하나 = 부위 모양마다 InstancedMesh 하나 */
const DYN = { vf: n => (n.vsign || 0) > .55 || (n.selfieV || 0) > .55 };
function Crowd(N, name) {
  const per = {}; rig.parts.forEach(p => { p.slot = per[p.g] = (per[p.g] || 0); per[p.g]++; });
  const meshes = {};
  Object.keys(per).forEach(g => {
    const m = g === 'shadow' ? new THREE.InstancedMesh(shadowGeo, shadowMat, N * per[g]) : new THREE.InstancedMesh(GEO[g], new THREE.MeshLambertMaterial({ color: 0xffffff }), N * per[g]);
    if (g !== 'shadow') m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * per[g] * 3), 3);
    m.frustumCulled = false; m.count = 0; if (g === 'shadow') m.renderOrder = 1; m.name = name + ':' + g; meshes[g] = m;
  });
  const grp = new THREE.Group(); grp.name = name; Object.values(meshes).forEach(m => grp.add(m)); OUT.add(grp);
  const people = [], proxies = new THREE.Group(); OUT.add(proxies);
  const C = {
    grp, people, meshes, on: true,
    add(o) {   // o: 색(top, pants, skirt, hair, skin, shoe, hat, tie, collar, flag …), opts(배열), x, z, h, s(크기)
      const i = people.length; if (i >= N) return null;
      const c = Object.assign({ top: 0xe9dcc0, pants: 0x4a4f57, skin: 0xeec3a0, hair: 0x2a2320, shoe: 0x2a2320, eye: 0x2b2320, collar: o.top || 0xf7f3ea, tie: 0x9d5144, hat: 0x1d1a18, plume: 0xc8452b, belt: 0x2a2320,
        dark: 0x23262b, wood: 0x6b4d36, steel: 0xdfe2e5, gold: 0xd9a63a, drum: 0x2f5d9a, horn: 0xc9a14a, flag: 0x2f5d9a, flag2: 0xd9a63a, pack: 0x2f5d50 }, o.col || {});
      if (!o.col || !o.col.collar) c.collar = (o.opts || []).indexOf('hanbok') >= 0 ? 0xf7f3ea : c.top;
      const has = {}; (o.opts || []).forEach(k => { has[k] = true; });
      const n = { x: o.x || 0, z: o.z || 0, h: o.h || 0, s: o.s || 1, y: 0, speed: 0, phase: rnd() * 6, time: rnd() * 9, i, c, has, vis: true, prox: new THREE.Object3D() };
      Object.defineProperty(n.prox.userData, "cnode", { value: n, writable: true, configurable: true }); /* 비열거: JSON·clone에 안 걸리게 */ proxies.add(n.prox); if (o.solid !== false && W.people) W.people.push(n.prox);
      rig.parts.forEach(p => { if (!p.c) return; meshes[p.g].setColorAt(i * per[p.g] + p.slot, tint(c[p.c] != null ? c[p.c] : 0xff00ff)); });
      Object.values(meshes).forEach(m => { m.count = (i + 1) * per[m.name.split(':')[1]]; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
      people.push(n); return n;
    },
    setVisible(v) { if (C.on === v) return; C.on = v; grp.visible = v; proxies.visible = v; },
    write() {
      people.forEach(n => {
        if (!n.vis || (n.x - P.x) ** 2 + (n.z - P.z) ** 2 > 6400) { rig.parts.forEach(p => meshes[p.g].setMatrixAt(n.i * per[p.g] + p.slot, ZERO)); n.prox.position.set(0, -50, 0); return; }
        /* 사람끼리 비켜 서기(collide.js crowdAvoid가 정한 ox, oz): 그릴 때만 더하고 상태(n.x, n.z)는 그대로 둔다 */
        const bx = n.x, bz = n.z; n.x += n.ox || 0; n.z += n.oz || 0;
        pose(n); rig.root.updateMatrixWorld(true);
        rig.parts.forEach(p => { const ok = !p.opt || (n.has[p.opt] && (!DYN[p.opt] || DYN[p.opt](n)));
          meshes[p.g].setMatrixAt(n.i * per[p.g] + p.slot, ok ? p.o.matrixWorld : ZERO); });
        n.prox.position.set(n.x, n.gy || 0, n.z); n.x = bx; n.z = bz;
      });
      Object.values(meshes).forEach(m => { m.instanceMatrix.needsUpdate = true; });
    }
  };
  return C;
}

/* 자세: 걷기(행진), 휴대폰 들기, 셀카, V, 어깨동무, 손 흔들기, 박수, 북 치기, 나발, 던지기, 가리키기, 인사, 뛰기 */
function pose(n) {
  const mv = clamp(n.speed / 1.2, 0, 1), sw = Math.sin(n.phase), t = n.time, mar = n.march ? 1 : 0;
  const legA = lerp(.55, .85, mar) * mv, armA = lerp(.45, .6, mar) * mv;
  let lL = -sw * legA, lR = sw * legA, aLx = sw * armA, aRx = -sw * armA, aLz = .1, aRz = -.1;
  let by = Math.abs(Math.cos(n.phase)) * .016 * mv + Math.sin(t * 2.1) * .004 * (1 - mv), lean = .04 * mv, hx = n.look || 0;
  const L = (k, x, z) => { aLx = lerp(aLx, x, k); aLz = lerp(aLz, z, k); }, Rr = (k, x, z) => { aRx = lerp(aRx, x, k); aRz = lerp(aRz, z, k); };
  if (n.hold) Rr(1, -.38 + .06 * Math.sin(t * .7), -.12);                                   // 창 · 깃대를 쥔 팔
  if (n.phoneUp) { Rr(n.phoneUp, -1.6, .14); hx -= .06 * n.phoneUp; }
  if (n.selfie) { Rr(n.selfie, -2.0, .4); hx -= .08 * n.selfie; }
  if (n.selfieV) L(n.selfieV, -2.85, .6);
  if (n.vsign) Rr(n.vsign, -2.85, -.6);
  if (n.hugL) L(n.hugL, -.25, 1.3);
  if (n.hugR) Rr(n.hugR, -.25, -1.3);
  if (n.wave) Rr(Math.min(1, n.wave), 0, -(2.5 + Math.sin(t * 13) * .35));
  if (n.clap) { const c = Math.sin(t * 15) * .12; L(n.clap, -1.25, -.48 + c); Rr(n.clap, -1.25, .48 - c); }
  if (n.drum) { L(n.drum, -1.0 + .4 * Math.max(0, Math.sin(t * 7)), -.32); Rr(n.drum, -1.0 + .4 * Math.max(0, Math.sin(t * 7 + PI)), .32); }
  if (n.horn) { L(n.horn, -1.75, -.5); Rr(n.horn, -1.75, .5); hx -= .1 * n.horn; }
  if (n.point) Rr(n.point, -1.45, .05);
  if (n.throwK != null) { const k = n.throwK, a = k < .55 ? lerp(-.3, .7, ease(k / .55)) : lerp(.7, -1.7, ease((k - .55) / .2)); Rr(1, a, -.12); lean += k > .55 && k < .85 ? .1 : 0; }
  if (n.listen) hx += .05 * n.listen;
  lean += n.bow || 0; by += n.jump || 0;
  if (n.jump > .05) { lL = -.5; lR = -.5; }
  const r = rig;
  r.root.position.set(n.x, (n.gy || 0) + (n.y || 0), n.z); r.root.rotation.set(0, n.h, 0); r.root.scale.setScalar(n.s);
  r.body.position.y = by; r.body.rotation.x = lean;
  r.head.rotation.set(hx, (n.headY || 0) + sw * .05 * mv, 0);
  r.legL.rotation.set(lL, 0, 0); r.legR.rotation.set(lR, 0, 0);
  r.armL.rotation.set(aLx, 0, aLz); r.armR.rotation.set(aRx, 0, aRz);
  r.upR.rotation.set(-aRx - lean, 0, -aRz);
  r.cloth.rotation.y = Math.sin(t * 1.6 + n.i) * .35 + Math.sin(t * 3.7) * .08;
  r.gcloth.rotation.y = Math.sin(t * 2.2 + n.i) * .3;
}

/* 걸어가기: 목표점 쪽으로 v 속도. 다 왔으면 true */
function walkTo(n, tx, tz, v, dt, face) {
  const dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz);
  if (d < .06) { n.x = tx; n.z = tz; n.speed += (0 - n.speed) * Math.min(1, dt * 6); if (face != null) n.h += clamp(G.angDiff(face, n.h), -dt * 3, dt * 3); n.phase += n.speed * dt * 3.6; return true; }
  const s = Math.min(d, v * dt); n.x += dx / d * s; n.z += dz / d * s;
  n.h += clamp(G.angDiff(Math.atan2(dx, dz), n.h), -dt * 4, dt * 4); n.speed += (v - n.speed) * Math.min(1, dt * 6); n.phase += n.speed * dt * 3.6;
  return false;
}
const still = (n, dt, face) => { n.speed += (0 - n.speed) * Math.min(1, dt * 6); n.phase += n.speed * dt * 3.6; if (face != null) n.h += clamp(G.angDiff(face, n.h), -dt * 3, dt * 3); };

/* 옷 */
const SKIN = [0xf6d7bd, 0xeec3a0, 0xe0ac84, 0xc68e63, 0x9c6a48, 0x6e4a33, 0xf3dcc8];
const HAIR = [0x2a2320, 0x2a2320, 0x3a2a22, 0x5a3a2a, 0x8c6a4a, 0xd8b46a, 0xe6cf98, 0xa0522d, 0x8c8782, 0x2a2320];
const HB = [
  { top: 0xf6dfe6, pants: 0xc8456b, tie: 0x8a2f4b, skirt: 0xc8456b }, { top: 0xf4edd2, pants: 0x2f4b7c, tie: 0xc8456b, skirt: 0x2f4b7c },
  { top: 0xfff3d6, pants: 0x526454, tie: 0x9d5144, skirt: 0x526454 }, { top: 0xe9d8f0, pants: 0x6b4d8a, tie: 0xdba85f, skirt: 0x6b4d8a },
  { top: 0x8fbcae, pants: 0x34507a, tie: 0x2c3e66 }, { top: 0x5b6fa8, pants: 0xe9dcc0, tie: 0x2f3f66 }, { top: 0xc79a4b, pants: 0xf1e6cc, tie: 0x9d5144 },
  { top: 0xdfe8f0, pants: 0x9d5144, tie: 0x9d5144, skirt: 0x9d5144 }, { top: 0x3f6aa8, pants: 0xf1e6cc, tie: 0xdba85f }, { top: 0xf2d36b, pants: 0x2f4b7c, tie: 0xc8456b, skirt: 0x2f4b7c }
];
const CASUAL = [
  { top: 0xe58a2a, pants: 0x3a4f6e }, { top: 0x6fa8c7, pants: 0x4a4f57 }, { top: 0xd65b6b, pants: 0x2d3340 }, { top: 0x8fbf6a, pants: 0x5a5048 },
  { top: 0xf4f4f0, pants: 0x3a4f6e }, { top: 0x353a40, pants: 0x2a2d33 }, { top: 0xdba85f, pants: 0x4a4f57 }, { top: 0xcfe0ee, pants: 0x3a3f47 }, { top: 0x9d5144, pants: 0x353a38 }
];
const pick = a => a[Math.floor(rnd() * a.length)];
/* 관람객 한 명: 한복(대여) 또는 평상복. extra: 더 붙일 것 */
function visitor(crowd, x, z, h, extra) {
  const hb = rnd() < .55, o = hb ? pick(HB) : pick(CASUAL), opts = ['_'];
  if (hb) { opts.push('hanbok'); if (o.skirt) opts.push('skirt'); }
  if (rnd() < .35) opts.push('bun');
  if (!hb && rnd() < .35) opts.push('cap'); if (!hb && rnd() < .3) opts.push('pack');
  (extra || []).forEach(e => opts.push(e));
  return crowd.add({ x, z, h, opts, col: { top: o.top, pants: o.pants, skirt: o.skirt || o.pants, tie: o.tie || 0x9d5144, hair: pick(HAIR), skin: pick(SKIN), shoe: hb ? 0xf7f3ea : 0x2a2320, hat: pick([0xf2e3c2, 0x353a38, 0xd65b6b, 0x2f4b6e]), pack: pick([0x2f5d50, 0xb5523d, 0x353a38]) } });
}

/* 보이기 · 계산 범위 */
const near2 = (x, z, r) => (P.x - x) ** 2 + (P.z - z) ** 2 < r * r;

/* =====================================================================================
   1) 경복궁 흥례문 앞마당: 수문장 교대식 재현 · 구경꾼 · 매표소 줄
   ===================================================================================== */
const scenes = [];
const FC = R.links.forecourt;
let fcApi = null;
if (FC && FC.inside) (function forecourt() {
  const X0 = FC.x, Z0 = FC.z, crowd = Crowd(96, 'pl-fc');
  const gateZ = Z0 - 10.4;   // 흥례문 앞 돌단 바로 앞
  /* 고정 소품: 큰 북(받침대), 구경 줄(낮은 기둥 + 줄). 가운데 길(x ±3)은 비워 둔다 */
  const zs = 'pl-fc';
  const dx = X0 - 7.2, dz = gateZ + .6;
  W.box(zs, dx - .55, 0, dz, .12, 1.1, .12, 0x6b4d36); W.box(zs, dx + .55, 0, dz, .12, 1.1, .12, 0x6b4d36); W.box(zs, dx, .95, dz, 1.3, .1, .14, 0x6b4d36);
  W.cyl(zs, dx, .55, dz, .5, .7, 0xa3402f, 14); W.cyl(zs, dx, .55, dz, .52, .06, 0xd9a63a, 14); W.cyl(zs, dx, 1.19, dz, .52, .06, 0xd9a63a, 14);
  const ropeZ = Z0 - 4.6;
  [[-17, -3.2], [3.2, 15.5]].forEach(seg => { for (let x = seg[0]; x <= seg[1] + .01; x += (seg[1] - seg[0]) / 4) W.cyl(zs, X0 + x, 0, ropeZ, .06, .75, 0x3a3f47, 8);
    W.box(zs, X0 + (seg[0] + seg[1]) / 2, .66, ropeZ, seg[1] - seg[0], .03, .03, 0xc8452b); });
  W.sign(OUT, '수문장 교대식 재현 · 게임 속 연출', X0 - 9.5, 1.35, ropeZ + .02, 'S', { w: 3.0, h: .32, bg: 0xf4ecd8, fg: 0x3b2a20, border: true });
  const m = W.flushZone(zs); if (m) OUT.add(m);

  /* --- 교대식 부대 둘(번갈아 '들어오는 쪽'과 '나가는 쪽') --- */
  const RED = 0xb3382c, BLUE = 0x2f4b7c, YEL = 0xd9a93a, FLAGS = [0x2f5d9a, 0xc8452b, 0xf0c63a, 0xf4f1e8, 0x2a2a2e];   // 오방색 깃발
  function troupe(robe) {
    const mem = [];
    const mk = (role, o, col) => { const n = crowd.add({ x: X0 + 26, z: gateZ + 2, h: -PI / 2, opts: ['skirt', 'belt', 'jeon'].concat(o), col: Object.assign({ top: robe, pants: 0x2a2a3a, skirt: robe, skin: pick(SKIN.slice(0, 4)), hair: 0x2a2320, shoe: 0x1d1a18, belt: 0x2a2320 }, col) }); n.role = role; mem.push(n); return n; };
    mk('chief', [], { top: BLUE, skirt: BLUE, belt: 0xd9a63a, plume: 0xd9a63a });                                  // 수문장
    for (let i = 0; i < 4; i++) mk('band', [i < 2 ? 'drum' : 'horn', i < 2 ? 'sticks' : '_'], { top: YEL, skirt: YEL, drum: i ? 0x2f5d9a : 0xc8452b });   // 취타대
    for (let i = 0; i < 4; i++) mk('flag', ['flag'], { flag: FLAGS[i], flag2: FLAGS[(i + 2) % 5] });
    for (let i = 0; i < 6; i++) mk('spear', ['spear']);
    return mem;
  }
  const TA = troupe(RED), TB = troupe(0x8f2a22);
  /* 선 자리: 쪽(-1 서쪽, 1 동쪽)마다 흥례문 앞 두 줄. 맨 안쪽(가운데 길 쪽)에 수문장 */
  function post(mem, side) {
    let k = 0, kb = 0;
    mem.forEach(n => {
      if (n.role === 'chief') { n.px = X0 + side * 3.9; n.pz = gateZ + 1.4; }
      else if (n.role === 'band') { n.px = X0 + side * (5.2 + kb * 1.05); n.pz = gateZ + 3.0; kb++; }
      else { n.px = X0 + side * (5.2 + (k % 5) * 1.05); n.pz = gateZ + 1.4 - (k >= 5 ? 1.1 : 0); if (k >= 5) n.px = X0 + side * (4.6 + (k - 5) * 1.05); k++; }
      n.pface = side < 0 ? PI / 2 : -PI / 2;   // 가운데(어도)를 본다
    });
  }
  /* 들어오는 길: 북동쪽 모퉁이(협생문 쪽)에서 나와 흥례문 앞을 따라 동쪽 자리로.
     나가는 길: 서쪽 자리에서 서쪽 박물관 길(담이 트인 곳)로 나가 사라진다 */
  const CYC = 140;
  let tC = 34, flip = false;   // 처음 볼 때 이미 서 있는 장면부터
  const L = () => flip ? TB : TA, Rt = () => flip ? TA : TB;   // L: 지금 서쪽에 서 있는(나갈) 부대, Rt: 들어오는 부대
  function resetCycle() {
    post(L(), -1); L().forEach(n => { n.x = n.px; n.z = n.pz; n.h = n.pface; n.vis = true; n.state = 'post'; });
    post(Rt(), 1); Rt().forEach((n, i) => { n.vis = false; n.state = 'wait'; n.delay = i * .55; n.x = X0 + 22.5; n.z = gateZ + 1.6; n.h = -PI / 2; });
  }
  resetCycle();
  Rt().forEach(n => { n.x = n.px; n.z = n.pz; n.h = n.pface; n.vis = true; n.state = 'post'; });   // 처음 볼 때는 두 부대가 마주 선 장면부터
  let wasNight = false;
  const ex = { on: false };
  function stepTroupe(dt) {
    tC += dt; TA.concat(TB).forEach(n => { n.time += dt; });
    if (tC > CYC) { tC -= CYC; flip = !flip; resetCycle(); }
    const inc = Rt(), out = L();
    /* 0~30초: 들어오기(한 줄로 행진) */
    inc.forEach(n => {
      if (n.state === 'wait') { if (tC > 2 + n.delay * 2) { n.state = 'in'; n.vis = true; n.x = X0 + 22.5; n.z = gateZ + 1.6; } else return; }
      if (n.state === 'in') { n.march = true; n.hold = n.has.spear || n.has.flag; if (walkTo(n, n.px, n.pz, .9, dt, n.pface)) n.state = 'post'; }
      if (n.state === 'post') { n.march = false; still(n, dt, n.pface); }
    });
    /* 나갈 부대: 70초부터 서쪽으로 행진해 나간다 */
    out.forEach((n, i) => {
      if (n.state === 'post' && tC > 72 + i * .55) n.state = 'go1';
      if (n.state === 'go1') { n.march = true; if (walkTo(n, X0 - 20, gateZ + 1.6, .95, dt)) n.state = 'go2'; }
      else if (n.state === 'go2') { if (walkTo(n, X0 - 22, Z0 + 0, .95, dt)) n.state = 'go3'; }
      else if (n.state === 'go3') { if (walkTo(n, X0 - 33, Z0 + 0, .95, dt)) { n.state = 'gone'; n.vis = false; } }
      else if (n.state === 'post') { n.march = false; n.hold = n.has.spear || n.has.flag; still(n, dt, n.pface); }
    });
    /* 30~60초: 두 수문장이 가운데로 나와 신표를 주고받고 인사 */
    const ca = out.find(n => n.role === 'chief'), cb = inc.find(n => n.role === 'chief');
    ex.on = tC > 32 && tC < 62;
    [[ca, -1], [cb, 1]].forEach(a => { const n = a[0], s = a[1]; if (!n || n.state !== 'post' && n.state !== 'ex') return;
      if (ex.on) { n.state = 'ex'; const at = walkTo(n, X0 + s * 1.15, gateZ + 2.2, .7, dt, s < 0 ? PI / 2 : -PI / 2); const k = tC - 32;
        n.bow = at ? .28 * Math.max(0, Math.sin(clamp((k - 6) / 3, 0, 1) * PI)) + .28 * Math.max(0, Math.sin(clamp((k - 20) / 3, 0, 1) * PI)) : 0;
        n.point = at && k > 11 && k < 17 ? ease((k - 11) * 2) * ease((17 - k) * 2) : 0; }
      else if (n.state === 'ex') { n.bow = 0; n.point = 0; if (walkTo(n, n.px, n.pz, .7, dt, n.pface)) n.state = 'post'; } });
    /* 취타대: 행진 · 의식 동안 연주 */
    const playing = tC < 32 || (tC > 60 && tC < 100);
    inc.concat(out).forEach(n => { if (n.role !== 'band' || !n.vis) return; const k = playing ? 1 : 0;
      n.drum = n.has.drum ? lerp(n.drum || 0, k, Math.min(1, dt * 4)) : 0; n.horn = n.has.horn ? lerp(n.horn || 0, k, Math.min(1, dt * 4)) : 0; });
  }

  /* --- 구경꾼: 줄 뒤에 서서 휴대폰으로 찍기, 박수, 셀카에 V, 아이는 가리키기 --- */
  const fans = [];
  [[-16.5, -3.6], [3.6, 15]].forEach(seg => {
    for (let r = 0; r < 2; r++) for (let x = seg[0] + (r ? .5 : 0); x <= seg[1]; x += 1.0 + rnd() * .35) {
      if (rnd() < .18) continue;
      const kid = rnd() < .12, n = visitor(crowd, X0 + x + (rnd() - .5) * .2, ropeZ + .7 + r * 1.05 + rnd() * .25, PI + (rnd() - .5) * .5, kid ? [] : (rnd() < .5 ? ['phone'] : []));
      if (!n) continue; if (kid) n.s = .72; n.kind = kid ? 'kid' : n.has.phone ? 'phone' : 'clap'; n.h0 = n.h; n.tw = rnd() * 9; fans.push(n);
    }
  });
  /* 셀카 찍는 둘(교대식을 등지고 V) */
  const selfies = [];
  [[-11.5, ropeZ + 3.4], [9.5, ropeZ + 3.6]].forEach(a => { const p1 = visitor(crowd, X0 + a[0], a[1], 0, ['phone']), p2 = visitor(crowd, X0 + a[0] + .45, a[1] + .05, 0);
    if (p1 && p2) { p1.kind = 'selfie'; p2.kind = 'selfmate'; selfies.push(p1, p2); } });
  function stepFans(dt) {
    fans.forEach(n => { n.time += dt; n.tw -= dt; still(n, dt);
      if (n.tw < 0) { n.tw = 3 + rnd() * 6; n.look2 = (rnd() - .5) * .9; }
      n.headY = lerp(n.headY || 0, n.look2 || 0, Math.min(1, dt * 2));
      const big = ex.on;   // 인사 장면에서는 휴대폰을 더 많이 든다
      if (n.kind === 'phone') n.phoneUp = lerp(n.phoneUp || 0, (big || Math.sin(n.time * .3 + n.i) > -.2) ? 1 : 0, Math.min(1, dt * 3));
      else if (n.kind === 'clap') n.clap = lerp(n.clap || 0, (big && Math.sin(n.time * .6 + n.i) > .4) || (tC > 26 && tC < 31) ? 1 : 0, Math.min(1, dt * 4));
      else if (n.kind === 'kid') { n.point = lerp(n.point || 0, Math.sin(n.time * .5 + n.i) > .3 ? 1 : 0, Math.min(1, dt * 3)); n.jump = Math.max(0, Math.sin(n.time * 7)) * .05 * (n.point || 0); }
    });
    selfies.forEach(n => { n.time += dt; still(n, dt, 0);
      const k = (Math.sin(n.time * .35) + 1) / 2 > .35 ? 1 : 0;
      if (n.kind === 'selfie') { n.selfie = lerp(n.selfie || 0, k, Math.min(1, dt * 3)); n.selfieV = n.selfie; n.has.phone = true; }
      else { n.vsign = lerp(n.vsign || 0, k, Math.min(1, dt * 3)); n.hugL = 0; n.headY = -.25 * n.vsign; }
    });
  }

  /* --- 매표소 줄: 앞사람이 표를 사고 흥례문으로 걸어 들어가면 줄이 한 칸씩 당겨진다. 뒤에는 광화문 쪽에서 새 사람이 온다 --- */
  const TKX = X0 + 18.6, TKZ = Z0 + .9, line = [];
  for (let i = 0; i < 6; i++) { const n = visitor(crowd, TKX, TKZ + i * .95, PI, rnd() < .4 ? ['phone'] : []); if (n) { n.st = 'line'; line.push(n); } }
  let buyT = 4;
  const slot = i => [TKX - (i ? .05 : 0), TKZ + i * .95];
  function stepQueue(dt) {
    const q = line.filter(n => n.st === 'line');
    q.forEach((n, i) => { n.time += dt; const s = slot(i), face = i === 0 ? PI / 2 : PI; walkTo(n, s[0], s[1], .7, dt, face);
      n.reachR = 0; n.bow = 0; n.phoneUp = n.has.phone && i > 1 ? .55 : 0; n.look = n.has.phone && i > 1 ? .3 : 0; });
    const f = q[0];
    if (f && Math.hypot(f.x - slot(0)[0], f.z - slot(0)[1]) < .1) {
      buyT -= dt; const k = 1 - buyT / 4.5; f.reachR = Math.sin(clamp(k, 0, 1) * PI) * .9; f.bow = k > .85 ? .18 * Math.sin((k - .85) / .15 * PI) : 0;
      if (buyT <= 0) { buyT = 4.5 + rnd() * 2; f.st = 'go'; f.leg = 0; f.reachR = 0; f.bow = 0; }
    }
    line.forEach(n => {
      if (n.st === 'go') { n.time += dt; const W2 = [[X0 + 3.4, Z0 + 1.6], [X0 + 1.4, gateZ + 3.8], [X0 + .6, gateZ + .4]], w = W2[n.leg]; n.phoneUp = 0; n.look = 0;
        if (walkTo(n, w[0], w[1], .95, dt)) { n.leg++; if (n.leg >= W2.length) { n.st = 'hid'; n.vis = false; n.wait = 5 + rnd() * 6; } } }
      else if (n.st === 'hid') { n.wait -= dt; if (n.wait <= 0) { n.st = 'come'; n.vis = true; n.x = X0 + 1.2 + rnd() * 1.5; n.z = Z0 + 9.4; } }
      else if (n.st === 'come') { n.time += dt; const k = line.filter(m => m.st === 'line').length, s = slot(k); if (walkTo(n, s[0], s[1] + .6, 1.0, dt)) n.st = 'line'; }
    });
  }
  /* 흥례문 양옆에 늘 서 있는 문지기 둘 */
  const keepers = [-1, 1].map(s => { const n = crowd.add({ x: X0 + s * 2.4, z: gateZ + .5, h: 0, opts: ['skirt', 'belt', 'jeon', 'spear'], col: { top: RED, skirt: RED, pants: 0x2a2a3a, skin: SKIN[1], shoe: 0x1d1a18 } }); if (n) n.hold = true; return n; }).filter(Boolean);

  /* 교대식 설명(북을 누르면) */
  G.addThing({ id: 'pl:fcceremony', label: '수문장 교대식', aria: '수문장 교대식 재현 설명 보기', x: dx, z: dz, ringY: .04, ringR: .6, hitY: .8, hit: [1.4, 1.6, .8], labelY: 1.9, reach: 14, solid: true,
    ax: dx, az: dz + 1.6, ah: PI, enabled: () => true,
    act: () => { G.hint('수문장 교대식 · 조선 시대 궁궐 문을 지키던 수문장과 수문군이 근무를 바꾸던 의식을 재현한 행사예요. 실제로는 흥례문 앞마당에서 하루 두 번 열려요(시간 · 휴무는 경복궁 공식 안내 확인). 여기서는 게임 속 연출이에요', 7600); G.emit('realSite', 'gb-guard'); } });

  const inFC = () => P.z > Z0 - 14 && P.z < Z0 + 24 && Math.abs(P.x - X0) < 60;
  scenes.push({ name: 'fc', crowd, step(dt) {
    const on = !G.indoor() && inFC(); crowd.setVisible(on); if (!on) return;
    const day = !isNight();
    stepQueue(dt);
    if (!day) { TA.concat(TB, fans, selfies).forEach(n => { n.vis = false; }); wasNight = true; }   // 밤에는 교대식이 없다
    else {
      if (wasNight) { wasNight = false; resetCycle(); Rt().forEach(n => { n.x = n.px; n.z = n.pz; n.h = n.pface; n.vis = true; n.state = 'post'; }); }
      fans.concat(selfies).forEach(n => { n.vis = true; });
      stepTroupe(dt); stepFans(dt);
    }
    keepers.forEach(n => { n.time += dt; still(n, dt); });
    crowd.write();
  } });
  fcApi = { troupeA: TA, troupeB: TB, fans, line, t: () => tC, setT: v => { tC = v; }, exchange: () => ex.on };
})();

/* =====================================================================================
   2) 경복궁 안: 해설 투어, 단체 사진, 어깨동무 걷기, 투호 놀이
   ===================================================================================== */
const GB = (function gyeongbok() {
  const crowd = Crowd(64, 'pl-gb');
  const acts = [];
  /* 해설사 따라 듣는 무리: 몇 군데 멈춰 서서 설명(해설사가 가리킴), 다음 자리로 함께 이동 */
  function tour(stops, n0) {
    const guide = crowd.add({ x: stops[0][0], z: stops[0][1], h: stops[0][2], opts: ['gflag', 'cap'], col: { top: 0x526454, pants: 0x353a38, hat: 0xf4ecd8, flag: 0xdba85f, skin: SKIN[1] } });
    guide.hold = true;
    const fol = []; for (let i = 0; i < n0; i++) { const a = -1.1 + (i / (n0 - 1)) * 2.2, r = 2.0 + (i % 2) * .7; const n = visitor(crowd, 0, 0, 0, rnd() < .3 ? ['phone'] : (rnd() < .2 ? ['neckcam'] : [])); if (n) { n.a = a; n.r = r; fol.push(n); } }
    const T = { guide, fol, stop: 0, t: 0, mode: 'talk' };
    const place = (s) => { fol.forEach(n => { const h = s[2] + PI + n.a * .5; n.tx = s[0] + Math.sin(s[2] + n.a * .55) * n.r; n.tz = s[1] + Math.cos(s[2] + n.a * .55) * n.r; }); };
    place(stops[0]); fol.forEach(n => { n.x = n.tx; n.z = n.tz; n.h = Math.atan2(stops[0][0] - n.x, stops[0][1] - n.z); });
    acts.push(dt => {
      T.t += dt; const s = stops[T.stop];
      if (T.mode === 'talk') {
        guide.time += dt; still(guide, dt, s[2]); guide.point = Math.sin(guide.time * .5) > .2 ? lerp(guide.point || 0, 1, dt * 3) : lerp(guide.point || 0, 0, dt * 3);
        guide.headY = Math.sin(guide.time * .4) * .6;
        fol.forEach(n => { n.time += dt; walkTo(n, n.tx, n.tz, .8, dt, Math.atan2(s[0] + Math.sin(s[2]) * -1.5 - n.x, s[1] + Math.cos(s[2]) * -1.5 - n.z)); n.listen = 1; n.phoneUp = n.has.phone ? (Math.sin(n.time * .4 + n.i) > .5 ? 1 : 0) : 0; });
        if (T.t > 26) { T.mode = 'move'; T.t = 0; T.stop = (T.stop + 1) % stops.length; place(stops[T.stop]); guide.point = 0; }
      } else {
        const ns = stops[T.stop]; guide.time += dt; const g = walkTo(guide, ns[0], ns[1], .75, dt, ns[2]);
        let all = g; fol.forEach((n, i) => { n.time += dt; n.phoneUp = 0; n.listen = 0; const d = Math.hypot(n.x - guide.x, n.z - guide.z); if (!g && d < 1.2 + (i % 3) * .5) still(n, dt); else if (!walkTo(n, g ? n.tx : guide.x + Math.sin(i * 2.4) * 1.4, g ? n.tz : guide.z + Math.cos(i * 2.4) * 1.4, .8, dt)) all = false; });
        if (all || T.t > 40) { T.mode = 'talk'; T.t = 0; }
      }
    });
    return T;
  }
  /* 단체 사진: 친구들이 나란히 서서(V · 어깨동무 · 점프) 한 명이 찍는다. 몇 컷 찍고 자리를 바꾼다 */
  function photo(x, z, face, k) {
    const mem = []; for (let i = 0; i < k; i++) { const n = visitor(crowd, x + Math.cos(face) * (i - (k - 1) / 2) * .46, z - Math.sin(face) * (i - (k - 1) / 2) * .46, face); if (n) mem.push(n); }
    const cam = visitor(crowd, x + Math.sin(face) * 3.2, z + Math.cos(face) * 3.2, face + PI, ['cam']);
    let t = rnd() * 6, shot = 0;
    acts.push(dt => {
      t += dt; const ph = t % 7, st = Math.floor(t / 7) % 4;   // 0 V, 1 어깨동무, 2 점프, 3 쉬기(사진 확인)
      cam.time += dt; still(cam, dt, face + PI); cam.reachR = ph < 4.5 && st < 3 ? 1 : 0; cam.reachL = 0; cam.look = st === 3 ? .35 : 0; cam.phoneUp = 0; cam.vsign = 0; cam.bow = st === 3 ? .08 : 0;
      mem.forEach((n, i) => { n.time += dt; still(n, dt, face);
        const on = ph > .6 && ph < 4.5;
        n.vsign = lerp(n.vsign || 0, on && st === 0 && i % 2 === 0 ? 1 : (on && st === 0 && i === k - 1 ? 1 : 0), Math.min(1, dt * 5));
        n.hugL = lerp(n.hugL || 0, on && st === 1 && i < k - 1 ? 1 : 0, Math.min(1, dt * 5));
        n.hugR = 0; n.wave = on && st === 0 && i % 2 === 1 && i !== k - 1 ? Math.min(1, (n.wave || 0) + dt * 3) : 0;
        n.jump = on && st === 2 ? Math.max(0, Math.sin((ph - .6) * 4 + i * .4)) * .32 : 0;
        if (st === 3 && i === 0 && ph > 1 && ph < 5) { n.away = true; walkTo(n, cam.x - Math.sin(face) * .5 + Math.cos(face) * .45, cam.z - Math.cos(face) * .5 - Math.sin(face) * .45, .8, dt, face + PI); n.look = .3; n.vsign = 0; n.hugL = 0; }   // 찍은 사진 같이 보기
        else if (n.away) { n.look = 0; n.vsign = 0; n.hugL = 0; n.jump = 0; if (walkTo(n, n.ox, n.oz, .9, dt, face)) n.away = false; }
      });
    });
    mem.forEach(n => { n.ox = n.x; n.oz = n.z; });
    return { mem, cam };
  }
  /* 어깨동무하고 걷는 둘 · 셋: 두 점 사이를 오간다 */
  function buddies(a, b, k, v) {
    const mem = []; for (let i = 0; i < k; i++) { const n = visitor(crowd, a[0], a[1], 0); if (n) mem.push(n); }
    const L0 = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L0, uz = (b[1] - a[1]) / L0;
    let s = rnd() * L0, dir = 1, pause = 0, h = Math.atan2(ux, uz);
    acts.push(dt => {
      if (pause > 0) { pause -= dt; if (pause <= 0) dir = -dir; }
      else { s += dir * v * dt; if (s > L0 || s < 0) { s = clamp(s, 0, L0); pause = 3; } }
      const th = Math.atan2(ux * dir, uz * dir); h += clamp(G.angDiff(pause > 1.2 ? th : (pause > 0 ? th + PI : th), h), -dt * 2.5, dt * 2.5);
      const cx = a[0] + ux * s, cz = a[1] + uz * s, rx = Math.cos(h), rz = -Math.sin(h);
      mem.forEach((n, i) => { const off = (i - (k - 1) / 2) * .46; n.x = cx - rx * off; n.z = cz - rz * off; n.h = h; n.time += dt;
        n.speed += ((pause > 0 ? 0 : v) - n.speed) * Math.min(1, dt * 6); n.phase = (n.phase || 0) + n.speed * dt * 3.6 + (i ? 0 : 0);
        n.hugL = i < k - 1 ? 1 : 0; n.hugR = 0; n.headY = pause > 0 ? (i ? -.35 : .35) : Math.sin(n.time * .6 + i) * .2; n.vsign = pause > .6 && pause < 2.4 && i === k - 1 ? 1 : 0; });
    });
    return mem;
  }
  /* 둘이 번갈아 서로 찍어 주기(한 명은 V, 한 명은 카메라) */
  function pairShot(x, z, face) {
    const a = visitor(crowd, x, z, face), b = visitor(crowd, x + Math.sin(face) * 2.6, z + Math.cos(face) * 2.6, face + PI, ['phone']);
    let t = rnd() * 5;
    acts.push(dt => { t += dt; a.time += dt; b.time += dt; still(a, dt, face); still(b, dt, face + PI);
      const on = (t % 9) > 1 && (t % 9) < 6; a.vsign = lerp(a.vsign || 0, on && (t % 18) < 9 ? 1 : 0, Math.min(1, dt * 5)); a.hugL = 0; a.wave = on && (t % 18) >= 9 ? 1 : 0;
      b.phoneUp = lerp(b.phoneUp || 0, on ? 1 : 0, Math.min(1, dt * 5)); });
  }
  /* 투호 놀이: 항아리에 화살 던지기. 사람들은 번갈아 던지고, 들어가면 옆 사람이 박수 */
  const TH = { x: 7.4, z: -29, pots: [] };   // 금천 앞마당 동쪽(근정문 안내판과 떨어지게)
  const zs = 'pl-gb';
  const potAt = [[TH.x + 2.6, TH.z - 1.2], [TH.x + 2.6, TH.z + 1.2]];
  potAt.forEach(p => { W.cyl(zs, p[0], 0, p[1], .2, .14, 0x6b5a3a, 10); W.cyl(zs, p[0], .14, p[1], .26, .42, 0x8a6a3a, 12, .7); W.cyl(zs, p[0], .56, p[1], .1, .22, 0x8a6a3a, 10); W.cyl(zs, p[0], .76, p[1], .13, .05, 0x5a4a2a, 10); });
  W.box(zs, TH.x - .6, 0, TH.z + 2.4, .08, .9, .08, 0x6b4d36); W.box(zs, TH.x - .6, .9, TH.z + 2.4, .08, .08, .08, 0x6b4d36);
  W.sign(OUT, '투호 놀이 체험', TH.x - .6, 1.2, TH.z + 2.44, 'W', { w: 1.5, h: .3, bg: 0xf4ecd8, fg: 0x3b2a20, border: true });
  const mm = W.flushZone(zs); if (mm) OUT.add(mm);
  /* 꽂힌 화살과 날아가는 화살(인스턴스) */
  const AR = 14, arrows = new THREE.InstancedMesh(new THREE.CylinderGeometry(.012, .012, .62, 5), new THREE.MeshLambertMaterial({ color: 0x9a6b3a }), AR);
  arrows.frustumCulled = false; OUT.add(arrows);
  const fly = [], stuck = [];
  const tossers = [];
  for (let i = 0; i < 2; i++) { const n = visitor(crowd, TH.x - .2, TH.z - 1.4 + i * 2.8, PI / 2, ['arrow']); if (n) { n.turn = 1 + i * 2.6; tossers.push(n); } }   // 가운데(TH.z)는 내가 서서 던지는 자리
  const watch = visitor(crowd, TH.x - 1.4, TH.z + 1.6, PI / 2 - .4, ['phone']);
  let me = null;   // 내가 던지는 중
  function toss(from, to, hit) { fly.push({ x0: from[0], y0: from[1], z0: from[2], x1: to[0] + (hit ? 0 : (rnd() - .5) * .9), z1: to[1] + (hit ? 0 : (rnd() < .5 ? -1 : 1) * (.35 + rnd() * .3)), t: 0, d: .75, hit, pot: to }); }
  acts.push(dt => {
    tossers.forEach((n, i) => { n.time += dt; still(n, dt, PI / 2); n.turn -= dt;
      if (n.turn < 0 && n.throwK == null) { n.throwK = 0; }
      if (n.throwK != null) { n.throwK += dt / 1.6; if (n.throwK > .72 && !n.thrown) { n.thrown = true; const pt = potAt[i % 2]; toss([n.x + .3, 1.0, n.z], pt, rnd() < .45); }
        if (n.throwK >= 1) { n.throwK = null; n.thrown = false; n.turn = 4 + rnd() * 4; } }
      n.has.arrow = n.throwK != null && n.throwK < .72;
      n.clap = lerp(n.clap || 0, n.cheer > 0 ? 1 : 0, Math.min(1, dt * 5)); if (n.cheer > 0) n.cheer -= dt; });
    watch.time += dt; still(watch, dt); watch.phoneUp = lerp(watch.phoneUp || 0, 1, dt);
  });
  function stepArrows(dt) {
    for (let i = fly.length - 1; i >= 0; i--) { const f = fly[i]; f.t += dt / f.d; if (f.t >= 1) { fly.splice(i, 1);
        if (f.hit) { stuck.push({ x: f.pot[0] + (rnd() - .5) * .05, z: f.pot[1] + (rnd() - .5) * .05, y: .9, a: (rnd() - .5) * .3, b: (rnd() - .5) * .3, life: 30 }); tossers.forEach(n => { n.cheer = 1.6; }); if (f.me) G.hint('쏙! 항아리에 들어갔어요 · 투호는 조선 시대 궁궐과 양반가에서 즐기던 놀이예요', 3600); }
        else { stuck.push({ x: f.x1, z: f.z1, y: .03, a: PI / 2, b: rnd() * 6, life: 6, flat: true }); if (f.me) G.hint('아깝다, 빗나갔어요 · 한 번 더 눌러 던져 봐요', 2600); } } }
    while (stuck.length > AR - 4) stuck.shift();
    let k = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    fly.forEach(f => { const t = f.t, x = lerp(f.x0, f.x1, t), z = lerp(f.z0, f.z1, t), y = lerp(f.y0, f.hit ? .95 : .05, t) + 1.4 * t * (1 - t);
      const yaw = Math.atan2(f.x1 - f.x0, f.z1 - f.z0); e.set(PI / 2 - .9 + t * 1.6, yaw, 0, 'YXZ'); m4.compose(v.set(x, y, z), q.setFromEuler(e), sc); arrows.setMatrixAt(k++, m4); });
    for (let i = stuck.length - 1; i >= 0; i--) { const s = stuck[i]; s.life -= dt; if (s.life < 0) { stuck.splice(i, 1); continue; }
      e.set(s.flat ? s.a : s.a, s.flat ? s.b : 0, s.flat ? 0 : s.b, 'YXZ'); m4.compose(v.set(s.x, s.y, s.z), q.setFromEuler(e), sc); arrows.setMatrixAt(k++, m4); }
    arrows.count = k; arrows.instanceMatrix.needsUpdate = true;
  }
  G.addThing({ id: 'pl:tuho', label: '투호 던지기', aria: '투호 항아리에 화살 던져 보기', x: potAt[0][0], z: TH.z, ringY: .04, ringR: .7, hitY: .5, hit: [.8, 1.0, 3.2], labelY: 1.5, reach: 12, solid: true,
    ax: TH.x - .9, az: TH.z, ah: PI / 2, enabled: () => true,
    act: () => { const pt = potAt[(Math.random() * 2) | 0], hit = Math.random() < .5; toss([P.x + .3, 1.0, P.z], pt, hit); fly[fly.length - 1].me = true; if (G.sfx && G.sfx.tap) G.sfx.tap(); G.emit('tuho', hit); } });

  /* 배치(경복궁 안 걷는 칸 안): 금천 앞마당 · 근정문 앞 · 근정전 마당 · 서쪽 행각 · 경회루 연못가 · 물가길 · 향원정 */
  tour([[-6.5, -29.5, 0], [-6, -41.5, 0], [-9.5, -61, PI / 2]], 7);
  tour([[8.5, -66, -PI / 2], [-40.5, -66.5, 0]], 6);
  photo(-10.5, -56.2, 0, 4); photo(10.2, -57.0, 0, 3); photo(-40.5, -64.2, 0, 3); photo(-4, -159.6, 0, 3);
  buddies([12.5, -55], [12.5, -71.5], 2, .7); buddies([-21.2, -72], [-21.2, -150], 3, .65); buddies([-9, -25], [3.5, -25], 2, .6);
  pairShot(-14, -66, 0); pairShot(-45, -61.6, PI); pairShot(12.6, -178, PI); pairShot(-21.3, -128, PI);
  return { crowd, acts, stepArrows, tuho: TH };
})();
scenes.push({ name: 'gb', crowd: GB.crowd, step(dt) {
  const on = !G.indoor() && G.inPalace(P.x, P.z); GB.crowd.setVisible(on); if (!on) return;
  GB.acts.forEach(f => f(dt)); GB.stepArrows(dt);
  GB.crowd.people.forEach(n => { n.gy = 0; }); GB.crowd.write();
} });

/* =====================================================================================
   3) 덕수궁: 대한문 앞 교대식 재현 · 매표소 줄 · 궁 안 단체 사진과 해설
   ===================================================================================== */
const DS = R.links.deoksu;
let dsApi = null;
if (DS) (function deoksu() {
  const PM = HG.plazaMap, GT = DS.gate, crowd = Crowd(72, 'pl-ds');
  const at = (x, z) => { if (!PM) return [x, z]; z = PM.mapZE(z); if (PM.inDS && PM.inDS(x, z)) { x = PM.dsx(x); z = PM.dsz(z); } return [x, z]; };   // town29 숫자 자리 → 실제 축척
  const RED = 0xb3322a, YEL = 0xd9a93a, FLAGS = [0x2f5d9a, 0xc8452b, 0xf0c63a, 0xf4f1e8];
  /* 대한문 앞(세종대로 보도): 부대 둘이 대한문 양옆(남 · 북)에 한 줄로, 가운데(문 앞 길)는 비운다 */
  const LX = GT.x + 5.6;   // 보도 가운데쯤(x -11.4)
  const mem = [];
  const mk = (role, o, col) => { const n = crowd.add({ x: LX, z: GT.z, h: PI / 2, opts: ['skirt', 'belt', 'jeon'].concat(o), col: Object.assign({ top: RED, skirt: RED, pants: 0x2a2a3a, skin: pick(SKIN.slice(0, 4)), shoe: 0x1d1a18 }, col) }); n.role = role; mem.push(n); return n; };
  mk('chief', [], { top: 0x2f4b7c, skirt: 0x2f4b7c, belt: 0xd9a63a, plume: 0xd9a63a }); mk('chief', [], { top: 0x2f4b7c, skirt: 0x2f4b7c, belt: 0xd9a63a, plume: 0xd9a63a });
  for (let i = 0; i < 4; i++) mk('band', [i < 2 ? 'drum' : 'horn', i < 2 ? 'sticks' : '_'], { top: YEL, skirt: YEL });
  for (let i = 0; i < 4; i++) mk('flag', ['flag'], { flag: FLAGS[i], flag2: FLAGS[(i + 1) % 4] });
  for (let i = 0; i < 8; i++) mk('spear', ['spear']);
  /* 서는 자리: 북쪽 줄(z > 문)과 남쪽 줄. 수문장 둘은 문 앞 길 양쪽 끝 */
  let kn = 0, ks = 0;
  mem.forEach((n, i) => { if (n.role === 'chief') { const s = i ? 1 : -1; n.px = LX + .3; n.pz = GT.z + s * 2.6; }
    else { const north = (kn + ks) % 2 === 0, k = north ? kn++ : ks++; n.px = LX + (n.role === 'band' ? 1.15 : 0); n.pz = GT.z + (north ? 1 : -1) * (3.8 + k * .95); }
    n.pface = PI / 2; n.x = n.px; n.z = n.pz; n.h = n.pface; n.state = 'post'; });
  /* 순서(160초): 0~40 서 있기(연주) → 40~70 두 수문장 가운데서 인사 · 신표 → 70~100 남쪽으로 행진해 돌아 나갔다가 → 100~130 다시 북쪽에서 들어와 서기 */
  const CYC = 160; let tC = 12; const ex = { on: false };
  const route = n => [[LX + 3.0, n.pz], [LX + 3.0, GT.z - 26], [LX + 3.0, GT.z + 26]];
  function stepGuard(dt) {
    tC = (tC + dt) % CYC;
    ex.on = tC > 40 && tC < 70;
    mem.forEach((n, i) => { n.time += dt;
      if (n.role === 'chief') {
        if (ex.on) { const s = i ? 1 : -1, a = walkTo(n, LX + 1.6, GT.z + s * .75, .6, dt, s > 0 ? PI : 0), k = tC - 40;
          n.bow = a ? .28 * Math.max(0, Math.sin(clamp((k - 6) / 3, 0, 1) * PI)) + .28 * Math.max(0, Math.sin(clamp((k - 20) / 3, 0, 1) * PI)) : 0;
          n.point = a && k > 11 && k < 17 ? 1 : 0; }
        else { n.bow = 0; n.point = 0; walkTo(n, n.px, n.pz, .6, dt, n.pface); }
        return; }
      n.hold = n.has.spear || n.has.flag;
      if (tC > 74 + (n.pz > GT.z ? 0 : 1.2) && tC < 128) {   // 행진: 차도 쪽으로 한 걸음 나와 남쪽으로 → 사라졌다가 북쪽에서 들어와 제자리
        const r = route(n); n.march = true;
        if (n.leg == null) n.leg = 0;
        if (n.leg === 0 && walkTo(n, r[0][0], r[0][1], .9, dt)) n.leg = 1;
        else if (n.leg === 1 && walkTo(n, r[1][0], r[1][1], .9, dt)) { n.leg = 2; n.x = r[2][0]; n.z = r[2][1] + (n.pz - GT.z) * .6; n.vis = false; n.back = 100 + Math.abs(n.pz - GT.z) * .45; }
        else if (n.leg === 2) { if (tC > n.back) { n.vis = true; n.leg = 3; } }
        else if (n.leg === 3 && walkTo(n, LX + 3.0, n.pz, .9, dt)) n.leg = 4;
        else if (n.leg === 4 && walkTo(n, n.px, n.pz, .9, dt, n.pface)) n.leg = 5;
        else if (n.leg === 5) { n.march = false; still(n, dt, n.pface); }
      } else { n.leg = null; n.vis = true; n.march = false; walkTo(n, n.px, n.pz, .9, dt, n.pface); }
      if (n.role === 'band') { const k = tC < 40 || (tC > 70 && tC < 130) ? 1 : 0; n.drum = n.has.drum ? lerp(n.drum || 0, k, Math.min(1, dt * 4)) : 0; n.horn = n.has.horn ? lerp(n.horn || 0, k, Math.min(1, dt * 4)) : 0; }
    });
  }
  /* 구경꾼: 담 쪽(서쪽)과 차도 쪽 보도 끝(동쪽)에 서서 찍기 · 박수 */
  const fans = [];
  [[GT.x + 2.4, 1], [GT.x + 9.6, -1]].forEach(c => { for (let z = GT.z - 13.5; z <= GT.z + 13.5; z += .9 + rnd() * .5) {
    if (Math.abs(z - GT.z) < 4.4 || rnd() < .25) continue; if (c[1] > 0 && z < GT.z + 8.2) continue;   // 문 둘레와 매표소 자리는 비운다
    const n = visitor(crowd, c[0] + (rnd() - .5) * .4, z, c[1] > 0 ? PI / 2 : -PI / 2, rnd() < .55 ? ['phone'] : []); if (!n) continue;
    if (rnd() < .1) n.s = .72; n.kind = n.has.phone ? 'phone' : 'clap'; fans.push(n); } });
  function stepFans(dt) { fans.forEach(n => { n.time += dt; still(n, dt);
    if (n.kind === 'phone') n.phoneUp = lerp(n.phoneUp || 0, ex.on || Math.sin(n.time * .3 + n.i) > -.1 ? 1 : 0, Math.min(1, dt * 3));
    else n.clap = lerp(n.clap || 0, ex.on && Math.sin(n.time * .7 + n.i) > .5 ? 1 : 0, Math.min(1, dt * 4));
    n.headY = Math.sin(n.time * .25 + n.i) * .4; }); }
  /* 매표소(대한문 남쪽, 담에 붙은 작은 집)와 줄 */
  const zs = 'pl-ds', bx = GT.x + .9, bz = GT.z - 9.6;
  W.box(zs, bx, 0, bz, 1.8, 2.3, 2.6, 0xe9dcc0); W.box(zs, bx, 2.3, bz, 2.2, .14, 3.0, 0x3a3f47); W.box(zs, bx + .91, .95, bz, .02, .7, 1.4, 0x5d6a6e); W.box(zs, bx + .91, .86, bz, .2, .05, 1.5, 0x8a6a4a);
  const mm = W.flushZone(zs); if (mm) OUT.add(mm);
  W.sign(OUT, '매표소', bx + .92, 1.9, bz, 'E', { w: 1.3, h: .38, bg: 0x2f4b6e, fg: 0xfff3d6, border: true });
  const line = []; for (let i = 0; i < 5; i++) { const n = visitor(crowd, bx + 1.9, bz - i * .95, i ? PI : -PI / 2, rnd() < .4 ? ['phone'] : []); if (n) line.push(n); }
  let buyT = 5;
  function stepLine(dt) {
    line.forEach((n, i) => { n.time += dt;
      if (n.st === 'go') { const w = [[GT.x + 4.5, bz + 1.4], [GT.x + 4.5, GT.z - 1.2], [GT.x - 2, GT.z]][n.leg]; if (walkTo(n, w[0], w[1], .9, dt)) { n.leg++; if (n.leg > 2) { n.st = 'hid'; n.vis = false; n.wait = 6 + rnd() * 6; } } return; }
      if (n.st === 'hid') { n.wait -= dt; if (n.wait <= 0) { n.st = 'come'; n.vis = true; n.x = bx + 3.4; n.z = bz - 16; } return; }
      const q = line.filter(m => !m.st || m.st === 'come'), k = q.indexOf(n), tx = bx + 1.9, tz = bz - k * .95;
      if (walkTo(n, tx, tz, .8, dt, k === 0 ? -PI / 2 : PI)) n.st = null;
      n.reachR = 0; n.bow = 0;
      if (k === 0 && !n.st && Math.hypot(n.x - tx, n.z - tz) < .1) { buyT -= dt; const kk = 1 - buyT / 5; n.reachR = Math.sin(clamp(kk, 0, 1) * PI) * .9; if (buyT <= 0) { buyT = 5 + rnd() * 2; n.st = 'go'; n.leg = 0; n.reachR = 0; } }
      else n.phoneUp = n.has.phone ? .6 : 0;
    });
  }
  G.addThing({ id: 'pl:dsceremony', label: '왕궁수문장 교대의식', aria: '덕수궁 대한문 앞 수문장 교대의식 재현 설명 보기', x: LX + 1.6, z: GT.z, ringY: .04, ringR: .001, hitY: 1.2, hit: [1.2, 2.4, 1.2], labelY: 2.6, reach: 14, solid: false,
    ax: LX + 3.4, az: GT.z, ah: -PI / 2, enabled: () => !isNight(),
    act: () => { G.hint('왕궁수문장 교대의식 · 대한제국 이전 조선 왕궁의 문을 지키던 수문장 교대를 재현한 행사예요. 실제로는 대한문 앞에서 열려요(시간 · 휴무는 공식 안내 확인). 여기서는 게임 속 연출이에요', 7600); G.emit('realSite', 'ds-guard'); } });

  /* 궁 안: 중화전 앞 단체 사진, 석조전 분수 앞 셀카, 함녕전 앞 해설 무리, 어깨동무 둘 */
  const acts = [];
  const groupShot = (x, z, face, k) => { const ms = []; for (let i = 0; i < k; i++) { const n = visitor(crowd, x + Math.cos(face) * (i - (k - 1) / 2) * .46, z - Math.sin(face) * (i - (k - 1) / 2) * .46, face); if (n) ms.push(n); }
    const cam = visitor(crowd, x + Math.sin(face) * 3, z + Math.cos(face) * 3, face + PI, ['cam']); let t = rnd() * 5;
    acts.push(dt => { t += dt; const ph = t % 7, st = Math.floor(t / 7) % 3, on = ph > .6 && ph < 4.5; cam.time += dt; still(cam, dt, face + PI); cam.reachR = on ? 1 : 0;
      ms.forEach((n, i) => { n.time += dt; still(n, dt, face); n.vsign = lerp(n.vsign || 0, on && st !== 1 && i % 2 === 0 ? 1 : 0, Math.min(1, dt * 5)); n.hugL = lerp(n.hugL || 0, on && st === 1 && i < k - 1 ? 1 : 0, Math.min(1, dt * 5)); n.jump = on && st === 2 && i % 2 ? Math.max(0, Math.sin((ph - .6) * 4 + i)) * .28 : 0; }); }); };
  const listen = (x, z, face, k) => { const g = crowd.add({ x, z, h: face, opts: ['gflag', 'cap'], col: { top: 0x526454, pants: 0x353a38, hat: 0xf4ecd8, flag: 0xdba85f, skin: SKIN[1] } }); g.hold = true;
    const fs = []; for (let i = 0; i < k; i++) { const a = face + (i / (k - 1) - .5) * 1.4, r = 2 + (i % 2) * .6; const n = visitor(crowd, x + Math.sin(a) * r, z + Math.cos(a) * r, a + PI, rnd() < .3 ? ['phone'] : []); if (n) fs.push(n); }
    acts.push(dt => { g.time += dt; still(g, dt, face); g.point = Math.sin(g.time * .5) > .1 ? 1 : 0; g.headY = Math.sin(g.time * .4) * .6;
      fs.forEach(n => { n.time += dt; still(n, dt); n.listen = 1; n.phoneUp = n.has.phone && Math.sin(n.time * .4 + n.i) > .5 ? 1 : 0; }); }); };
  const fz = at(-88, 230);   // 석조전 분수(남쪽에 서서 분수와 석조전을 뒤로 두고 찍는다)
  groupShot(-44, 240.5, 0, 4); groupShot(fz[0], fz[1] + 3.6, 0, 3);
  listen(-23.8, 248.5, -PI / 2, 6);
  const pr = [visitor(crowd, -48, 248), visitor(crowd, -48, 248)]; let ps = 0, pd = 1, pp = 0;
  acts.push(dt => { if (pp > 0) { pp -= dt; if (pp <= 0) pd = -pd; } else { ps += pd * .6 * dt; if (ps > 9 || ps < 0) { ps = clamp(ps, 0, 9); pp = 3; } }
    const h = pp > 1.5 ? (pd > 0 ? -PI / 2 : PI / 2) : (pd > 0 ? -PI / 2 : PI / 2);
    pr.forEach((n, i) => { n.time += dt; n.x = -38.5 - ps; n.z = 249.5 + (i ? .46 : 0) * (pd > 0 ? -1 : 1); n.h += clamp(G.angDiff(h, n.h), -dt * 3, dt * 3); n.speed += ((pp > 0 ? 0 : .6) - n.speed) * Math.min(1, dt * 6); n.phase += n.speed * dt * 3.6; n.hugL = i === 0 ? 1 : 0; }); });

  const nearDS = () => P.z > 200 && P.z < 300 && P.x > -110 && P.x < 20;
  scenes.push({ name: 'ds', crowd, step(dt) {
    const on = !G.indoor() && nearDS(); crowd.setVisible(on); if (!on) return;
    const day = !isNight();
    mem.concat(fans).forEach(n => { if (!day) n.vis = false; else if (n.leg !== 2) n.vis = true; });
    if (day) { stepGuard(dt); stepFans(dt); }
    stepLine(dt); acts.forEach(f => f(dt));
    crowd.people.forEach(n => { n.gy = G.groundY(n.x, n.z); }); crowd.write();
  } });
  dsApi = { troupe: mem, fans, line, t: () => tC, setT: v => { tC = v; }, exchange: () => ex.on };
})();

/* =====================================================================================
   4) 연못: 잉어 떼, 여러 군데서 튀어 오르는 잉어, 청둥오리 떼, 엄마 오리 + 아기 오리 줄
   ===================================================================================== */
const PF = api.palaceFun || {};
const GH = { x1: (R.links ? -58.4 : -72), x2: -23, z1: -120, z2: -72 }, GHI = { x1: -52, x2: -29, z1: -99.5, z2: -84.5 }, HY = { x: -2, z: -172, r: 11, isl: 4.4 };
const inWater = PF.inWater || ((x, z) => (x > GH.x1 + .8 && x < GH.x2 - .8 && z > GH.z1 + .8 && z < GH.z2 - .8 && !(x > GHI.x1 && x < GHI.x2 && z > GHI.z1 && z < GHI.z2)) || (Math.hypot(x - HY.x, z - HY.z) > HY.isl + .6 && Math.hypot(x - HY.x, z - HY.z) < HY.r - .8));
const waterY = (x, z) => Math.hypot(x - HY.x, z - HY.z) < HY.r + 1 ? .014 : -.02;
const pondG = new THREE.Group(); OUT.add(pondG);
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();
const lamb = () => new THREE.MeshLambertMaterial({ color: 0xffffff });

/* --- 잉어 떼: 무리마다 대장이 물 안을 천천히 돌고, 나머지는 대장 뒤를 조금씩 흩어져 따른다 --- */
const KOI = [0xe2772f, 0xf4ecd8, 0xd9a93a, 0xc8452b, 0xf4ecd8, 0xe2772f, 0x2b2a28, 0xeeb04a];
const schools = [];
function school(cx, cz, rx, rz, n, w) { const s = { cx, cz, rx, rz, a: rnd() * 6.28, w, fish: [] }; for (let i = 0; i < n; i++) s.fish.push({ lag: .12 + i * .1 + rnd() * .1, off: (rnd() - .5) * 1.4, offz: (rnd() - .5) * 1.0, c: pick(KOI), s: .75 + rnd() * .45, ph: rnd() * 6 }); schools.push(s); return s; }
/* 경회루 연못: 물가길(동쪽) · 남쪽 연못가에서 잘 보이게 동쪽 · 남쪽 물에 무리를 더 둔다 */
school(-26, -96, 1.8, 13, 7, .09); school(-30, -78.5, 5, 3, 6, -.12); school(-40, -110, 9, 6, 6, .07); school(-26.6, -92, 2.2, 5, 5, -.15); school(-45, -76.5, 8, 2.6, 6, .1);
/* 향원정: 섬 둘레를 돈다 */
school(HY.x, HY.z, 7.6, 7.6, 7, .12); school(HY.x, HY.z, 9.2, 9.2, 6, -.09);
const KN = schools.reduce((a, s) => a + s.fish.length, 0);
const kBodyGeo = new THREE.SphereGeometry(.5, 8, 5); kBodyGeo.scale(.32, .12, 1);
const kTailGeo = new THREE.ConeGeometry(.17, .34, 4); kTailGeo.rotateX(PI / 2); kTailGeo.translate(0, 0, -.6); kTailGeo.scale(1, .3, 1);
const kBody = new THREE.InstancedMesh(kBodyGeo, lamb(), KN), kTail = new THREE.InstancedMesh(kTailGeo, lamb(), KN);
let ki = 0; schools.forEach(s => s.fish.forEach(f => { f.i = ki; kBody.setColorAt(ki, tint(f.c)); kTail.setColorAt(ki, tint(f.c)); ki++; }));
[kBody, kTail].forEach(m => { m.frustumCulled = false; pondG.add(m); });
function stepKoi(dt, tt) {
  schools.forEach(s => { s.a += s.w * dt;
    s.fish.forEach(f => { const a = s.a - f.lag * Math.sign(s.w), x0 = s.cx + Math.cos(a) * (s.rx + f.off * .6), z0 = s.cz + Math.sin(a) * (s.rz + f.offz * .6);
      let x = x0 + Math.sin(tt * .3 + f.ph) * .35, z = z0 + Math.cos(tt * .27 + f.ph) * .35;
      if (!inWater(x, z)) { x = s.cx + Math.cos(a) * s.rx; z = s.cz + Math.sin(a) * s.rz; }
      const vx = -Math.sin(a) * s.rx * s.w, vz = Math.cos(a) * s.rz * s.w, yaw = Math.atan2(vx, vz), wig = Math.sin(tt * 6 + f.ph) * .18;
      m4.compose(v4.set(x, waterY(x, z) - .05, z), q4.setFromEuler(e4.set(0, yaw + wig * .3, 0)), s4.setScalar(f.s)); kBody.setMatrixAt(f.i, m4);
      m4.compose(v4, q4.setFromEuler(e4.set(0, yaw - wig, 0)), s4); kTail.setMatrixAt(f.i, m4); }); });
  kBody.instanceMatrix.needsUpdate = kTail.instanceMatrix.needsUpdate = true;
}
/* --- 튀어 오르는 잉어: 동시에 여럿, 내가 있는 쪽 물에서 2~4초마다. 들어갈 때 물방울과 물결 --- */
const JN = 4, jumps = [];
const jBody = new THREE.InstancedMesh(kBodyGeo, lamb(), JN), jTail = new THREE.InstancedMesh(kTailGeo, lamb(), JN);
[jBody, jTail].forEach(m => { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(JN * 3), 3); m.frustumCulled = false; m.count = 0; pondG.add(m); });
const RN = 10, ripples = [], ripMesh = new THREE.InstancedMesh(new THREE.RingGeometry(.86, 1, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2f8f8, transparent: true, opacity: .45, depthWrite: false }), RN);
ripMesh.frustumCulled = false; ripMesh.renderOrder = 3; ripMesh.count = 0; pondG.add(ripMesh);
const DN = 36, drops = [], dropMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.04, 5, 4), new THREE.MeshBasicMaterial({ color: 0xeaf4f6 }), DN);
dropMesh.frustumCulled = false; dropMesh.count = 0; pondG.add(dropMesh);
function ripple(x, z, big) { if (ripples.length >= RN) ripples.shift(); ripples.push({ x, z, y: waterY(x, z) + .02, t: 0, big: big ? 1.3 : .55 }); }
function splash(x, z) { ripple(x, z, true); for (let i = 0; i < 8; i++) { if (drops.length >= DN) drops.shift(); const a = rnd() * 6.28, s = .5 + rnd() * .8; drops.push({ x, y: waterY(x, z) + .05, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 1.4 + rnd() * 1.4 }); } }
let nextJ = 1.5;
function nearWater() {
  for (let k = 0; k < 24; k++) {
    const r = 3 + rnd() * 15, a = rnd() * 6.28, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r;
    if (inWater(x, z)) return [x, z];
  }
  return null;
}
function stepJumps(dt) {
  nextJ -= dt;
  if (nextJ < 0 && jumps.length < JN) { nextJ = 1.6 + rnd() * 2.6; const p = nearWater(); if (p) { const a = rnd() * 6.28, L = 1.2 + rnd() * .6; let ex = p[0] + Math.sin(a) * L, ez = p[1] + Math.cos(a) * L; if (!inWater(ex, ez)) { ex = p[0]; ez = p[1]; }
      jumps.push({ x0: p[0], z0: p[1], x1: ex, z1: ez, t: 0, d: .85 + rnd() * .3, h: .6 + rnd() * .5, c: pick(KOI) }); splash(p[0], p[1]); if (rnd() < .35 && jumps.length < JN) { nextJ = .35; } } }
  jBody.count = jTail.count = jumps.length;
  for (let i = jumps.length - 1; i >= 0; i--) { const j = jumps[i]; j.t += dt / j.d; if (j.t >= 1) { splash(j.x1, j.z1); jumps.splice(i, 1); } }
  jumps.forEach((j, i) => { const k = j.t, x = lerp(j.x0, j.x1, k), z = lerp(j.z0, j.z1, k), y = waterY(x, z) - .05 + 4 * j.h * k * (1 - k);
    const yaw = Math.atan2(j.x1 - j.x0, j.z1 - j.z0), pitch = -Math.atan2(4 * j.h * (1 - 2 * k), 1.3) * .9;
    m4.compose(v4.set(x, y, z), q4.setFromEuler(e4.set(pitch, yaw, Math.sin(k * 30) * .15, 'YXZ')), s4.setScalar(1.1)); jBody.setMatrixAt(i, m4);
    m4.compose(v4, q4.setFromEuler(e4.set(pitch, yaw + Math.sin(k * 40) * .5, 0, 'YXZ')), s4); jTail.setMatrixAt(i, m4);
    jBody.setColorAt(i, tint(j.c)); jTail.setColorAt(i, tint(j.c)); });
  jBody.instanceMatrix.needsUpdate = jTail.instanceMatrix.needsUpdate = true; if (jBody.instanceColor) jBody.instanceColor.needsUpdate = jTail.instanceColor.needsUpdate = true;
  for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].t += dt / 1.3; if (ripples[i].t >= 1) ripples.splice(i, 1); }
  ripMesh.count = ripples.length;
  ripples.forEach((r, i) => { m4.compose(v4.set(r.x, r.y, r.z), q4.identity(), s4.set(.15 + r.t * r.big, 1, .15 + r.t * r.big)); ripMesh.setMatrixAt(i, m4); });
  ripMesh.material.opacity = .5; ripMesh.instanceMatrix.needsUpdate = true;
  for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.vy -= 9 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y < -.05) drops.splice(i, 1); }
  dropMesh.count = drops.length; drops.forEach((d, i) => { m4.compose(v4.set(d.x, d.y, d.z), q4.identity(), s4.setScalar(1)); dropMesh.setMatrixAt(i, m4); }); dropMesh.instanceMatrix.needsUpdate = true;
}

/* --- 오리: 몸 · 머리 · 부리 · 꼬리 · 흰 목테(수컷). 청둥오리 떼는 느슨하게 함께 떠다니고, 가끔 물속에 머리를 넣는다(꼬리가 위로) --- */
const ducks = [];
const DUCK = { m: { body: 0x9a9590, head: 0x2f6b4a, chest: 0x6b3f2a, tail: 0x2a2a2e, ring: 0xf4f1e8, bill: 0xd9c24a },
  f: { body: 0x8a6a48, head: 0x7a5a3a, chest: 0x8a6a48, tail: 0x6b5038, ring: 0x8a6a48, bill: 0xd98a3a },
  baby: { body: 0xd9b45a, head: 0xe0c060, chest: 0xd9b45a, tail: 0xb08a3a, ring: 0xd9b45a, bill: 0x8a6a3a } };
function flock(cx, cz, rx, rz, w, n) { const f = { cx, cz, rx, rz, a: rnd() * 6.28, w, mem: [] };
  for (let i = 0; i < n; i++) { const d = { kind: i % 3 === 2 ? 'f' : 'm', f, lag: i * .09 + rnd() * .05, off: (rnd() - .5) * 1.6, offz: (rnd() - .5) * 1.4, s: 1, dip: 0, dipT: 3 + rnd() * 8, ph: rnd() * 6, x: cx, z: cz, h: 0 }; f.mem.push(d); ducks.push(d); }
  return f; }
const flocks = [flock(-40, -110, 10, 4.5, .045, 7), flock(-42, -78, 9, 3, -.05, 5), flock(HY.x, HY.z, 8.4, 8.4, -.06, 5)];
/* 엄마 오리와 아기 오리: 엄마가 지나간 자리를 아기들이 한 줄로 따른다(지나온 길 기록) */
const broods = [];
function brood(cx, cz, rx, rz, w, n) { const b = { cx, cz, rx, rz, a: rnd() * 6.28, w, trail: [], kids: [] };
  b.mom = { kind: 'f', s: 1.05, dip: 0, dipT: 99, ph: 0, x: cx + rx, z: cz, h: 0 }; ducks.push(b.mom);
  for (let i = 0; i < n; i++) { const k = { kind: 'baby', s: .5, dip: 0, dipT: 99, ph: rnd() * 6, x: cx + rx, z: cz, h: 0, gap: (i + 1) * .5 }; b.kids.push(k); ducks.push(k); }
  broods.push(b); return b; }
brood(-26, -96, 1.6, 14, .03, 6); brood(HY.x, HY.z, 6.4, 6.4, .05, 5); brood(-40, -77.4, 10, 1.8, -.035, 4);
const DNUM = ducks.length;
const dGeo = { body: new THREE.SphereGeometry(.5, 9, 6), head: new THREE.SphereGeometry(.5, 8, 6), bill: new THREE.BoxGeometry(1, 1, 1), tail: new THREE.ConeGeometry(.5, 1, 5) };
dGeo.body.scale(.34, .22, .52); dGeo.tail.rotateX(-PI / 2 + .5);
const dM = {}; ['body', 'chest', 'head', 'ring', 'bill', 'tail'].forEach(k => { dM[k] = new THREE.InstancedMesh(k === 'ring' || k === 'chest' ? dGeo.head : dGeo[k], lamb(), DNUM); dM[k].frustumCulled = false; pondG.add(dM[k]); });
ducks.forEach((d, i) => { const c = DUCK[d.kind]; ['body', 'chest', 'head', 'ring', 'bill', 'tail'].forEach(k => dM[k].setColorAt(i, tint(c[k]))); });
const duckRig = new THREE.Object3D(), dParts = {};
(() => { const add = (k, x, y, z, sx, sy, sz) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.scale.set(sx, sy, sz); duckRig.add(o); dParts[k] = o; return o; };
  dParts.root = duckRig;
  add('body', 0, .03, 0, 1, 1, 1); add('chest', 0, .06, .17, .3, .22, .22); add('tail', 0, .1, -.27, .14, .14, .2);
  const neck = new THREE.Object3D(); neck.position.set(0, .1, .16); duckRig.add(neck); dParts.neck = neck;
  const hd = (k, x, y, z, sx, sy, sz) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.scale.set(sx, sy, sz); neck.add(o); dParts[k] = o; };
  hd('ring', 0, .06, .02, .17, .06, .17); hd('head', 0, .16, .04, .2, .19, .21); hd('bill', 0, .14, .17, .07, .03, .12); })();
const dIdx = new Map(); ducks.forEach((d, i) => dIdx.set(d, i));
function drawDuck(d, tt) {
  const y = waterY(d.x, d.z) + Math.sin(tt * 2 + d.ph) * .01, i = dIdx.get(d), dip = d.dip;
  duckRig.position.set(d.x, y, d.z); duckRig.rotation.set(-1.0 * dip, d.h, Math.sin(tt * 1.3 + d.ph) * .05); duckRig.scale.setScalar(d.s);
  dParts.neck.rotation.x = 1.6 * dip + (d.kind === 'baby' ? Math.sin(tt * 3 + d.ph) * .1 : 0); dParts.neck.rotation.y = Math.sin(tt * .7 + d.ph) * .3 * (1 - dip);
  duckRig.updateMatrixWorld(true);
  ['body', 'chest', 'head', 'ring', 'bill', 'tail'].forEach(k => dM[k].setMatrixAt(i, dParts[k].matrixWorld));
}
function moveBrood(b, dt, tt) { b.a += Math.sign(b.w) * .32 * dt / Math.max(.4, Math.hypot(b.rx * Math.sin(b.a), b.rz * Math.cos(b.a)));   // 엄마 오리는 고른 빠르기(초당 0.32m)
    const m = b.mom, x = b.cx + Math.cos(b.a) * b.rx, z = b.cz + Math.sin(b.a) * b.rz;
    const dx = x - m.x, dz = z - m.z; if (dx * dx + dz * dz > 1e-6) m.h = Math.atan2(dx, dz); m.x = x; m.z = z;
    const last = b.trail[0]; if (!last || Math.hypot(last[0] - x, last[1] - z) > .05) { b.trail.unshift([x, z]); if (b.trail.length > 90) b.trail.pop(); }
    b.kids.forEach((k, i) => { let acc = 0, px = m.x, pz = m.z, tx = px, tz = pz;
      for (let j = 0; j < b.trail.length; j++) { const p = b.trail[j], s = Math.hypot(p[0] - px, p[1] - pz); if (acc + s >= k.gap) { const r = (k.gap - acc) / Math.max(s, 1e-6); tx = px + (p[0] - px) * r; tz = pz + (p[1] - pz) * r; break; } acc += s; px = p[0]; pz = p[1]; tx = px; tz = pz; }
      if (acc < k.gap && b.trail.length < 3) { tx = m.x - Math.sin(m.h) * k.gap; tz = m.z - Math.cos(m.h) * k.gap; }
      tx += Math.sin(tt * 1.7 + k.ph) * .06; tz += Math.cos(tt * 1.5 + k.ph) * .06;
      const ddx = tx - k.x, ddz = tz - k.z; if (ddx * ddx + ddz * ddz > 1e-6) k.h += clamp(G.angDiff(Math.atan2(ddx, ddz), k.h), -dt * 5, dt * 5); k.x = tx; k.z = tz; }); }
broods.forEach(b => { for (let i = 0; i < 400; i++) moveBrood(b, .05, i * .05); });   // 처음부터 아기 오리가 줄지어 있게
const wakeT = new Map();
function stepDucks(dt, tt) {
  flocks.forEach(f => { f.a += f.w * dt;
    f.mem.forEach(d => { const a = f.a - d.lag * Math.sign(f.w); let x = f.cx + Math.cos(a) * (f.rx + d.off * .5) + Math.sin(tt * .2 + d.ph) * .5, z = f.cz + Math.sin(a) * (f.rz + d.offz * .5) + Math.cos(tt * .17 + d.ph) * .5;
      if (!inWater(x, z)) { x = f.cx + Math.cos(a) * f.rx; z = f.cz + Math.sin(a) * f.rz; }
      const dx = x - d.x, dz = z - d.z; if (dx * dx + dz * dz > 1e-6) d.h += clamp(G.angDiff(Math.atan2(dx, dz), d.h), -dt * 2, dt * 2);
      d.x = x; d.z = z;
      d.dipT -= dt; if (d.dipT < 0) { d.dip = Math.min(1, d.dip + dt * 3); if (d.dipT < -1.4) d.dipT = 5 + rnd() * 9; } else d.dip = Math.max(0, d.dip - dt * 3); }); });
  broods.forEach(b => moveBrood(b, dt, tt));
  ducks.forEach(d => drawDuck(d, tt));
  Object.values(dM).forEach(m => { m.instanceMatrix.needsUpdate = true; });
  /* 엄마 오리와 떼 맨 앞에 작은 물결 */
  broods.forEach(b => { const w = (wakeT.get(b) || 0) - dt; if (w < 0) { ripple(b.mom.x, b.mom.z, false); wakeT.set(b, 2.2); } else wakeT.set(b, w); });
}
/* 연못을 누르면(물 위) 근처 오리가 고개를 돌리고, 아이 관람객처럼 즐길 수 있게 한 줄 안내 */
let pondHintAt = 0;
G.addThing && ducks.length && (function () {
  const b = broods[0];
  G.addThing({ id: 'pl:ducks', label: '엄마 오리와 아기 오리', aria: '연못의 엄마 오리와 아기 오리 보기', x: -21.6, z: -96, ringY: .04, ringR: .001, hitY: .6, hit: [.6, 1.2, 2.4], labelY: 1.4, reach: 14, solid: false,
    ax: -21.3, az: -96, ah: -PI / 2, enabled: () => true,
    act: () => { if (performance.now() - pondHintAt < 1500) return; pondHintAt = performance.now(); G.hint('엄마 오리 뒤로 아기 오리들이 한 줄로 따라가요. 궁 연못의 오리와 잉어에게 먹이를 주면 안 돼요 · 눈으로만 봐요', 5200); } });
})();

let ptt = 0;
scenes.push({ name: 'pond', step(dt) {
  const on = !G.indoor() && G.inPalace(P.x, P.z) && P.z < -60; pondG.visible = on; if (!on) return;
  ptt += dt; stepKoi(dt, ptt); stepJumps(dt); stepDucks(dt, ptt);
} });

/* ---------- 매 프레임 ---------- */
G.hooks.update.push(dt => { dt = Math.min(dt, .1); scenes.forEach(s => s.step(dt)); });
api.palaceLife = { on: true, rig, pose, scenes, fc: fcApi, ds: dsApi, gb: GB, koi: KN, ducks: ducks.length, schools, jumps: () => jumps.length, broods, crowdCount: () => scenes.filter(s => s.crowd).map(s => [s.name, s.crowd.people.length]) };
});
})();
