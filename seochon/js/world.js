/* 한국이랑 · 서촌이랑 장면 만들기
   모든 건물·소품은 코드로 만든 프로토타입 메시(원본 절차형 자산)다. 나중에 GLB로 교체할 수 있게
   배치 좌표는 data.js, 모양은 이 파일의 함수로 나눠 두었다. */
(function () {
'use strict';
if (!window.THREE) return;
const D = HG.data;

/* ---------- 한 번에 그리는 정적 배치(구역별 1 드로콜) ---------- */
const _v = new THREE.Vector3(), _c = new THREE.Color(), _n3 = new THREE.Matrix3();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
/* 바닥에 닿은 부분이 어둑해지는 가짜 음영(꼭짓점 색). 그림자 계산 없이 벽·기둥·나무줄기 밑동이 땅에 붙어 보이게 한다.
   밝게 빛나는 묶음(MeshBasic: 창 불빛·간판 둘레)에는 쓰지 않는다 */
const AO = { on: !/[?&]flat=1/.test(location.search), foot: .34, reach: 1.5, tall: .1 };
class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.w = []; }
  add(g, m, color, vc) {   // vc: 꼭짓점마다 색(r,g,b 배열). CC0 소품 모형에 쓴다
    const pa = g.attributes.position.array, na = g.attributes.normal.array, p0 = this.p.length;
    _n3.getNormalMatrix(m); _c.set(color);
    let y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < pa.length; i += 3) {
      _v.set(pa[i], pa[i + 1], pa[i + 2]).applyMatrix4(m); this.p.push(_v.x, _v.y, _v.z); if (_v.y < y0) y0 = _v.y; if (_v.y > y1) y1 = _v.y;
      _v.set(na[i], na[i + 1], na[i + 2]).applyMatrix3(_n3).normalize(); this.n.push(_v.x, _v.y, _v.z);
      if (vc) this.c.push(vc[i], vc[i + 1], vc[i + 2]); else this.c.push(_c.r, _c.g, _c.b);
      this.w.push(WFLAG.v);
    }
    const h = y1 - y0, grounded = AO.on && h >= .3 && y0 < .2, R = Math.min(AO.reach, h * .6);
    for (let i = p0 + 1; i < this.p.length; i += 3) {
      let f = 1; if (grounded) { const k = Math.min(1, (this.p[i] - y0) / R); f = 1 - AO.foot * (1 - k) * (1 - k); if (h > 2) f *= 1 - AO.tall + AO.tall * Math.min(1, (this.p[i] - y0) / h); }
      this.a.push(f);
    }
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    if (!(mat && mat.isMeshBasicMaterial)) for (let i = 0; i < this.a.length; i++) { const f = this.a[i]; this.c[i * 3] *= f; this.c[i * 3 + 1] *= f; this.c[i * 3 + 2] *= f; }
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (this.w.some(f => f)) g.setAttribute('hgWin', new THREE.Float32BufferAttribute(this.w, 1));   // 작은 창(1 꺼진 창, 2 밤에 켜지는 창). surfaceDetail이 읽는다
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.updateMatrix();
    return m;
  }
}
const zones = {};
const WFLAG = { v: 0 };   // 지금 넣는 면이 작은 창인지(put이 정한다)
const Zb = n => zones[n] || (zones[n] = new Batch());

const G = {};
function geo(key, make) { if (!G[key]) { let g = make(); if (g.index) g = g.toNonIndexed(); G[key] = g; } return G[key]; }
const gBox = () => geo('box', () => new THREE.BoxGeometry(1, 1, 1));
const gCyl = (seg, top) => geo('cyl' + seg + '_' + top, () => new THREE.CylinderGeometry(top, 1, 1, seg));
const gSph = (a, b) => geo('sph' + a + '_' + b, () => new THREE.SphereGeometry(1, a, b));
const gHip = top => geo('hip' + top, () => {
  let g = new THREE.CylinderGeometry(top * Math.SQRT1_2, Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4);
  g = g.toNonIndexed(); g.computeVertexNormals(); return g;
});
/* 용마루가 있는 기와지붕: 바닥 1x1, 높이 1, 용마루 길이 r */
const gRidge = r => geo('ridge' + r, () => {
  const h = r / 2, P = [
    -.5, 0, .5, .5, 0, .5, h, 1, 0, -.5, 0, .5, h, 1, 0, -h, 1, 0,
    .5, 0, -.5, -.5, 0, -.5, -h, 1, 0, .5, 0, -.5, -h, 1, 0, h, 1, 0,
    .5, 0, .5, .5, 0, -.5, h, 1, 0, -.5, 0, -.5, -.5, 0, .5, -h, 1, 0];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.computeVertexNormals(); return g;
});

const OFF = { x: 0, z: 0 };
/* 실측 지도로 다시 깐 구역(seochon-remap.js): 예전 축소판 서촌에 짓던 것은 건너뛴다. 통째로 옮겨 짓는 묶음(OFF가 0이 아닐 때)은 그대로 */
const culled = (x, z) => !OFF.x && !OFF.z && HG.cullOld && HG.cullOld(x, z);
/* 덕수궁 동서로 줄이기(plaza-real.js DSW): town29가 숫자로 그리는 동안(PM.dsOn)만, 궁 · 돌담길 범위의 x를 옮긴다 */
const dsOn = (x, qz) => { const PM = HG.plazaMap; return !!(PM && PM.lit && PM.dsOn && PM.inDS(x, qz)); };
/* 안국 · 북촌 실제 동서 거리(east-real.js): town21 · 27 · 32가 숫자로 그리는 동안(PM.eaOn)만 삼청로 동쪽 x를 옮긴다 */
const eaOn = (x, qz) => { const PM = HG.plazaMap; return !!(PM && PM.eaOn && (PM.eaAnc != null || PM.inEA(x, qz))); };
const eaShift = x => { const PM = HG.plazaMap; return PM.eaAnc != null ? x + PM.eaAnc : PM.eaF(x); };   // 나무 · 건물 한 채는 기준점 하나로 통째로
const dsX = (x, qz) => dsOn(x, qz) ? HG.plazaMap.dsx(x) : eaOn(x, qz) ? eaShift(x) : x;
/* 바닥의 부드러운 그림자(가구·좌판·사람 밑). 한 번에 그리는 묶음으로 만든다 */
const SH = []; const shade = (x, z, w, d, y) => { if (culled(x, z)) return; const PM = HG.plazaMap; let qz = z + OFF.z; if (PM && PM.lit) qz = PM.anchor != null ? qz + PM.anchor : PM.inX(x + OFF.x) ? PM.mapZE(qz) : qz; const sx = dsX(x + OFF.x, qz); if (dsOn(x + OFF.x, qz) && HG.plazaMap.dsz) qz = HG.plazaMap.dsz(qz); SH.push([sx, y || .02, qz, w, d]); };   // 덩어리째 옮겨 짓는 구역(통인시장)에서 쓰는 밀어내기 값
function put(zn, g, col, x, y, z, sx, sy, sz, ry, rx, rz) {
  if (culled(x, z) && !indoorZone(zn)) return;
  _e.set(rx || 0, ry || 0, rz || 0, 'YXZ'); _q.setFromEuler(_e);
  let qz = z + OFF.z, qsx = sx, qsz = sz; const PM = HG.plazaMap;
  if (PM && PM.lit && PM.anchor !== null && PM.anchor !== undefined) qz += PM.anchor;   // 한 물건(나무 · 화단 · 건물)은 기준점 하나로 통째로 옮긴다
  else if (PM && PM.lit && PM.inX(x + OFF.x)) {   /* 광장 실제 거리(plaza-real.js): 납작한 바닥 판은 늘이고, 서 있는 물건은 자리만 옮긴다 */
    const a = Math.abs(Math.sin(ry || 0)), axis = a < .02 ? 'z' : a > .998 ? 'x' : null, ext = axis === 'z' ? sz : axis === 'x' ? sx : 0;
    if (sy <= .35 && axis && ext > 1.5) { const z0 = PM.mapZE(qz - ext / 2), z1 = PM.mapZE(qz + ext / 2); qz = (z0 + z1) / 2; if (axis === 'z') qsz = z1 - z0; else qsx = z1 - z0; }
    else qz = PM.mapZE(qz);
  }
  let qx = x + OFF.x;
  if (dsOn(qx, qz)) { const a = Math.abs(Math.sin(ry || 0)), ex = a < .02 ? qsx : a > .998 ? qsz : 0;
    if (ex <= 85) { qx = HG.plazaMap.dsx(qx); if (Math.abs(qsx - qsz) > 1e-6) { if (a < .02) qsx *= HG.plazaMap.DSW.s; else if (a > .998) qsz *= HG.plazaMap.DSW.s; } }
    const DZ = HG.plazaMap.dsz; if (DZ) { const ez = a < .02 ? qsz : a > .998 ? qsx : 0;   // 대한문 북쪽 남북 줄이기(plaza-real.js dsz): 길쭉한 것은 양 끝을, 둥근 것은 자리만
      if (ez > 0 && Math.abs(qsx - qsz) > 1e-6) { const z0 = DZ(qz - ez / 2), z1 = DZ(qz + ez / 2); qz = (z0 + z1) / 2; if (a < .02) qsz = z1 - z0; else qsx = z1 - z0; } else qz = DZ(qz); } }
  else if (eaOn(qx, qz)) { const a = Math.abs(Math.sin(ry || 0)), ex = a < .02 ? qsx : a > .998 ? qsz : 0, F = HG.plazaMap.eaF;
    if (sy <= .35 && ex > 6 && HG.plazaMap.eaAnc == null) { const x0 = F(qx - ex / 2), x1 = F(qx + ex / 2); qx = (x0 + x1) / 2; if (a < .02) qsx = x1 - x0; else qsz = x1 - x0; } else qx = eaShift(qx); }
  _m.compose(_p.set(qx, y, qz), _q, _s.set(qsx, sy, qsz));
  if (col === WIN_SMALL && DETAIL.on && !indoorZone(zn)) {   /* 실측 지도 가게·빌라의 작은 창: 칸마다 밤 불빛 여부를 정하고 십자 창살을 붙인다 */
    WFLAG.v = hash01(x * 1.7 + y * 3.1, z * 1.3 - y) > .42 ? 2 : 1; Zb(zn).add(g, _m, recolor(zn, col)); WFLAG.v = 0;
    const thinX = sx < sz, fc = 0xd9d2c4;
    if (thinX) { put(zn, g, fc, x, y, z, sx + .03, sy, .06, ry, rx, rz); put(zn, g, fc, x, y, z, sx + .03, .06, sz, ry, rx, rz); }
    else { put(zn, g, fc, x, y, z, .06, sy, sz + .03, ry, rx, rz); put(zn, g, fc, x, y, z, sx, .06, sz + .03, ry, rx, rz); }
    return;
  }
  Zb(zn).add(g, _m, recolor(zn, col));
}
const WIN_SMALL = 0x5d6a6e;   // 실측 지도 건물(town27·29·37)이 쓰는 창 색
const box = (zn, x, y0, z, w, h, d, col, ry) => put(zn, gBox(), col, x, y0 + h / 2, z, w, h, d, ry);
const cyl = (zn, x, y0, z, r, h, col, seg, top) => put(zn, gCyl(seg || 10, top === undefined ? 1 : top), col, x, y0 + h / 2, z, r, h, r);
const ball = (zn, x, y, z, rx, ry, rz, col) => put(zn, gSph(10, 8), col, x, y, z, rx, ry, rz);
const hip = (zn, x, y0, z, w, h, d, top, col) => put(zn, gHip(top), col, x, y0 + h / 2, z, w, h, d);
const ridge = (zn, x, y0, z, w, h, d, r, col, ry) => put(zn, gRidge(r), col, x, y0, z, w, h, d, ry);

/* ---------- CC0 소품 모형(js/props-cc0.js, 출처는 docs/RESOURCES.md) ----------
   원본 glTF를 미리 꼭짓점 배열로 구워 둔 것이라 불러오기 기다림·로더가 없다. 구역 묶음에 그대로 합쳐져 드로콜이 늘지 않는다.
   색은 원본 텍스처 대신 역할 글자(r)마다 게임 컬러표 색을 골라 밝기 배율(m)만 곱한다. 파일이 없거나 ?flat=1·?noprops=1 이면 예전 코드 소품을 그린다 */
const PROPS = (!/[?&](flat|noprops)=1/.test(location.search) && window.HG && HG.props) || null;
const PG = {};
function propGeo(name) {
  if (PG[name] !== undefined) return PG[name];
  const d = PROPS && PROPS[name]; if (!d) return (PG[name] = null);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3));
  return (PG[name] = { g, r: d.r, m: d.m });
}
const _pc = new THREE.Color();
/* roles: { 역할 글자: 기본 색(C 값) }. 반환값 false면 모형이 없어 호출한 쪽이 예전 소품을 그린다 */
const propPart = (P, only) => {   // 역할 글자 몇 개만 담은 부분 모형(가로등 등갓만 빛나는 묶음에 넣을 때)
  const key = 'part:' + only; if (P[key]) return P[key];
  const pa = P.g.attributes.position.array, na = P.g.attributes.normal.array, p = [], n = [], r = [], m = [];
  for (let t = 0; t < P.r.length; t += 3) if (only.indexOf(P.r[t]) >= 0) for (let i = t; i < t + 3; i++) { p.push(pa[i * 3], pa[i * 3 + 1], pa[i * 3 + 2]); n.push(na[i * 3], na[i * 3 + 1], na[i * 3 + 2]); r.push(P.r[i]); m.push(P.m[i]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  return (P[key] = { g, r: r.join(''), m });
};
function prop(zn, name, roles, x, y, z, sx, sy, sz, ry, only) {
  let P = propGeo(name); if (!P) return false;
  if (culled(x, z) && !indoorZone(zn)) return true;
  if (only) P = propPart(P, only);
  const rc = {}; for (const k in roles) rc[k] = recolor(zn, roles[k]);
  const vc = new Float32Array(P.r.length * 3);
  for (let i = 0; i < P.r.length; i++) { _pc.set(rc[P.r[i]] !== undefined ? rc[P.r[i]] : 0x888888).multiplyScalar(P.m[i]); vc[i * 3] = _pc.r; vc[i * 3 + 1] = _pc.g; vc[i * 3 + 2] = _pc.b; }
  _e.set(0, ry || 0, 0, 'YXZ'); _q.setFromEuler(_e);
  const PM = HG.plazaMap, qz = PM && PM.lit && PM.anchor != null ? z + OFF.z + PM.anchor : PM && PM.lit && PM.inX(x + OFF.x) ? PM.mapZE(z + OFF.z) : z + OFF.z;
  _m.compose(_p.set(dsX(x + OFF.x, qz), y, qz), _q, _s.set(sx, sy, sz)); Zb(zn).add(P.g, _m, 0, vc);
  return true;
}
const hash01 = (x, z) => { const r = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return r - Math.floor(r); };
/* 가로등(KayKit streetlight): 팔이 (ax, az) 쪽을 향한다. 밤 불빛은 등갓 밑에 둔다 */
const LAMP = { h: 3.9, arm: .2 };
function streetLamp(zn, x, z, ...r) { const PM = HG.plazaMap, own = PM && PM.lit && PM.anchor == null && PM.inX(x + OFF.x), ea = PM && PM.eaOn && PM.eaAnc == null && PM.inEA(x + OFF.x, z + OFF.z); if (own) PM.at(z + OFF.z); if (ea) PM.eaAnc = PM.eaF(x + OFF.x) - x - OFF.x; try { return streetLamp_0(zn, x, z, ...r); } finally { if (own) PM.at(null); if (ea) PM.eaAnc = null; } }
function streetLamp_0(zn, x, z, ax, az, h, glowR) {
  h = h || LAMP.h; const k = h / .96, ry = Math.atan2(az, -ax);   // 모형의 팔은 -x 쪽
  if (!prop(zn, 'lamp', { S: 0x4a4f57 }, x, 0, z, k, k, k, ry, 'S')) { cyl(zn, x, 0, z, .05, h - .3, 0x4a4f57, 8); ball('glow', x, h - .2, z, .17, .17, .17, 0xfff0c4); return; }
  prop('glow', 'lamp', { G: 0xfff0c4 }, x, 0, z, k, k, k, ry, 'G');   // 등갓 밑면은 늘 밝게(밤에 불 켜진 것처럼)
  const L = Math.hypot(ax, az) || 1, d = LAMP.arm * k; ball('glow', x + ax / L * d, .872 * k, z + az / L * d, glowR || .2, .08, glowR || .2, 0xfff0c4);
}

const C = {
  stone: 0xd9d3c4, stoneD: 0xc4bdac, stoneL: 0xe3ddce, sand: 0xd8d2c3, base: 0xb9b3a2,
  wall: 0xd3cab8, wallBase: 0xb6ae9d, tile: 0x454b52, tileL: 0x5d646b, cap: 0xe6e1d3,
  red: 0xa3402f, redD: 0x7b2d22, redL: 0xb5523d, green: 0x2f6f5e, wood: 0x8a5d3b, woodD: 0x5f3f2b, woodL: 0xd9b98a,
  plaster: 0xefe6d2, leaf: 0x86ad58, leafD: 0x6f9a4c, grass: 0xa9b88a, pine: 0x3f6b4f, trunk: 0x6b4d36,
  glass: 0xbfe0e6, glassD: 0x8fa7b3, warm: 0xf6e3a8, steel: 0xb9bcc0, ivory: 0xf4ecd8, water: 0x8fbab4,
  o1: 0xc8553d, o2: 0x3f6aa8, o3: 0xe2b33c, o4: 0x4f8f5b, skin: 0xf6d2b8, hair: 0x3a2a22
};

/* ---------- 한국이랑 컬러표(data.js palette) ----------
   색상값은 data.js에만 있다. 여기서는 기존 색 → 컬러표 이름 바꿈표만 둔다.
   먼저 두 장면(광화문 첫 화면: gw, 통인시장 입구: mk)의 구역에만 적용하고, 나머지 골목은 예전 색 그대로다 */
const PAL = (() => {
  const p = D.palette || {}, o = {}, base = p.base || {}, mix = p.mix || {};
  for (const k in base) o[k] = new THREE.Color(base[k]).getHex();
  for (const k in mix) { const m = mix[k]; o[k] = new THREE.Color(o[m[0]]).lerp(new THREE.Color(o[m[1]]), m[2]).getHex(); }
  return o;
})();
const RECOLOR = {
  /* 광화문: 넓은 면은 밝은 돌(바닥·담·문루 몸체)과 짙은 기와, 문루의 붉은 몸체와 기둥은 단청 적갈색(출발점에서 기와·돌과 갈라 보이게) */
  gw: [[C.stone, 'stone'], [C.stoneD, 'stoneD'], [C.stoneL, 'stoneL'], [0xefe9da, 'stoneL'], [C.grass, 'grass'], [C.leaf, 'pineL'], [C.leafD, 'pine'], [C.pine, 'pine'],
    [0xcfc7b5, 'stone'], [0xb9b19f, 'stoneD'], [0xd7d0be, 'stoneL'], [0xe9e2cf, 'stoneL'], [0x3a2f2a, 'ink'], [C.redD, 'danD'], [0x4a1c16, 'danD'], [C.red, 'dancheong'], [C.green, 'pine'], [0xc7774f, 'danL'],
    [C.cap, 'stoneL'], [C.tile, 'ink'], [C.tileL, 'inkL'], [C.wall, 'stone'], [C.wallBase, 'stoneD'],
    [0xd6d2c8, 'stone'], [0xc9cfd3, 'stoneD'], [0xd9d0bf, 'stone'], [0xcdd3d6, 'stoneD'], [0xd8d1c2, 'stone'], [0xc6ccd0, 'stoneD'], [C.glassD, 'glass'],
    [0x8a7f6c, 'stoneDD'], [0x4a4f57, 'ink'], [0x3a3f47, 'ink'], [C.wood, 'wood'], [C.woodD, 'woodD']],
  /* 통인시장: 바닥·벽은 돌, 문기둥은 적갈색, 지붕 뼈대는 따뜻한 나무색(입구부터 나무와 한지로 묶는다), 좌판은 나무색. 차양·음식은 가게마다 다른 색 그대로 */
  mk: [[0xc2b9a8, 'stoneD'], [0xcfc6b4, 'stone'], [0xb9694f, 'dancheong'], [0x2f5d50, 'wood'], [0xe7dcc6, 'stone'],
    [0xd98f6a, 'woodL'], [0x8fb0a6, 'pineL'], [0xe2c27a, 'woodL'], [0xa9b8c9, 'stoneD'], [0xcfa3a3, 'woodL'], [0xb5c48f, 'pineL'],
    [C.wood, 'wood'], [C.woodL, 'woodL'], [C.woodD, 'woodD'], [0xf1e6cf, 'hanji'], [0xd3bd98, 'stone']]
};
/* 간판: 메뉴판은 한지 바탕에 먹빛 글씨, 짙은 간판 바탕은 먹빛·소나무·적갈색 */
const RESIGN = {
  gw: [[0x1d1a18, 'ink'], [0xe9c46a, 'amber'], [0xfff3d6, 'hanji'], [0xf4ecd8, 'hanji']],
  mk: [[0xf4ecd8, 'hanji'], [0xfff3d6, 'hanji'], [0x3b2a20, 'ink'], [0x4a3a2c, 'ink'], [0x2f5d50, 'pine'], [0x7b2d22, 'dancheong']]
};
const ZSCENE = {};
(((D.palette || {}).zones) || []).forEach(z => { ZSCENE[z] = z === 'mk' || z === 'archM' || z === 'court' ? 'mk' : 'gw'; });
const toMap = t => { const m = new Map(); t.forEach(r => { if (PAL[r[1]] !== undefined) m.set(r[0], PAL[r[1]]); }); return m; };
/* 바깥 전체: 기본 재질 이름(C)마다 컬러표 색. 장면별 표(gw·mk)에 없는 색은 이 표로 간다 */
const MAT = ((D.palette || {}).materials) || {};
RECOLOR.all = Object.keys(MAT).filter(k => C[k] !== undefined).map(k => [C[k], MAT[k]]);
const RC = { gw: toMap(RECOLOR.gw), mk: toMap(RECOLOR.mk), all: toMap(RECOLOR.all) }, RS = { gw: toMap(RESIGN.gw), mk: toMap(RESIGN.mk) };
let signScene = null;   // 지금 짓고 있는 장면(간판 색 바꿈에 쓴다)
const indoorZone = zn => typeof zn === 'string' && (zn.indexOf('in:') === 0 || zn.indexOf('inglow:') === 0);
const recolor = (zn, col) => { if (typeof col !== 'number' || indoorZone(zn)) return col; const sc = ZSCENE[zn]; let n = sc ? RC[sc].get(col) : undefined; if (n === undefined) n = RC.all.get(col); return n === undefined ? col : n; };

/* ---------- 바닥 판석·벽 얼룩(셰이더 몇 줄, 텍스처·후처리 없음) ----------
   바깥 정적 묶음의 Lambert 재질에만 붙인다. 밝은 돌바닥(높이 0 근처)에는 엇갈린 판석 줄과 돌마다 조금 다른 밝기,
   모든 면에는 아주 큰 얼룩을 얹어 넓은 면이 한 가지 색으로 납작해 보이지 않게 한다. 줄은 멀어지면 사라진다(깜빡임 방지) */
const DETAIL = { on: !/[?&]flat=1/.test(location.search) };   // ?flat=1 이면 예전처럼(비교·성능 확인용)
/* 건물 유리띠(bldg) 전용 색: 컬러표 유리색을 하늘빛 쪽으로 조금 옮긴 값. 셰이더는 이 색 '방향'(밝기와 상관없이 rgb 비율)으로 유리띠만 골라
   창틀 세로살·위아래 밝기 차이를 그리고, 밤에는 칸마다 절반쯤 불을 켠다(꼭짓점·드로콜 추가 없음) */
const WINC = new THREE.Color(PAL.glass !== undefined ? PAL.glass : C.glassD).lerp(new THREE.Color(0x9fb6c8), .4).getHex();
const DU = { night: { value: 0 }, win: { value: new THREE.Color(WINC) } };
function surfaceDetail(mat, winOnly) {   // winOnly: 판석·얼룩 없이 창 표현만(동네 기능 파일이 따로 짓는 건물 묶음)
  if (!DETAIL.on) return mat;
  if (winOnly) mat.defines = Object.assign(mat.defines || {}, { HG_WIN_ONLY: '' });
  mat.onBeforeCompile = sh => {
    sh.uniforms.hgNight = DU.night; sh.uniforms.hgWinC = DU.win;   /* 꼭짓점 속성 hgWin과 이름이 같으면 갤럭시(모바일 GPU)에서 셰이더 연결이 실패해 땅·건물이 통째로 안 보였다 */
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHgW; varying float vHgUp; varying float vHgD; varying float vHgNx; attribute float hgWin; varying float vHgWf;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvHgW = (modelMatrix * vec4(transformed, 1.0)).xyz; vec3 hgN = normalize(mat3(modelMatrix) * objectNormal); vHgUp = hgN.y; vHgNx = hgN.x; vHgD = -mvPosition.z; vHgWf = hgWin;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vHgW; varying float vHgUp; varying float vHgD; varying float vHgNx; varying float vHgWf; uniform float hgNight; uniform vec3 hgWinC;
float hgH(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float hgN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hgH(i), hgH(i + vec2(1., 0.)), f.x), mix(hgH(i + vec2(0., 1.)), hgH(i + vec2(1., 1.)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  float k;
  if (vHgUp > .85) {
    float big = hgN(vHgW.xz * .07) * .6 + hgN(vHgW.xz * .29) * .4;
    k = 1. + (big - .5) * .1;
    float lum = dot(diffuseColor.rgb, vec3(.3, .59, .11)), near = 1. - smoothstep(14., 38., vHgD);
    vec2 t = vHgW.xz * vec2(1. / 1.2, 1. / .8); t.x += floor(t.y) * .5;
    vec2 f = fract(t); float e = min(min(f.x, 1. - f.x) * 1.2, min(f.y, 1. - f.y) * .8);
    float paved = step(.45, lum) * step(lum, .91) * step(vHgW.y, .25);   // 아주 흰 면(횡단보도·차선)은 빼고
    k *= 1. + paved * near * ((hgH(floor(t)) - .5) * .07 - (1. - smoothstep(.012, .035, e)) * .1);
  } else {
    k = 1. + (hgN(vec2(vHgW.x + vHgW.z, vHgW.y * 1.6) * .35) - .5) * .08;
    if (vHgWf > .5) {   /* 작은 창: 밤엔 정해 둔 칸만 불, 나머지는 어둡게 */
      float lit = step(1.5, vHgWf);
      diffuseColor.rgb *= 1. - hgNight * .4 * (1. - lit);
      totalEmissiveRadiance += vec3(1., .72, .4) * .5 * hgNight * lit;
    } else if (dot(normalize(diffuseColor.rgb + 1e-6), normalize(hgWinC)) > .99997) {   /* 건물 유리띠 */
      bool ew = abs(vHgNx) > .5;
      float u = (ew ? vHgW.z : vHgW.x) / 1.7, side = floor((ew ? vHgW.x : vHgW.z) * 2.);
      float fu = fract(u), yy = clamp(mod(vHgW.y - 2.4, 2.6) / 1.2, 0., 1.);
      float pane = hgH(vec2(floor(u) + side * 7.13, floor((vHgW.y - 2.4) / 2.6) + side * 3.71));
      float mull = 1. - step(.045, fu) * step(fu, .955) * step(.05, yy) * step(yy, .95);
      vec3 gl = diffuseColor.rgb * (.82 + .3 * yy) * (1. + (pane - .5) * .1);
      diffuseColor.rgb = mix(gl, diffuseColor.rgb * 1.6, mull);
      float lit = step(.45, pane) * (1. - mull);
      diffuseColor.rgb *= 1. - hgNight * .45 * (1. - lit) * (1. - mull);
      totalEmissiveRadiance += vec3(1., .72, .4) * (.42 + .12 * pane) * hgNight * lit * (.75 + .25 * yy);
    }
  }
#ifdef HG_WIN_ONLY
  k = 1.;
#endif
  diffuseColor.rgb *= k;
}`);
  };
  mat.customProgramCacheKey = () => winOnly ? 'hgDetailW' : 'hgDetail';
  return mat;
}

/* ---------- 간판(캔버스 글자) ---------- */
const signs = [];
const css = n => '#' + ('000000' + n.toString(16)).slice(-6);
const pot = v => Math.max(64, Math.min(512, Math.pow(2, Math.round(Math.log2(v)))));
const potUp = (v, max) => Math.max(64, Math.min(max, Math.pow(2, Math.ceil(Math.log2(v)))));   // 간판 글자용: 내림하지 않고 올려 잡는다
const SIGN_FONT = 'Jua,"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",sans-serif';
function drawSign(s) {
  const o = s.o, c = s.c, x = c.getContext('2d'), K = 100, W = o.w * K, H = o.h * K;
  x.setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
  x.fillStyle = css(o.bg); x.fillRect(0, 0, W, H);
  if (o.border) { x.strokeStyle = css(o.fg); x.lineWidth = 3; x.strokeRect(5, 5, W - 10, H - 10); }
  x.fillStyle = css(o.fg); x.textAlign = 'center'; x.textBaseline = 'middle';
  const FONT = o.font ? o.font + ',' + SIGN_FONT : SIGN_FONT;
  if (o.lines) {   // 손글씨 차림표: 첫 줄은 제목
    const n = o.lines.length, cell = H * .88 / n;
    o.lines.forEach((ln, i) => { let fs = cell * (i ? .78 : .7); x.font = fs + 'px ' + FONT; const tw = x.measureText(ln).width; if (tw > W * .84) { fs *= W * .84 / tw; x.font = fs + 'px ' + FONT; } x.fillStyle = css(i ? o.fg : (o.titleFg || o.fg)); x.fillText(ln, W / 2, H * .06 + cell * (i + .5)); });
    x.strokeStyle = css(o.titleFg || o.fg); x.lineWidth = 2; x.beginPath(); x.moveTo(W * .2, H * .06 + cell * .98); x.lineTo(W * .8, H * .06 + cell * 1.02); x.stroke();
    s.tex.needsUpdate = true; return;
  }
  let chars = Array.from(s.text);
  if (o.vertical) {
    chars = chars.filter(ch => ch.trim());
    const cell = Math.min(W * 0.8, (H * 0.9) / chars.length);
    x.font = (cell * 0.9) + 'px ' + FONT;
    const y0 = H / 2 - cell * (chars.length - 1) / 2;
    chars.forEach((ch, i) => x.fillText(ch, W / 2, y0 + i * cell + cell * 0.04));
  } else {
    let fs = H * 0.6; x.font = fs + 'px ' + FONT;
    const tw = x.measureText(s.text).width;
    if (tw > W * 0.88) { fs *= W * 0.88 / tw; x.font = fs + 'px ' + FONT; }
    x.fillText(s.text, W / 2, H / 2 + fs * 0.05);
  }
  s.tex.needsUpdate = true;
}
function makeSign(text, o) {
  if (signScene) { const m = RS[signScene]; o = Object.assign({}, o); ['bg', 'fg', 'titleFg'].forEach(k => { if (m.has(o[k])) o[k] = m.get(o[k]); }); }
  const c = document.createElement('canvas'); c.width = potUp(o.w * 260, 1024); c.height = potUp(o.h * 260, 512);   // 휴대폰 고해상도 화면에서도 글자가 번지지 않게
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8;
  const s = { c, tex, text, o }; drawSign(s); signs.push(s);
  return new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), new THREE.MeshBasicMaterial({ map: tex }));
}
/* face: 'E' 동쪽(서쪽으로 걷는 사람이 읽음), 'S' 남쪽(북쪽을 보는 사람이 읽음) */
function sign(scene, text, x, y, z, face, o) {
  if (culled(x, z)) { const d = new THREE.Object3D(); d.visible = false; return d; }
  const m = makeSign(text, o); if (OFF.x || OFF.z) m.userData.keep = true; { const qz = HG.plazaMap && HG.plazaMap.lit && HG.plazaMap.anchor != null ? z + OFF.z + HG.plazaMap.anchor : HG.plazaMap && HG.plazaMap.lit && HG.plazaMap.inX(x + OFF.x) ? HG.plazaMap.mapZE(z + OFF.z) : z + OFF.z; m.position.set(dsX(x + OFF.x, qz), y, qz); }; if (face === 'E') m.rotation.y = Math.PI / 2; else if (face === 'W') m.rotation.y = -Math.PI / 2; else if (face === 'N') m.rotation.y = Math.PI; scene.add(m); return m;
}

/* ---------- 반복 소품 ---------- */
function tree(zn, x, z, ...r) { const PM = HG.plazaMap, own = PM && PM.lit && PM.anchor == null && PM.inX(x + OFF.x), ea = PM && PM.eaOn && PM.eaAnc == null && PM.inEA(x + OFF.x, z + OFF.z); if (own) PM.at(z + OFF.z); if (ea) PM.eaAnc = PM.eaF(x + OFF.x) - x - OFF.x; try { return tree_0(zn, x, z, ...r); } finally { if (own) PM.at(null); if (ea) PM.eaAnc = null; } }
function tree_0(zn, x, z, s) {
  s = s || 1; cyl(zn, x, 0, z, .16 * s, 2.3 * s, C.trunk, 8); if (!indoorZone(zn)) shade(x + .25 * s, z + .2 * s, 3.2 * s, 3.2 * s);   // 잎 그늘(가짜 원형 그림자)
  /* 잎 덩어리 셋: 아래 큰 덩어리는 짙게, 위·옆 작은 덩어리는 해 쪽이 밝게. 자리마다 조금씩 돌려서 나무가 똑같이 찍혀 보이지 않게 */
  const r = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453, j = r - Math.floor(r), a = j * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
  const lf = recolor(zn, C.leaf), lfD = recolor(zn, C.leafD), lfL = _c.set(lf).lerp(_cL.set(0xf3e7b8), .16 + j * .08).getHex();
  ball(zn, x, 3.0 * s, z, 1.5 * s, 1.2 * s, 1.5 * s, lfD); ball(zn, x + .55 * s, 3.9 * s, z - .3 * s, 1.0 * s, .9 * s, 1.0 * s, lf);
  ball(zn, x + (ca * .6 - .2) * s, 3.55 * s, z + (sa * .6 + .35) * s, .85 * s, .75 * s, .85 * s, lfL);
}
const _cL = new THREE.Color();
function haechi(zn, x, z) {
  const ST = 0xcfc8b6, STD = 0xb1aa98, STL = 0xe1dbcc, DK = 0x8a8375;
  box(zn, x, 0, z, 1.55, .26, 2.55, STD); box(zn, x, .26, z, 1.3, .6, 2.25, ST); box(zn, x, .86, z, 1.45, .12, 2.4, STD);
  for (let i = -1; i <= 1; i++) box(zn, x, .44, z + i * .7, 1.32, .24, .36, STL);   // 받침돌 무늬
  const y = .98;
  ball(zn, x, y + .56, z - .58, .64, .58, .7, ST); ball(zn, x, y + .74, z + .08, .57, .6, .62, ST); ball(zn, x, y + .98, z + .5, .5, .56, .45, STL);
  [-1, 1].forEach(k => {
    ball(zn, x + k * .52, y + .3, z - .48, .27, .32, .48, STD); ball(zn, x + k * .55, y + .1, z - .02, .2, .12, .32, STD);       // 접은 뒷다리와 발
    cyl(zn, x + k * .3, y, z + .74, .17, .86, ST, 8); ball(zn, x + k * .3, y + .1, z + .93, .21, .13, .27, STD);                // 앞다리와 앞발
    [-.09, 0, .09].forEach(d => box(zn, x + k * .3 + d, y + .02, z + 1.14, .035, .1, .08, DK));                                // 발톱
    ball(zn, x + k * .2, y + 2.0, z + 1.02, .09, .1, .07, DK); ball(zn, x + k * .2, y + 2.13, z + .98, .13, .05, .08, STD);      // 눈과 눈썹
    ball(zn, x + k * .13, y + 1.8, z + 1.1, .05, .05, .04, DK);                                                                 // 콧구멍
    ball(zn, x + k * .43, y + 2.16, z + .52, .12, .17, .1, ST);                                                                 // 귀
    box(zn, x + k * .17, y + 1.52, z + 1.06, .07, .12, .05, STL);                                                               // 송곳니
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) ball(zn, x + k * (.6 - r * .05), y + .42 + r * .25, z - .86 + i * .34 + (r % 2) * .17, .05, .1, .13, STD);   // 비늘
  });
  cyl(zn, x, y + 1.12, z + .5, .43, .52, ST, 10, .92);
  for (let i = 0; i < 9; i++) { const a = -2.0 + i * .5; ball(zn, x + Math.sin(a) * .47, y + 1.5 - Math.abs(a) * .05, z + .5 - Math.cos(a) * .4, .16, .2, .16, i % 2 ? STL : STD); }   // 갈기
  ball(zn, x, y + 1.86, z + .62, .5, .45, .47, STL); box(zn, x, y + 1.52, z + .9, .58, .28, .34, ST); box(zn, x, y + 1.6, z + 1.075, .46, .045, .02, DK);
  ball(zn, x, y + 1.86, z + 1.1, .13, .09, .07, STD); ball(zn, x, y + 2.32, z + .62, .11, .15, .11, STD);                                                                   // 코, 정수리 뿔
  ball(zn, x, y + .98, z - 1.14, .2, .32, .18, STL); ball(zn, x, y + 1.36, z - 1.05, .14, .15, .14, ST);                                                                    // 말린 꼬리
}
/* 광장 동상 두 기. 직접 만든 단순 모형이다(실제 동상의 사진·3D 자료를 쓰지 않았다). 둘 다 남쪽(+z)을 본다 */
function statues() {
  let Z = 'statueA'; const BZ = 0x55665c, BZL = 0x73877a, BZD = 0x3c4841, GD = 0xcaa44c, GDL = 0xe6c672, GDD = 0x9d7b31, GR = 0xbfb8a8, GRD = 0xa7a090, GRL = 0xd5cfc0;
  let s = D.statues.find(k => k.id === 'yi'), x = s.x, z = s.z, y = 5.47;
  box(Z, x, 0, z, 2.3, .35, 2.3, GRD); box(Z, x, .35, z, 1.95, .3, 1.95, GR); hip(Z, x, .65, z, 1.6, 4.6, 1.6, .8, GRL); box(Z, x, 5.25, z, 1.5, .22, 1.5, GR);
  [1.9, 3.2, 4.4].forEach(h => box(Z, x, h, z, 1.62 - (h - .65) * .07, .04, 1.62 - (h - .65) * .07, GRD));                 // 좌대 돌 이음매
  box(Z, x, 2.1, z + .76, .46, 1.5, .05, BZD);                                                                           // 이름판(글자 없음)
  box(Z, x, 0, z + 1.6, 1.5, .25, .9, GRD); box(Z, x, .25, z + 1.6, 1.3, .7, .72, GR);                                    // 앞쪽 낮은 받침과 거북선 모형
  ball(Z, x, 1.2, z + 1.6, .6, .24, .3, BZD); ball(Z, x, 1.36, z + 1.6, .5, .22, .26, BZ); cyl(Z, x + .6, 1.26, z + 1.6, .07, .3, BZL, 6); ball(Z, x + .62, 1.6, z + 1.6, .1, .08, .09, BZL);
  for (let i = -2; i <= 2; i++) box(Z, x + i * .2, 1.52, z + 1.6, .03, .1, .36, BZL);                                      // 거북선 등의 뿔 줄
  [-.24, .24].forEach(d => { box(Z, x + d, y, z + .08, .27, .16, .52, BZD); cyl(Z, x + d, y + .1, z, .17, 1.15, BZ, 8); });   // 장화와 다리
  cyl(Z, x, y + .85, z, .68, 1.05, BZ, 10, .7); [.95, 1.3, 1.62].forEach(h => cyl(Z, x, y + h, z, .69 - (h - .85) * .19, .05, BZD, 10));   // 갑옷 자락
  cyl(Z, x, y + 1.88, z, .5, .16, BZD, 10); cyl(Z, x, y + 2.0, z, .5, 1.0, BZ, 10, 1.12); box(Z, x, y + 2.15, z + .47, .52, .62, .08, BZL);     // 허리띠, 몸통, 가슴 갑옷
  for (let r = 0; r < 3; r++) for (let i = -1; i <= 1; i++) box(Z, x + i * .17, y + 2.2 + r * .19, z + .52, .12, .12, .03, BZD);              // 갑옷 미늘
  box(Z, x, y + .45, z - .44, 1.04, 2.55, .1, BZD);                                                                       // 등 뒤 긴 옷자락
  [-1, 1].forEach(k => ball(Z, x + k * .66, y + 2.92, z, .3, .24, .3, BZL));                                               // 어깨 갑옷
  cyl(Z, x + .74, y + 2.05, z, .14, .85, BZ, 8); ball(Z, x + .64, y + 2.0, z + .14, .15, .15, .15, BZL);                    // 왼팔은 허리에
  cyl(Z, x - .76, y + 1.95, z + .06, .14, .95, BZ, 8); ball(Z, x - .78, y + 1.92, z + .18, .16, .16, .16, BZL);             // 오른팔은 칼자루에
  box(Z, x - .78, y, z + .24, .11, 1.9, .06, BZL); box(Z, x - .78, y + 1.9, z + .24, .36, .07, .13, BZD); cyl(Z, x - .78, y + 1.97, z + .24, .055, .44, BZD, 8);   // 땅을 짚은 긴 칼
  cyl(Z, x, y + 3.0, z, .17, .18, BZ, 8); ball(Z, x, y + 3.42, z, .29, .32, .29, BZL); box(Z, x, y + 3.02, z - .2, .62, .5, .1, BZD);                           // 목, 얼굴, 목가리개
  cyl(Z, x, y + 3.5, z, .4, .07, BZD, 10); ball(Z, x, y + 3.6, z, .31, .26, .31, BZ); cyl(Z, x, y + 3.82, z, .035, .42, BZD, 6); ball(Z, x, y + 4.28, z, .07, .07, .07, BZL);   // 투구와 꼭지
  /* 세종대왕: 넓고 낮은 좌대 위에 앉은 자세. 왼손에 펼친 책, 오른손은 살짝 들었다 */
  Z = 'statueB'; s = D.statues.find(k => k.id === 'sejong'); x = s.x; z = s.z; y = 2.92;
  box(Z, x, 0, z, 3.4, .4, 2.8, GRD); box(Z, x, .4, z, 3.0, 2.3, 2.4, GRL); box(Z, x, 2.7, z, 3.2, .22, 2.6, GR);
  [1.15, 1.95].forEach(h => box(Z, x, h, z, 3.03, .04, 2.43, GRD)); box(Z, x, 1.05, z + 1.22, 1.9, .9, .05, GDD);            // 돌 이음매, 앞면 글자판(글자 없음)
  box(Z, x, y, z - .15, 1.75, .95, 1.3, GDD); box(Z, x, y + .95, z - .72, 1.75, 1.3, .2, GDD); [-.82, .82].forEach(d => box(Z, x + d, y + .95, z - .2, .14, .42, 1.1, GDD));   // 어좌
  box(Z, x, y + .95, z + .2, 1.5, .5, 1.3, GD); box(Z, x, y, z + .62, 1.56, 1.0, .5, GD); [-.4, .4].forEach(d => box(Z, x + d, y, z + .96, .34, .2, .32, GDD));              // 무릎, 옷자락, 신
  cyl(Z, x, y + 1.4, z - .2, .66, 1.3, GD, 10, .8); ball(Z, x, y + 2.62, z - .2, .84, .3, .5, GD); box(Z, x, y + 1.85, z + .33, .52, .56, .06, GDL);                          // 몸, 어깨, 가슴 장식
  cyl(Z, x, y + 1.55, z - .2, .7, .14, GDD, 10);                                                                                                                         // 허리띠
  put(Z, gBox(), GD, x - .8, y + 2.05, z + .16, .3, .3, .95, 0, -.5); ball(Z, x - .8, y + 2.34, z + .64, .17, .17, .17, GDL);                                               // 살짝 든 오른팔
  put(Z, gBox(), GD, x + .8, y + 1.86, z + .12, .3, .3, .9, 0, .45); ball(Z, x + .72, y + 1.62, z + .56, .16, .14, .16, GDL);                                               // 무릎에 얹은 왼팔
  put(Z, gBox(), GDL, x + .56, y + 1.6, z + .7, .66, .06, .46, 0, .25); put(Z, gBox(), GDD, x + .56, y + 1.63, z + .7, .03, .05, .46, 0, .25);                              // 펼친 책
  cyl(Z, x, y + 2.85, z - .2, .2, .16, GD, 8); ball(Z, x, y + 3.3, z - .2, .33, .36, .33, GDL); box(Z, x, y + 2.96, z + .1, .2, .3, .06, GDD);                                // 목, 얼굴, 수염
  box(Z, x, y + 3.5, z - .2, .64, .2, .6, GDD); box(Z, x, y + 3.66, z - .38, .52, .3, .3, GDD); [-.17, .17].forEach(d => box(Z, x + d, y + 3.92, z - .5, .16, .17, .06, GDD));   // 익선관(뒤가 솟고 작은 뿔 둘)
}
function pine(zn, x, z, s) {
  s = s || 1; if (!indoorZone(zn)) shade(x + .15 * s, z + .15 * s, 2.3 * s, 2.3 * s);
  /* Kenney 침엽수(CC0): 키 3.6, 폭은 예전 원뿔만큼 넓힌다. 자리마다 돌리고 키를 조금 바꾼다 */
  const j = hash01(x, z), h = 3.6 * s * (.92 + j * .16);
  if (prop(zn, 'conifer', { T: C.trunk, L: C.pine }, x, 0, z, h * 1.35, h, h * 1.35, j * Math.PI * 2)) return;
  cyl(zn, x, 0, z, .12 * s, 1.3 * s, C.trunk, 8);
  cyl(zn, x, 1.1 * s, z, 1.05 * s, 1.7 * s, C.pine, 8, .05); cyl(zn, x, 2.2 * s, z, .78 * s, 1.4 * s, C.pine, 8, .05);
}
/* 화분(KayKit bush, CC0): 높이 h */
function potProp(zn, x, z, h, ry) { const k = (h || 1.35) / .38; return prop(zn, 'pot', { P: 0x9c6b4a, L: C.leafD }, x, 0, z, k, k, k, ry === undefined ? hash01(x, z) * 6.28 : ry); }
function bldg(zn, x, z, ...r) { if (!OFF.x && !OFF.z && !indoorZone(zn) && HG.cullOldBox && HG.cullOldBox(x - r[0] / 2, z - r[1] / 2, x + r[0] / 2, z + r[1] / 2)) { if (!culled(x, z)) HG.cullOldBoxHits.push([zn, x, z].concat(r.slice(0, 3))); return; } const PM = HG.plazaMap, own = PM && PM.lit && PM.anchor == null && PM.inX(x + OFF.x), ea = PM && PM.eaOn && PM.eaAnc == null && PM.inEA(x + OFF.x, z + OFF.z); if (own) PM.at(z + OFF.z); if (ea) PM.eaAnc = PM.eaF(x + OFF.x) - x - OFF.x; try { return bldg_0(zn, x, z, ...r); } finally { if (own) PM.at(null); if (ea) PM.eaAnc = null; } }
function bldg_0(zn, x, z, w, d, h, col) {
  box(zn, x, 0, z, w, h, d, col);
  const win = DETAIL.on ? WINC : C.glassD;
  for (let y = 2.4; y < h - 1.4; y += 2.6) box(zn, x, y, z, w + .05, 1.2, d + .05, win);
  Zb(zn).winc = true;
  if (!DETAIL.on) return;
  box(zn, x, 0, z, w + .08, .42, d + .08, new THREE.Color(col).multiplyScalar(.78).getHex());   // 밑돌: 길과 벽 사이 짙은 띠
  box(zn, x, h - .02, z, w + .24, .2, d + .24, new THREE.Color(col).lerp(new THREE.Color(0x353a38), .45).getHex());   // 옥상 난간 머리
}
function wallRun(zn, x1, x2, z) {
  const len = Math.abs(x2 - x1), cx = (x1 + x2) / 2;
  box(zn, cx, 0, z, len, .8, 1.0, C.wallBase); box(zn, cx, .8, z, len, 2.1, .8, C.wall);
  ridge(zn, cx, 2.9, z, len, .55, 1.5, .98, C.tile);
}
/* 서 있는 사람 모양(상인·수문장). 움직이지 않는 장면 소품 */
function figure(zn, x, z, top, hat, apron) {
  cyl(zn, x, 0, z, .2, .5, 0x4a4f57, 10, .85); cyl(zn, x, .45, z, .21, .42, top, 10, .8);
  if (apron) box(zn, x, .36, z, .3, .42, .36, apron);
  ball(zn, x, 1.05, z, .25, .24, .245, C.skin); ball(zn, x, 1.13, z, .262, .2, .258, hat);
}
/* 행각(궁궐 회랑) */
function corridor(zn, cx, cz, len, alongZ) {
  const w = alongZ ? 2.4 : len, d = alongZ ? len : 2.4;
  box(zn, cx, 0, cz, w + .3, .45, d + .3, C.stoneD); box(zn, cx, .45, cz, w, 2.0, d, C.redL);
  box(zn, cx, 2.45, cz, w + .1, .25, d + .1, C.green);
  ridge(zn, cx, 2.7, cz, len + .4, 1.15, 3.6, .97, C.tile, alongZ ? Math.PI / 2 : 0);
}
function infoPost(zn, x, z) {
  box(zn, x - .25, 0, z, .06, .7, .06, C.woodD); box(zn, x + .25, 0, z, .06, .7, .06, C.woodD);
  put(zn, gBox(), C.woodD, x, .78, z, .74, .05, .5, 0, .55); put(zn, gBox(), C.ivory, x, .805, z + .012, .64, .02, .4, 0, .55);
}

/* ---------- 차도와 횡단보도(바닥에 얇게 깐다) ---------- */
function roadBand(zn, cx, cz, w, d, axis) {
  box(zn, cx, 0, cz, w, .006, d, 0x6f716c);
  const along = axis === 'z';
  for (let t = -(along ? d : w) / 2 + 1.5; t < (along ? d : w) / 2 - 1; t += 3.2)
    box(zn, along ? cx : cx + t, 0, along ? cz + t : cz, along ? .12 : 1.6, .009, along ? 1.6 : .12, 0xe9e2cf);
}
/* 횡단보도: axis 'x'면 x 방향으로 놓인 길을 건너는 줄무늬(줄은 z 방향으로 길다) */
function zebra(zn, cx, cz, w, d, axis) {
  const n = Math.floor((axis === 'x' ? w : d) / .9);
  for (let i = 0; i < n; i++) { const t = -((n - 1) * .9) / 2 + i * .9;
    if (axis === 'x') box(zn, cx + t, 0, cz, .5, .011, d, 0xf3efe4); else box(zn, cx, 0, cz + t, w, .011, .5, 0xf3efe4); }
}
/* ---------- 장면 ---------- */
function build(scene) {
  const RM = !!(D.realMap && D.realMap.on);   // 실측 지도 미리보기: 가상 가게 이름은 길 안내판에서 뺀다
  const LK = RM && D.realMap.links;            // 막혀 있던 길 끝을 잇는 판(town27.js가 새 길을 짓는다)
  const out = { arches: [] };
  /* 바탕 땅 */
  { const co = HG.cullOld; HG.cullOld = null; box('base', -60, -.6, 30, 560, .57, 580, C.base); HG.cullOld = co; }   // 바탕 땅은 실측 서촌 가리기(cullOld)에 걸리지 않게(가운데가 옛 구역이라 통째로 빠져 밤에 길 밖이 하늘색으로 비었다). 광장 실측으로 남쪽(덕수궁)까지 넓힘

  /* 먼 산: 북악산(북쪽), 인왕산(서쪽) */
  const FZ = LK ? -150 : 0;   // 새 길(청와대로)이 산자락에 묻히지 않게 북쪽으로 민다
  put('far', gCyl(16, .06), 0x8ea79b, 18, LK ? 44 : 32, -215 + FZ, 115, LK ? 88 : 64, 100);
  put('far', gCyl(14, .1), 0x9db2a6, -105, LK ? 30 : 21, -230 + FZ, 120, LK ? 60 : 42, 90);
  put('far', gCyl(14, .1), 0xa3b7ab, 140, LK ? 27 : 19, -240 + FZ, 120, LK ? 54 : 38, 90);
  const FX = LK ? LK.shift.dx : 0;   // 인왕산 배경도 계곡 묶음과 같이 서쪽으로
  put('far', gCyl(16, .08), 0x97ada2, -352 + FX, 29, -75, 110, 58, 120);
  put('far', gCyl(14, .12), 0xa5b9ae, -275, 18, 60, 100, 36, 110);
  put('far', gCyl(10, .2), 0xc3cbc0, -272 + FX, LK ? 24 : 50, -70, 26, LK ? 18 : 16, 30);   // 실측 판: 산자락에 얹는다(공중에 뜨지 않게)

  HG.plazaMap && (HG.plazaMap.lit = true);   // 아래 광장 그림은 숫자를 직접 적었다: 실제 거리로 옮겨 그린다
  /* ===== 광화문광장 ===== */
  signScene = ZSCENE.plaza ? 'gw' : null;
  box('plaza', 0, -.2, 36.65, 18.4, .2, 56.7, C.stone);
  for (let z = 10; z <= 64; z += 3.8) box('plaza', 0, 0, z, 18.4, .012, .07, C.stoneD);
  [-4.6, 4.6].forEach(x => box('plaza', x, 0, 36.65, .07, .012, 56.7, C.stoneD));
  [-1, 1].forEach(s => {
    box('plaza', s * 11.4, -.2, 36.65, 4.4, .26, 56.7, C.grass);
    for (let z = 11; z <= 63; z += 6.6) if (!(s < 0 && z < 22) && !D.seats.some(b => b.kind === 'bench' && !b.inner && b.x * s > 0 && Math.abs(b.z - (HG.plazaMap ? HG.plazaMap.mapZ(z) : z)) < 7)) tree('plaza', s * 11.7, z);
    [14, 36].forEach(z => streetLamp('plaza', s * 9.45, z, -s, 0, 3.9, .16));
  });
  HG.plazaMap && (HG.plazaMap.lit = false); statues(); HG.plazaMap && (HG.plazaMap.lit = true);   // 동상은 데이터 자리(이미 옮김)
  /* 광장 가장자리 산책길: 잔디 띠에 낮은 조명, 꽃 화단, 쉼터 벤치를 줄지어 둔다. 광장 가운데는 비워 둔다 */
  [-1, 1].forEach(k => {
    for (let z = 11.7; z <= 51.5; z += 4.4) { cyl('plaza', k * 9.28, 0, z, .07, .62, 0x3a3f47, 8); cyl('glow', k * 9.28, .62, z, .1, .16, 0xffe3a6, 8); }
    for (let z = 14.3; z <= 50; z += 6.6) {
      if (k < 0 && z < 22) continue; if (D.seats.some(b => b.kind === 'bench' && !b.inner && b.x * k > 0 && Math.abs(b.z - (HG.plazaMap ? HG.plazaMap.mapZ(z) : z)) < 3)) continue;
      HG.plazaMap && HG.plazaMap.at(z); box('plaza', k * 10.5, 0, z, 1.5, .34, 2.4, 0x8a7f6c); box('plaza', k * 10.5, .34, z, 1.36, .06, 2.26, 0x5a4a38);
      [-.75, -.25, .25, .75].forEach((d, i) => { ball('plaza', k * 10.5 - .3, .52, z + d, .26, .2, .26, i % 2 ? 0x6f9a5a : 0x5c8750); ball('plaza', k * 10.5 + .3, .5, z + d + .2, .22, .18, .22, i % 2 ? 0xd97a8c : 0xf0d27a); }); HG.plazaMap && HG.plazaMap.at(null);
    }
    [k < 0 ? 40.6 : 45.5].forEach(z => {   // 장식 벤치(앉는 벤치는 D.seats)
      HG.plazaMap && HG.plazaMap.at(z); box('plaza', k * 12.6, .3, z, .5, .08, 1.7, C.wood); box('plaza', k * 12.87, .38, z, .07, .46, 1.7, C.wood); [-.7, .7].forEach(dz => box('plaza', k * 12.6, 0, z + dz, .44, .3, .08, 0x4a4f57)); HG.plazaMap && HG.plazaMap.at(null);
    });
  });
  /* 세종대로: 광장은 길 서쪽에 붙어 있고 차도는 광장 동쪽으로만 지난다(2022년 이후 실제 배치). 건물은 차도 건너편 */
  roadBand('plaza', 18, 31, 8.4, 70, 'z');
  bldg('plaza', 31, 15, 13, 12, 22, 0xd6d2c8); bldg('plaza', 32, 30, 14, 13, 30, 0xc9cfd3); bldg('plaza', 31, 46, 12, 12, 18, 0xd9d0bf); if (!(LK && LK.kyobo)) bldg('plaza', 31, 60, 12, 12, 24, 0xcdd3d6);   // 실측 판에서는 이 모퉁이가 교보생명빌딩(town30)
  bldg('plaza', -22.5, 60, 12, 12, 20, 0xd8d1c2);
  /* 광장 남쪽 끝: 세종로 사거리(청계광장 쪽) 횡단보도까지 */
  roadBand('plaza', 3, 69.5, 52, 6, 'x'); zebra('plaza', -2.6, 69.5, 4.4, 6, 'z');
  bldg('plaza', -22.5, 17, 13, 12, 26, 0xcdd3d6); bldg('plaza', -23.5, 33, 14, 14, 20, 0xd8d1c2); bldg('plaza', -22.5, 48, 12, 10, 28, 0xc6ccd0);
  HG.plazaMap && (HG.plazaMap.lit = false);
  /* 광장 벤치 */
  D.seats.filter(s => s.kind === 'bench' && !s.custom && !s.own && !s.drawn).forEach(s => {
    shade(s.x, s.z, 1.2, 2.3);
    const back = s.h > 0 ? -1 : 1;
    box('plaza', s.x, .3, s.z, .5, .08, 1.7, C.wood); box('plaza', s.x + back * .27, .38, s.z, .07, .46, 1.7, C.wood);
    [-.7, .7].forEach(dz => box('plaza', s.x, 0, s.z + dz, .44, .3, .08, 0x4a4f57));
  });

  /* ===== 광화문 ===== */
  const gz = -9, gf = gz + 3.5;
  /* 12-11 대표 '이거 왜 이래 화면이': 가운데 홍예를 밝은 원판으로 막아 그려 가까이서 둥근 회색 덩어리로 보였다.
     축대를 가운데 굴(폭 3.6, 높이 4.7, 반원 머리)만 비워 쌓아 궁 안쪽이 들여다보이게 하고, 앞면에 돌 쌓은 줄눈을 넣는다 */
  const AW = 3.6, AH = 4.7, AR = AW / 2, AY = AH - AR, SX = 0xcfc7b5, JN = 0xb3ab99;
  box('gate', -(13.5 + AR) / 2, 0, gz, 13.5 - AR, 6.2, 7, SX); box('gate', (13.5 + AR) / 2, 0, gz, 13.5 - AR, 6.2, 7, SX);
  box('gate', 0, AH, gz, AW + .02, 6.2 - AH, 7, SX);
  for (let i = 0, n = 12; i < n; i++) { const y0 = AY + i * AR / n, y1 = AY + (i + 1) * AR / n, hw = Math.sqrt(Math.max(0, AR * AR - (y1 - AY) * (y1 - AY))), fw = AR - hw;
    if (fw > .005) [-1, 1].forEach(k => box('gate', k * (AR - fw / 2), y0, gz, fw + .01, y1 - y0 + .005, 7, SX)); }
  box('gate', 0, -.19, gz, AW, .2, 7.2, C.stoneL);   // 굴 바닥
  for (let r = 0, y = .62; y < 6.1; y += .62, r++) {   // 돌 줄눈(앞면)
    [-1, 1].forEach(k => box('gate', k * (13.5 + AR + .3) / 2, y, gf + .01, 13.5 - AR - .3, .04, .03, JN));
    for (let x = -13.2 + (r % 2) * .7; x < 13.3; x += 1.4) { const yb = y - .62; if (Math.abs(x) < AR + .15 && yb < AH) continue; box('gate', x, yb + .02, gf + .01, .04, .58, .03, JN); } }
  function archDoor(x, w, h, open) {
    if (open) { const ry = h - w / 2; for (let a = 0; a <= 12; a++) { const t = Math.PI * a / 12; box('gate', x + Math.cos(t) * (w / 2 + .12), ry + Math.sin(t) * (w / 2 + .12) - .1, gf + .02, .22, .22, .06, 0xe2dbc8); } return; }   // 홍예 테두리 돌
    const col = open ? 0xe9e2cf : 0x3a2f2a;
    box('gate', x, 0, gf + .02, w, h - w / 2, .1, col);
    put('gate', gCyl(20, 1), col, x, h - w / 2, gf + .02, w / 2, .1, w / 2, 0, Math.PI / 2);
    if (!open) { box('gate', x, 0, gf + .08, w * .86, h - w / 2 - .1, .05, C.redD); box('gate', x, 0, gf + .11, .05, h - w / 2 - .1, .02, 0x4a1c16); }
    else box('gate', x, 0, gf + .05, w * .8, .03, 1.4, C.stoneL);
  }
  archDoor(0, 3.6, 4.7, true); archDoor(-7.4, 2.8, 3.9, false); archDoor(7.4, 2.8, 3.9, false);
  box('gate', 0, 6.2, gz, 27, .75, 7.2, 0xd7d0be);
  box('gate', 0, 6.95, gz, 21, 2.0, 4.6, C.red); box('gate', 0, 8.55, gz, 21.2, .4, 4.8, C.green);
  for (let x = -10; x <= 10; x += 2.5) cyl('gate', x, 6.95, gz + 2.35, .16, 2.0, C.redD, 8);
  for (let x = -8.75; x <= 9; x += 2.5) box('gate', x, 7.3, gz + 2.32, 1.9, 1.1, .04, 0xc7774f);
  box('gate', 0, 8.9, gz, 26.8, .1, 9.9, C.cap); hip('gate', 0, 8.95, gz, 26.5, 1.3, 9.6, .62, C.tile);
  box('gate', 0, 10.2, gz, 16, 1.5, 3.6, C.red); box('gate', 0, 11.5, gz, 16.2, .35, 3.8, C.green);
  box('gate', 0, 11.8, gz, 21.8, .1, 8.5, C.cap); ridge('gate', 0, 11.85, gz, 21.5, 2.3, 8.2, .6, C.tile);
  box('gate', 0, 14.1, gz, 13.2, .28, .5, C.cap); [-6.7, 6.7].forEach(x => box('gate', x, 14.1, gz, .5, .62, .5, C.tileL));
  sign(scene, '光化門', 0, 10.95, gz + 1.86, 'S', { w: 2.7, h: 1.1, bg: 0x1d1a18, fg: 0xe9c46a, border: true });
  /* 월대와 해태, 수문장 */
  box('gate', 0, -.2, -3.9, 17.2, .2, 5.2, C.stoneL);
  /* 월대: 가운데 어도(임금의 길)는 조금 밝은 돌, 양옆에는 낮은 돌난간, 남쪽 끝에는 낮은 턱 */
  box('gate', 0, 0, -3.9, 3.4, .014, 5.2, 0xefe9da); [-1.7, 1.7].forEach(x => box('gate', x, 0, -3.9, .09, .02, 5.2, C.stoneD));
  box('gate', 0, 0, -1.22, 17.5, .1, .28, C.stoneD); [-5.6, 5.6].forEach(x => box('gate', x, 0, -1.0, 5.8, .05, .3, C.stone));
  [-1, 1].forEach(s => {
    box('gate', s * 8.55, 0, -3.95, .3, .16, 5.0, C.stoneD); box('gate', s * 8.55, .62, -3.95, .16, .12, 5.0, C.stone);
    for (let z = -6.3; z <= -1.5; z += 1.2) { box('gate', s * 8.55, .16, z, .24, .62, .24, C.stoneL); ball('gate', s * 8.55, .86, z, .15, .13, .15, C.stoneL); }
    for (let z = -5.7; z <= -2.0; z += 1.2) box('gate', s * 8.55, .3, z, .1, .2, .7, C.stoneD);
  });
  /* 돌 해치 한 쌍: 월대 앞 좌우에서 남쪽을 본다. 웅크린 몸, 곧게 디딘 앞발, 두꺼운 목과 갈기, 비늘 */
  D.haechi.forEach(h => haechi('gate', h.x, h.z));
  /* 관람 입구 세움 간판 */
  box('gate', -2.95, 0, -5.0, .06, 1.25, .06, C.woodD);
  sign(scene, '관람 입구', -2.95, 1.5, -4.98, 'S', { w: 1.2, h: .44, bg: 0x2f4b6e, fg: 0xfff3d6, border: true });
  /* 궁궐 담 */
  const WEL = D.realMap && D.realMap.on && D.realMap.links && D.realMap.links.wall && D.realMap.links.wall.eastLine;   // 실제 동쪽 담(east-real.js): 남쪽 담은 x 27에서 꺾인다
  wallRun('gate', 13.5, WEL ? WEL[0][0] + .4 : 48, -7); wallRun('st1', -42, -13.5, -7);
  for (let x = 17; x <= (WEL ? 23 : 47); x += 6) ball('gate', x, 3.9, -11, 2.4, 1.9, 2.2, x % 12 ? C.leaf : C.pine);
  for (let x = -39; x <= -16; x += 5.5) ball('st1', x, 3.9, -11, 2.4, 1.9, 2.2, (x | 0) % 2 ? C.leafD : C.pine);
  /* 길 안내판 */
  cyl('gate', -7.6, 0, -1.75, .05, 2.3, 0x4a4f57, 8);
  sign(scene, '← 서촌 · 통인시장', -7.6, 2.05, -1.72, 'S', { w: 2.5, h: .5, bg: 0x2f4b6e, fg: 0xfff3d6 });
  /* 동쪽 끝은 화분으로 막음 */
  /* 동쪽(율곡로 → 동십자각 → 안국역)은 열어 둔다. 예전에 막아 두던 화분은 뺐다 */

  signScene = null;
  /* ===== 경복궁 앞 큰길 ===== */
  box('st1', -14.9, -.2, 3.5, 50.2, .2, 9.6, 0xd2ccbe);
  box('st1', -24.3, -.2, -3.9, 31.4, .26, 5.2, C.grass);
  box('gate', 26.3, -.2, -3.9, 35.4, .26, 5.2, C.grass);
  box('st1', -24.6, -.2, 10.6, 30.8, .24, 4.6, 0xbfb8a8);
  /* 사직로·율곡로 차도(가운데)와 보도(양옆). 광장 북쪽 끝 ↔ 월대, 경복궁역 앞은 횡단보도로 건넌다 */
  roadBand('st1', -30.6, 3.5, 79.2, 4.4, 'x'); { const yE = (D.realMap && D.realMap.on && D.realMap.east && D.realMap.east.yulBar) ? D.realMap.east.yulEnd : 150; roadBand('east', (9 + yE) / 2, 3.5, yE - 9, 4.4, 'x'); }   // 12-10: 안국 쪽 굽은 율곡로는 선분 길(town40)
  zebra('st1', 0, 3.5, 4.4, 4.6, 'x'); zebra('st2', -56.5, 3.5, 4.0, 4.6, 'x');
  for (let x = -38; x <= -14; x += 6) pine('st1', x, -3.9);
  for (let x = 15; x <= 40; x += 6) pine('gate', x, -3.9);
  bldg('st1', -35.5, 15.4, 9, 12, 15, 0xd3ccbd);
  /* 서쪽 모퉁이 각루 */
  box('st2', -44.6, 0, -6.4, 5, 3.4, 5, 0xcfc7b5); box('st2', -44.6, 3.4, -6.4, 3.6, 1.5, 3.6, C.red);
  box('st2', -44.6, 4.9, -6.4, 3.8, .3, 3.8, C.green); hip('st2', -44.6, 5.2, -6.4, 6.2, 1.7, 6.2, .1, C.tile);

  /* ===== 경복궁역·한복 골목 ===== */
  box('st2', -55.3, -.2, 3.5, 30.6, .2, 9.6, 0xcbc3b4);
  box('st2', -50.4, -.2, -4.2, 20.8, .22, 5.8, 0xbfb8a8); box('st2', -55.3, -.2, 10.9, 30.6, .22, 5.2, 0xbfb8a8);
  bldg('st2', -64.3, 16.6, 13.4, 5, 7.5, 0xd3ccbd);   // 앞줄은 운동화 매장 세 곳(shops)이 선다
  /* 지하철 출구는 town26.js(계단·덮개·번호판) */

  /* ===== 세종마을 음식문화거리 ===== */
  box('st3', -87.7, -.2, 3.5, 34.2, .2, 9.6, 0xcdbfa9);
  box('st3', -87.7, -.2, -4.2, 34.2, .22, 5.8, 0xbfb8a8); box('st3', -87.7, -.2, 10.9, 34.2, .22, 5.2, 0xbfb8a8);
  for (let x = -102; x <= -74; x += 4) box('st3', x, 0, 3.5, .06, .012, 9.6, 0xbfae95);
  /* ===== 음식문화거리 서쪽 끝 → 필운대로(북) → 옥인길(서) → 서촌 안쪽 골목 끝의 한옥 ===== */
  const Wz = 'west', planter = (x, z) => { shade(x, z, 1.1, 1.1); if (potProp(Wz, x, z, 1.4)) return; cyl(Wz, x, 0, z, .42, .55, 0x9c6b4a, 10, 1.15); ball(Wz, x, .95, z, .55, .5, .55, C.leafD); };
  box(Wz, -109, -.2, 3.5, 8.6, .2, 9.6, 0xcdbfa9); box(Wz, -109, -.2, -4.2, 8.6, .22, 5.8, 0xbfb8a8); box(Wz, -109, -.2, 10.9, 8.6, .22, 5.2, 0xbfb8a8);
  bldg(Wz, -109, 12.4, 8.4, 6.6, 4.6, 0xdcd2c0);
  box(Wz, -115.9, -.2, -26.5, 6.6, .2, 70, 0xc9c4b8); for (let z = 2; z >= -56; z -= 4) box(Wz, -115.9, 0, z, .1, .012, 1.5, C.cap);
  [-118, -115.9, -113.8].forEach(x => planter(x, 8.7)); bldg(Wz, -116, 13.6, 8, 8, 5.5, 0xcfd3d6);
  if (LK) bldg(Wz, -109.05, -22.6, 6.9, 31, 4.6, 0xe2d8c4); else bldg(Wz, -108.2, -22.6, 8.6, 31, 4.6, 0xe2d8c4);   // 실측 판: 동쪽 옆으로 체부동 골목 [-49.3, -40.7].forEach(z => box(Wz, -112.3, 0, z, .5, 3.2, 3.6, C.wall));   // 가운데는 통인시장 서쪽 입구(필운대로 쪽) bldg(Wz, -107, -56.6, 11, 9, 4.2, 0xd3cbbb);
  bldg(Wz, -123.8, -10, 9, 36, 5.6, 0xd8cfbf); bldg(Wz, -123.8, -41.6, 9, 26.8, 4.4, 0xe6dcc6);
  [-6, -18, -34, -46].forEach((z, i) => { put(Wz, gBox(), [C.o3, C.o1, C.o4, C.o2][i], -119.05, 2.35, z, .8, .05, 2.6, 0, 0, -.3); box(Wz, -119.38, .7, z, .05, 1.3, 2.2, C.glass); });
  [-10, -30, -50].forEach(z => [-112.75, -119.05].forEach(x => streetLamp(Wz, x, z, x > -115.9 ? -1 : 1, 0, 3.7)));
  box(Wz, -115.9, 3.95, -14.4, 5.4, .08, .08, 0x4a4f57); sign(scene, RM ? '↑ 옥인길 · 수성동계곡' : '↑ 옥인길 · 서촌 마루 · 수성동계곡', -115.9, 3.6, -14.36, 'S', { w: 4.6, h: .5, bg: 0x2f4b6e, fg: 0xfff3d6 });
  box(Wz, -116.2, 3.95, -53.4, 5.4, .08, .08, 0x4a4f57); sign(scene, RM ? '← 옥인길 · 수성동계곡' : '← 옥인길 · 서촌 마루 · 수성동계곡', -116.2, 3.6, -53.36, 'S', { w: 4.6, h: .5, bg: 0x2f5d50, fg: 0xfff3d6 });
  bldg(Wz, -121, -66.2, 16.4, 9.2, 5.2, 0xdcd2c0);
  /* 옥인길: 낮은 담과 한옥 지붕 */
  box(Wz, -132.5, -.2, -58.2, 39.6, .2, 6.1, 0xcfc6b4);
  box(Wz, -135.8, 0, -55, 32.6, 1.5, .3, C.wall); box(Wz, -135.8, 1.5, -55, 32.8, .14, .5, C.tile);
  [-126, -137, -147].forEach(x => { box(Wz, x, 0, -50.4, 8, 2.0, 6, C.plaster); ridge(Wz, x, 2.0, -50.4, 9, 1.0, 7, .8, C.tile); });
  box(Wz, -142.8, 0, -61.45, 18.6, 1.7, .3, C.wall); box(Wz, -142.8, 1.7, -61.45, 18.8, .14, .5, C.tile);
  [-139, -148].forEach(x => { box(Wz, x, 0, -66.4, 7.4, 2.2, 6, C.plaster); ridge(Wz, x, 2.2, -66.4, 8.4, 1.1, 7, .8, C.tile); });
  arch('archMaru', -127.4, -61, -55.4, 3.5, RM ? '↑ 수성동계곡 · 인왕산' : '오른쪽 골목 끝 → ' + D.partners.maru.signName, 0x5f3f2b, 0xfff3d6, .6);
  /* ===== 수성동계곡 입구와 인왕산 길: 계곡 → 숲길 → 성곽 → 정상 (거리는 줄이고 방향만 실제처럼) ===== */
  if (LK) { OFF.x = LK.shift.dx; OFF.z = LK.shift.dz || 0; }   // 계곡 · 인왕산 묶음을 통째로 서쪽으로(옥인길이 실제 비율만큼 길어진다)
  const M = 'mt', MG = 'mtg', dirt = 0xcbb894, grn = 0x8fb07a, grnD = 0x7da06c, rock = 0xb9b3a6;
  const pineY = (x, y, z, s) => { cyl(M, x, y, z, .14 * s, 1.1 * s, C.trunk, 6); cyl(M, x, y + 1.0 * s, z, 1.0 * s, 1.6 * s, C.pine, 8, .08); cyl(M, x, y + 2.0 * s, z, .72 * s, 1.4 * s, C.pine, 8, .06); };
  box(MG, -157, -.2, -58.2, 10.6, .2, 6.2, 0xd3ccbc); box(MG, -166, -.25, -58, 30, .2, 26, grn);
  cyl(M, -151.6, 0, -61.3, .06, 2.9, 0x4a4f57, 8); sign(scene, '수성동계곡 · 인왕산 가는 길', -151.52, 2.5, -61.3, 'E', { w: 2.6, h: .42, bg: 0x2f5d50, fg: 0xfff3d6 });
  box(MG, -167, -.2, -58, 10.4, .21, 4.4, dirt);
  box(MG, -172, -.15, -52.6, 26, .2, 2.6, C.water); [[-168, -53.2], [-173.5, -52.2], [-178, -53], [-163, -52.4]].forEach(a => ball(MG, a[0], .05, a[1], .5, .3, .4, rock));
  [-173.2, -174, -174.8].forEach(x => box(MG, x, .02, -58, .6, .1, 3.6, rock));
  /* 비탈 세 개와 쉬는 자리 두 곳. 비탈 아래는 초록 언덕으로 채운다 */
  put(MG, gBox(), dirt, -179, 3 - .23, -58, 15.25, .5, 4.4, 0, 0, -.4049); put(MG, gBox(), grnD, -179.6, 3 - 5.3, -58, 17, 9, 15, 0, 0, -.4049);
  box(MG, -188, 0, -58, 4.4, 6, 4.4, dirt); box(MG, -190, 0, -59, 13, 5.8, 15, grn);
  put(MG, gBox(), dirt, -188, 10 - .23, -72, 4.4, .5, 25.3, 0, .3218); put(MG, gBox(), grnD, -188.6, 10 - 6.1, -72, 15, 10.6, 27, 0, .3218);
  box(MG, -188, 0, -86, 4.4, 14, 4.4, dirt); box(MG, -190, 0, -88, 14, 13.8, 13, grn);
  put(MG, gBox(), dirt, -202, 20 - .22, -86, 26.85, .5, 4.4, 0, 0, -.4636); put(MG, gBox(), grnD, -202.6, 20 - 7.8, -86, 29, 13, 15, 0, 0, -.4636);
  for (let i = 0; i < 12; i++) { const x = -191 - i * 2, y = 14 + (i + .5) * 1.0; box(M, x, y - 1.2, -88.8, 2.06, 2.5, .7, 0xcfc8b6); if (i % 2 === 0) box(M, x, y + 1.3, -88.8, .9, .45, .7, 0xcfc8b6); }
  /* 정상 */
  box(MG, -221, 0, -86, 14.6, 26, 14.6, rock); box(MG, -222, 0, -86, 24, 23.6, 24, grn); box(MG, -221, 25.98, -86, 13.6, .03, 13.6, 0xc9c2b1);
  ball(M, -226.6, 26.5, -81.2, 1.3, 1.0, 1.1, 0xa9a396); ball(M, -225.4, 26.3, -80.4, .7, .6, .7, 0xb9b3a6);
  sign(scene, '인왕산 정상 · 338m', -226.4, 28.1, -80.0, 'S', { w: 2.2, h: .44, bg: 0xf4ecd8, fg: 0x3b2a20, border: true });
  for (let z = -92.4; z <= -79.4; z += 2.6) cyl(M, -213.95, 26, z, .05, .9, 0x5f3f2b, 6); [-89.9, -81.9].forEach(z => box(M, -213.95, 26.8, z, .06, .06, 5.4, 0x5f3f2b));   // 가운데(등산로가 닿는 곳)는 난간을 터서 드나든다(2026-12-12 충돌 점검)
  box(M, -215.3, 26.3, -86.05, .5, .08, 3.4, C.wood); [-87.5, -86.05, -84.6].forEach(z => box(M, -215.3, 26, z, .44, .3, .08, 0x4a4f57));
  /* 게임 속 쉼터 편의점과 온수기 */
  OFF.x = 0; OFF.z = 0;   // 편의점 자리(data peakShop)는 이미 옮겨 둔 값
  const PS = D.peakShop;
  box(M, PS.x, 26, PS.z - .9, 3.0, 2.3, 1.6, 0xf2e3c2); box(M, PS.x, 26.9, PS.z - .12, 2.6, .06, .5, C.wood); put(M, gBox(), 0x2f7d6b, PS.x, 28.3, PS.z + .1, 3.3, .06, 1.4, 0, .28);
  [0xc8553d, 0xe2b33c, 0x3f6aa8, 0xc8553d].forEach((c, i) => cyl(M, PS.x - .9 + i * .6, 26.96, PS.z - .12, .12, .22, c, 10, 1.15));
  sign(scene, PS.name, PS.x, 28.75, PS.z + .82, 'S', { w: 2.9, h: .4, bg: 0x2f7d6b, fg: 0xffffff }); sign(scene, '게임 속 가게 · 실제 정상에는 매점이 없어요', PS.x, 26.55, PS.z - .06, 'S', { w: 2.8, h: .3, bg: 0xf4ecd8, fg: 0x3b2a20 });
  box(M, PS.water.x, 26, PS.water.z - .5, .6, 1.3, .5, C.steel); box(M, PS.water.x, 26.75, PS.water.z - .22, .12, .1, .1, 0xc8322a); box(M, PS.water.x, 26.4, PS.water.z - .24, .5, .04, .2, 0x4a4f57);
  if (LK) { OFF.x = LK.shift.dx; OFF.z = LK.shift.dz || 0; }
  [[-181, 2.2, -63.4, 1.2], [-177, .6, -63, 1], [-184, 5, -52.5, 1.1], [-193.5, 6, -66, 1.3], [-193.8, 9, -76, 1.2], [-182.6, 6, -70, 1.1], [-182.4, 9.5, -80, 1], [-196, 14, -92.5, 1.2], [-205, 17, -80.6, 1.1], [-210, 21, -91.6, 1], [-230, 23.6, -78, 1.2], [-231, 23.6, -92, 1.3], [-170, 0, -64, 1.3], [-164, 0, -66, 1.1], [-160, 0, -50, 1.2]].forEach(a => pineY(a[0], a[1], a[2], a[3]));
  OFF.x = 0; OFF.z = 0;

  /* ===== 강아지런 길: 율곡로와 경복궁 동쪽(삼청로·삼청동·북촌·인사동 쪽). 한옥 지붕은 낮게 ===== */
  const E = 'east', hanokB = (x, z, w, d) => { box(E, x, 0, z, w, 2.0, d, C.plaster); ridge(E, x, 2.0, z, w + .8, .9, d + .8, .8, C.tile); };
  D.walk.filter(r => r.id === 'yul' || /^d[A-Z]{2}$/.test(r.id)).forEach(r => box(E, (r.x1 + r.x2) / 2, -.2, (r.z1 + r.z2) / 2, r.x2 - r.x1 + .4, r.id === 'yul' ? .2 : .205, r.z2 - r.z1 + .4, r.id === 'yul' ? 0xc9c4b8 : 0xd3ccbc));
  box(E, 104.5, -.25, -12, 111, .2, 74, 0xbfb8a8);   // 12-10 안국 · 북촌 실제 거리(east-real.js)로 동쪽 160까지
  { const yE = (D.realMap && D.realMap.on && D.realMap.east && D.realMap.east.yulBar) ? D.realMap.east.yulEnd - 2 : 148; for (let x = 14; x <= yE; x += 6) box(E, x, 0, 3.5, 2.2, .012, .12, C.cap); }
  const WEL2 = D.realMap && D.realMap.on && D.realMap.links && D.realMap.links.wall && D.realMap.links.wall.eastLine, DX = WEL2 ? 35.6 : 48.6, DZ = WEL2 ? -3.4 : -6.4;
  if (!WEL2) { box(E, 49.3, 0, -20, .8, 2.9, 27, C.wall); box(E, 49.3, 2.9, -20, 1.3, .3, 27.2, C.tile); }
  box(E, DX, 0, DZ, 2.6, 3.2, 2.6, C.wall); hip(E, DX, 3.2, DZ, 4.2, 1.2, 4.2, .5, C.tile);   // 동십자각
  const EA = RM && D.realMap.east;   /* 실측 지도: 안국동사거리 둘레를 실제 배치로(열린송현녹지광장 자리는 비우고 건물은 길 바깥으로) */
  (EA ? EA.hanok : [[78, -19, 14, 13], [67, -15.5, 4, 8], [100, -29.5, 8, 4], [79, -37, 10, 6], [103.8, -13, 6, 12], [80, -3.4, 12, 3.4], [58, -9.5, 2.6, 12], [70, -38, 30, 6], [116, -28, 6, 20], [106, -6, 8, 8]]).forEach(a => hanokB(a[0], a[1], a[2], a[3]));
  (EA ? EA.bldgs : [[40, 14.5, 16, 10, 12, 0xd6d2c8], [58, 14.5, 10, 10, 9, 0xd9d0bf], [78.6, 12.6, 9, 6.2, 12, 0xc9cfd3], [97, 14.5, 9, 10, 14, 0xc9cfd3]]).forEach(a => bldg(E, a[0], a[1], a[2], a[3], a[4], a[5]));   // 사이로 우정국로가 남쪽 조계사로 내려간다
  (EA ? EA.trees : [[57.6, -25, .9], [92, -47, 1], [112.5, -40, 1.1], [45, -2.6, .9], [75, -2.6, .8], [84, -24, .8]]).forEach(a => tree(E, a[0], a[1], a[2]));
  (EA ? [] : [[54, 3.6, -17.3, '삼청로'], [70, 3.4, -27.3, '삼청동'], [96, 3.4, -31.3, '북촌'], [98, 3.6, -19.3, '북촌로']]).forEach(a => { box(E, a[0], 3.75, a[2] - .06, 2.4, .08, .08, 0x4a4f57); cyl(E, a[0] - 1.25, 0, a[2] - .06, .05, 3.8, 0x4a4f57, 8); sign(scene, a[3], a[0], a[1], a[2], 'S', { w: 2.0, h: .46, bg: 0x2f4b6e, fg: 0xfff3d6 }); });
  /* 광장 빵 수레 */
  const BC = D.breadCart; if (!BC.hidden) { box('plaza', BC.x, 0, BC.z, 1.9, .8, .9, 0x8a5a33); box('plaza', BC.x, .8, BC.z, 2.0, .05, 1.0, 0xf2e3c2); [-.7, .7].forEach(k => cyl('plaza', BC.x + k, .1, BC.z + .5, .22, .06, 0x3a2a22, 12)); put('plaza', gBox(), 0xc98a3a, BC.x, 2.0, BC.z + .1, 2.3, .05, 1.4, 0, .22); [-.9, .9].forEach(k => box('plaza', BC.x + k, .85, BC.z - .4, .05, 1.15, .05, 0x5f3f2b));
  [0, 1, 2].forEach(i => box('plaza', BC.x - .6 + i * .3, .85, BC.z, .22, .16, .2, 0xe6c58a)); [0, 1].forEach(i => ball('plaza', BC.x + .45 + i * .26, .93, BC.z, .11, .07, .07, 0xd9963a));
  sign(scene, BC.name, BC.x, 2.42, BC.z + .78, 'S', { w: 1.8, h: .36, bg: 0x8a5a33, fg: 0xfff3d6 }); }   // 2026-12-10 대표: 빵수레 뺌(data.breadCart.hidden)

  /* 서촌 안쪽 골목과 대문 */
  box(Wz, -131.5, -.2, -66.6, 3.7, .2, 11.4, 0xd3ccbc);
  [-133.5, -129.5].forEach(x => { box(Wz, x, 0, -67, .3, 1.8, 11.2, C.wall); box(Wz, x, 1.8, -67, .5, .14, 11.4, C.tile); });
  [-64, -68.5].forEach(z => planter(-130.3, z));
  if (!LK) { box(Wz, -131.5, 0, -73, 4.4, 2.3, .3, C.wall); box(Wz, -131.5, 0, -72.8, 1.7, 2.0, .12, C.woodD); [-.42, .42].forEach(k => box(Wz, -131.5 + k, .1, -72.72, .78, 1.8, .05, 0x7a4f33));
  ridge(Wz, -131.5, 2.3, -72.9, 3.2, .7, 1.6, .8, C.tile); } ridge(Wz, -131.5, 2.6, -78.4, 11, 1.6, 6.5, .8, C.tile); box(Wz, -131.5, 0, -78.4, 9.6, 2.6, 5.4, C.plaster);
  if (!RM) sign(scene, D.partners.maru.signName, -131.5, 2.62, -72.0, 'S', { w: 1.5, h: .38, bg: 0x3b2a20, fg: 0xf1d9a0, border: true });
  function arch(zn, x, zA, zB, h, text, bg, fg, sh) {
    box(zn, x, 0, zA, .36, h, .36, bg); box(zn, x, 0, zB, .36, h, .36, bg);
    box(zn, x, h, (zA + zB) / 2, .42, .36, zB - zA + .9, bg);
    box(zn, x, h + .36, (zA + zB) / 2, .3, sh + .16, zB - zA - .6, bg);
    out.arches.push({ x: x + OFF.x, z: (zA + zB) / 2 + OFF.z, zn: zn, sign: sign(scene, text, x + .16, h + .44 + sh / 2, (zA + zB) / 2, 'E', { w: zB - zA - .9, h: sh, bg: bg, fg: fg }) });
  }
  arch('archF', -70.9, -1.5, 8.5, 5.9, '세종마을 음식문화거리', 0x7b2d22, 0xfff3d6, .95);
  arch('archJ', -58.8, -1.5, 8.5, 5.0, '오른쪽 자하문로 → 통인시장 · 대림미술관', 0x2f4b6e, 0xfff3d6, .8);
  /* 큰길에 서 있는 가로등(카메라가 지나는 범위 밖) */
  for (let x = -20; x >= -94; x -= 12) [-1.55, 8.55].forEach(z => { if (z < 0 && x < -60 && x > -72) return; streetLamp(x > -40 ? 'st1' : x > -70.6 ? 'st2' : 'st3', x, z, 0, z < 3.5 ? 1 : -1, 3.7); });

  /* ===== 경복궁역 모퉁이: 갈림길 안내, 2번 출구 안내소와 해치 길잡이 ===== */
  const K = D.kiosk;
  box('jaha', K.x, 0, K.z, 1.1, 2.15, 1.1, 0x2f4b6e); box('jaha', K.x + .56, 1.0, K.z, .04, .7, .8, C.warm); box('jaha', K.x, 2.15, K.z, 1.3, .1, 1.3, 0x23364f);
  sign(scene, '2번 출구 · 안내소', K.x + .6, 2.62, K.z, 'E', { w: 1.5, h: .4, bg: 0xf08a24, fg: 0xffffff });
  /* 가상의 작은 해치 길잡이 */
  box('jaha', K.x + .15, 0, K.z + 1.2, .5, .22, .5, C.stoneD); ball('jaha', K.x + .15, .47, K.z + 1.2, .22, .22, .26, 0x8fc0c9); ball('jaha', K.x + .22, .78, K.z + 1.2, .2, .19, .2, 0x8fc0c9);
  ball('jaha', K.x + .22, .98, K.z + 1.2, .05, .08, .05, 0xf1d98a); ball('jaha', K.x + .39, .8, K.z + 1.12, .03, .035, .02, 0x2b2320); ball('jaha', K.x + .39, .8, K.z + 1.28, .03, .035, .02, 0x2b2320); box('jaha', K.x + .2, .62, K.z + 1.2, .34, .06, .34, 0xc8553d);
  cyl('jaha', -60.5, 0, -1.55, .05, 3.5, 0x4a4f57, 8);
  sign(scene, '→ 통인시장 · 대림미술관', -60.42, 3.3, -1.55, 'E', { w: 2.7, h: .42, bg: 0x2f4b6e, fg: 0xfff3d6 });
  sign(scene, '↑ 세종마을 음식문화거리', -60.42, 2.82, -1.55, 'E', { w: 2.7, h: .42, bg: 0x7b2d22, fg: 0xfff3d6 });

  /* ===== 자하문로: 역 모퉁이에서 북쪽으로. 오른쪽(동) 통의동, 왼쪽(서) 통인시장 ===== */
  box('jaha', -65.7, -.2, -26.7, 9.8, .2, 50.8, 0xc9c4b8);
  for (let z = -8; z >= -50; z -= 4) box('jaha', -65.7, 0, z, .12, .012, 1.6, C.cap);
  for (let i = 0; i < 6; i++) box('jaha', -69.3 + i * 1.45, 0, -2.6, .8, .012, 1.9, C.cap);
  [-12, -30, -48].forEach(z => [-60.75, -70.65].forEach(x => streetLamp('jaha', x, z, x > -65.7 ? -1 : 1, 0, 3.7)));
  /* 서쪽 집들(시장 앞까지) */
  bldg('jaha', -75.6, -19.7, 9.6, 6.0, 5.2, 0xe2d8c4); bldg('jaha', -75.6, -9.6, 9.6, 4.6, 5.2, 0xe2d8c4);   // 사이가 자하문로5길(토속촌 삼계탕 골목)
  box('jaha', -75.3, -.2, -14.1, 10.2, .21, 3.4, 0xd3ccbc); bldg('jaha', -75.6, -31, 9.6, 15.4, 6.4, 0xd3cbbb); bldg('jaha', -75.6, -55, 9.6, 7, 5.5, 0xdcd2c0);
  [-12, -18, -27, -34].forEach((z, i) => { put('jaha', gBox(), [C.o1, C.o4, C.o2, C.o3][i], -70.45, 2.35, z, .8, .05, 2.6, 0, 0, -.3); box('jaha', -70.78, .7, z, .05, 1.3, 2.2, C.glass); });
  /* 길 위로 내민 방향 간판(북쪽을 보고 걷는 사람이 읽는다) */
  box('jaha', -61.7, 3.95, -19.4, 2.4, .08, .08, 0x4a4f57); sign(scene, '자하문로4길 · 대림미술관 →', -61.75, 3.6, -19.36, 'S', { w: 2.2, h: .5, bg: 0x2a2018, fg: 0xf4ecd8 });
  box('jaha', -69.8, 3.95, -40.6, 2.4, .08, .08, 0x4a4f57); sign(scene, '← 통인시장', -69.75, 3.6, -40.56, 'S', { w: 2.2, h: .5, bg: 0x2f5d50, fg: 0xfff3d6 });
  /* 북쪽 끝은 막아 둔다 */
  if (!LK) {
  [-69.3, -67.4, -65.5, -63.6, -61.9].forEach(x => { cyl('jaha', x, 0, -52.5, .42, .55, 0x9c6b4a, 10, 1.15); ball('jaha', x, .95, -52.5, .55, .5, .55, C.leafD); });
  sign(scene, '청운효자동 방향 · 준비 중', -65.7, 1.9, -53.1, 'S', { w: 3.4, h: .46, bg: 0xf4ecd8, fg: 0x4a3a2c, border: true });
  bldg('jaha', -65.7, -60.5, 13, 9, 9.5, 0xcfd3d6);
  }

  /* ===== 통의동: 자하문로4길 골목과 전시관 ===== */
  const T = 'tong';
  box(T, -55.9, 0, -11.6, 9.4, 3.0, 7.6, 0xe9e6df); box(T, -55.9, 3.0, -11.6, 9.6, .25, 7.8, 0x8f8a80);   // 사직로 북쪽 모퉁이(3번 출구 옆): 낮은 상가 건물(다이소 경복궁역점)   // 골목 남쪽은 낮은 한옥: 카메라가 넘겨다본다
  box(T, -55.9, -.2, -17.6, 9.4, .23, 4.0, C.grass); box(T, -55.9, 0, -19.55, 9.4, .5, .3, C.wall); box(T, -55.9, .5, -19.55, 9.6, .1, .42, C.stoneD);
  box(T, -56.3, -.2, -22, 10, .2, 4.8, 0xcfc6b4);
  if (!LK) { [-23.4, -22, -20.6].forEach(z => { cyl(T, -51.0, 0, z, .36, .5, 0x9c6b4a, 10, 1.15); ball(T, -51.0, .85, z, .45, .42, .45, C.leafD); });
  sign(scene, '효자로 방향 · 준비 중', -52.5, 1.5, -24.5, 'S', { w: 1.7, h: .34, bg: 0xf4ecd8, fg: 0x4a3a2c }); }
  /* 전시관(협업 전 이름은 설정에서) */
  const GS = D.interiors.gallery.street;
  box(T, -55.75, 0, -28.9, 8.5, 5.6, 8.6, 0xe9e6df); box(T, -55.75, 5.6, -28.9, 8.7, .25, 8.8, 0x3a3f47);
  box(T, GS.x, 0, -24.56, 1.05, 2.0, .08, 0x3a3f47); box(T, GS.x, .12, -24.52, .86, 1.75, .04, C.glass); box(T, GS.x, 0, -24.25, 1.0, .02, .6, 0x3a3f47);
  box(T, -58.7, 1.0, -24.56, 1.5, 3.4, .06, C.glass); box(T, -53.2, 1.0, -24.56, 2.0, 3.4, .06, 0xf1d98a);
  sign(scene, D.partners.gallery.signName, GS.x, 4.75, -24.52, 'S', { w: 4.6, h: .62, bg: 0xe9e6df, fg: 0x2a2018 });
  if (!(D.realMap && D.realMap.on)) { sign(scene, D.partners.gallery.show, -53.2, 3.2, -24.5, 'S', { w: 1.9, h: .3, bg: 0x2a2018, fg: 0xf4ecd8 }); sign(scene, '무료 전시', -53.2, 2.85, -24.5, 'S', { w: 1.0, h: .26, bg: 0xf4ecd8, fg: 0x2a2018 }); }
  else sign(scene, '자하문로4길 21 · 전시 일정은 공식 안내 확인', -53.2, 3.0, -24.5, 'S', { w: 2.4, h: .28, bg: 0xf4ecd8, fg: 0x2a2018 });
  bldg(T, -55.9, -42.6, 9.4, 18.4, 6.2, 0xd8cfbf);
  /* 효자로와 경복궁 서쪽 담 */
  box(T, -49.6, -.2, -28, 3.0, .19, 46, 0xc9c4b8); box(T, -47.6, 0, -24.5, .8, 2.9, 31, C.wall); box(T, -47.6, 2.9, -24.5, 1.3, .3, 31.2, C.tile);

  D.shops.forEach(s => shop(scene, s));

  /* ===== 통인시장 =====  아래 좌표는 시장 안 기준. OFF로 자하문로 서쪽 자리에 통째로 옮겨 짓는다 */
  signScene = ZSCENE.mk ? 'mk' : null;
  const MX = D.market.dx, MZ = D.market.dz, loc = o => Object.assign({}, o, { x: o.x - MX, z: o.z === undefined ? undefined : o.z - MZ });
  OFF.x = MX; OFF.z = MZ;
  box('mk', -113.5, -.2, 3.5, 30, .2, 11.4, 0xc2b9a8);
  box('mk', -113.5, 0, 3.5, 30, .012, 1.2, 0xcfc6b4);
  box('mk', -99.1, 0, -.95, .8, 4.6, 3.1, 0xb9694f); box('mk', -99.1, 0, 7.95, .8, 4.6, 3.1, 0xb9694f);
  arch('archM', -98.9, .8, 6.2, 5.6, '통인시장', 0x2f5d50, 0xfff3d6, 1.4);
  box('mk', -113.5, 0, -2.5, 30, 4.6, .6, 0xe7dcc6); box('mk', -113.5, 0, 9.5, 30, 4.6, .6, 0xe7dcc6);
  const shut = [0xd98f6a, 0x8fb0a6, 0xe2c27a, 0xa9b8c9, 0xcfa3a3, 0xb5c48f];
  for (let i = 0; i < 10; i++) { const x = -100.5 - i * 3; box('mk', x, 0, -2.18, 2.6, 2.5, .08, shut[i % 6]); box('mk', x - 1.2, 0, 9.18, 2.6, 2.5, .08, shut[(i + 3) % 6]); }
  /* 반투명 아케이드 지붕과 뼈대 */
  const roofG = new THREE.BufferGeometry();
  roofG.setAttribute('position', new THREE.Float32BufferAttribute([
    -128.5, 5.4, -2.5, -98.6, 5.4, -2.5, -98.6, 7.2, 3.5, -128.5, 5.4, -2.5, -98.6, 7.2, 3.5, -128.5, 7.2, 3.5,
    -128.5, 7.2, 3.5, -98.6, 7.2, 3.5, -98.6, 5.4, 9.5, -128.5, 7.2, 3.5, -98.6, 5.4, 9.5, -128.5, 5.4, 9.5], 3));
  const roof = new THREE.Mesh(roofG, new THREE.MeshBasicMaterial({ color: PAL.hanji !== undefined ? PAL.hanji : 0xfbf6ea, transparent: true, opacity: .4, side: THREE.DoubleSide, depthWrite: false }));
  roof.renderOrder = 2; roof.position.set(MX, 0, MZ); scene.add(roof);
  const bunt = [C.o1, C.o2, C.o3, C.ivory, C.o4];
  for (let x = -100; x >= -128; x -= 4) {
    put('mk', gBox(), 0x2f5d50, x, 6.3, .5, .12, .12, 6.3, 0, -.291); put('mk', gBox(), 0x2f5d50, x, 6.3, 6.5, .12, .12, 6.3, 0, .291);
    ball('glow', x - 1, 6.85, 3.5, .1, .1, .1, 0xffe7a8); ball('glow', x - 3, 6.85, 3.5, .1, .1, .1, 0xffe7a8);
  }
  box('mk', -113.5, 7.12, 3.5, 30, .12, .12, 0x2f5d50);
  /* 반찬 좌판과 도시락판 좌판 */
  const awnC = [[C.o1, C.ivory], [C.o2, C.ivory], [C.o3, C.ivory]];
  D.banchan.forEach((b, i) => stall(scene, loc(b), awnC[i % 3]));
  stall(scene, { x: D.trayStand.x - MX, side: D.trayStand.side, name: '빈 도시락판', noPan: true }, [0x2f5d50, C.ivory]);
  sign(scene, '반찬 세 가지 한 판 ' + D.lunch.price + '냥', D.trayStand.x - MX + 1.56, 3.85, .9, 'E', { w: 2.5, h: .46, bg: 0x2f5d50, fg: 0xfff3d6 });
  /* 구경거리 좌판 */
  /* 시장 가게(가상 간판). 열린 곳은 닭강정 포장, 나머지는 준비 중 */
  D.marketShops.forEach(m => {
    if (m.stall) { const b = loc(D.banchan.find(k => k.id === m.stall)); box('mk', b.x + 1.43, 3.2, b.side === 'N' ? 1.0 : 6.0, .07, .44, 2.02, C.woodD); sign(scene, m.signName, b.x + 1.47, 3.42, b.side === 'N' ? 1.0 : 6.0, 'E', { w: 1.9, h: .36, bg: 0x7b2d22, fg: 0xfff3d6 }); return; }
    const x = m.x - MX, N = m.side === 'N', zc = N ? .5 : 6.5;
    if (m.open && m.takeout) {   /* 포장 가게: 가게 이름과 파는 것을 한지 차림표 한 장에 크게(입구에서 읽히게). 값은 게임 화폐(냥) */
      stall(scene, { id: m.id, x: x, side: m.side, noPan: true }, [0xd9482f, C.ivory]);
      box('mk', x + 1.43, 2.55, N ? 1.0 : 6.0, .08, 1.12, 2.5, C.woodD);
      sign(scene, '', x + 1.48, 3.11, N ? 1.0 : 6.0, 'E', { w: 2.36, h: 1.0, bg: PAL.hanji, fg: PAL.ink, titleFg: PAL.dancheong, border: true, lines: [m.signName, m.item + ' 포장 ' + m.price + '냥'] });
    } else {
    stall(scene, { id: m.id, x: x, side: m.side, name: m.signName, noPan: true }, m.open ? [0xd9482f, C.ivory] : [0x8f9aa6, C.ivory]);
    box('mk', x + 1.43, 3.2, N ? 1.0 : 6.0, .07, .44, 2.02, C.woodD);
    sign(scene, m.open ? m.item + ' 포장 ' + m.price + '냥' : m.item + ' · 준비 중', x + 1.47, 3.42, N ? 1.0 : 6.0, 'E', { w: 1.9, h: .36, bg: m.open ? 0x2f5d50 : 0xf4ecd8, fg: m.open ? 0xfff3d6 : 0x4a3a2c });
    }
    if (m.id === 'chicken') { [0, 1, 2].forEach(i => { box('mk', x + .62 + (i % 2) * .2, .62, zc + (N ? -.1 : .1) + (i > 1 ? .16 : 0), .15, .19, .1, 0xe2c79a); box('mk', x + .62 + (i % 2) * .2, .69, zc + (N ? -.1 : .1) + (i > 1 ? .16 : 0) + (N ? .052 : -.052), .1, .06, .006, 0xd9482f); });
      box('mk', x - .25, .62, zc + (N ? .12 : -.12), .9, .06, .6, C.steel); for (let i = 0; i < 14; i++) ball('mk', x - .58 + (i % 5) * .165, .7 + (i > 9 ? .07 : 0), zc + (N ? .12 : -.12) - .18 + Math.floor(i / 5) * .16, .075, .06, .075, i % 3 ? 0x9c4a1f : 0xb5612a); }
    else if (m.id === 'mandu') [0, .5].forEach(k => { cyl('mk', x - .5 + k, .62, zc, .24, .16, 0xc9a26a, 12); for (let i = 0; i < 5; i++) ball('mk', x - .5 + k + Math.cos(i * 1.26) * .12, .8, zc + Math.sin(i * 1.26) * .12, .06, .05, .06, 0xf4ecd8); });
    else for (let i = 0; i < 8; i++) box('mk', x - .7 + (i % 4) * .36, .62 + Math.floor(i / 4) * .1, zc + (i % 2) * .16 - .08, .3, .09, .14, i % 2 ? 0xd9b46a : 0xc98f4a);
  });

  /* 시장 나무 의자(D.seats의 mb1): 등받이가 있는 긴 의자와 작은 나무 탁자. 닭강정 가게 맞은편에서 가게 쪽을 본다 */
  D.seats.filter(k => k.own).forEach(k0 => { const k = loc(k0), x = k.x, z = k.z;
    box('mk', x, .34, z, 1.7, .07, .5, C.woodL); [-.55, 0, .55].forEach(dx => box('mk', x + dx, .345, z, .5, .07, .5, dx ? C.wood : C.woodL));
    box('mk', x, .5, z - .27, 1.7, .1, .06, C.wood); box('mk', x, .72, z - .27, 1.7, .1, .06, C.wood); [-.8, .8].forEach(dx => { box('mk', x + dx, 0, z - .27, .07, .86, .07, C.woodD); box('mk', x + dx, 0, z + .2, .07, .34, .07, C.woodD); box('mk', x + dx, .5, z - .03, .06, .05, .5, C.woodD); });
    shade(x, z, 2.3, 1.2);
    cyl('mk', x + 1.22, 0, z + .05, .05, .42, C.woodD, 8); cyl('mk', x + 1.22, .42, z + .05, .3, .05, C.woodL, 14); shade(x + 1.22, z + .05, .9, .9);
    cyl('mk', x + 1.16, .47, z + .02, .05, .09, 0xf4ecd8, 10); box('mk', x + 1.32, .47, z + .1, .12, .012, .12, 0xf1e6cf);   // 탁자 위 종이컵과 휴지
  });

  /* ===== 공동 식탁 마당 ===== */
  box('court', -133.95, -.2, 3.5, 10.9, .2, 11.8, 0xd3bd98);
  box('court', -133.95, 0, -2.7, 10.9, 4.6, .6, 0xe7dcc6); box('court', -133.95, 0, 9.7, 10.9, 4.6, .6, 0xe7dcc6);
  /* 서쪽 벽: 실제 통인시장은 서쪽 끝이 필운대로6길로 이어져 필운대로로 나간다(OSM 자하문로15길 ↔ 필운대로6길). 가운데(z 2.6~4.4)에 문을 낸다(2026-12-12) */
  box('court', -139.7, 0, -.2, .6, 5.2, 5.6, 0xf0e4c8); box('court', -139.7, 0, 7.2, .6, 5.2, 5.6, 0xf0e4c8); box('court', -139.7, 2.3, 3.5, .6, 2.9, 1.8, 0xf0e4c8);
  box('court', -139.38, 0, -.05, .04, 1.1, 5.3, 0x2f5d50); box('court', -139.38, 0, 7.05, .04, 1.1, 5.3, 0x2f5d50);
  [2.55, 4.45].forEach(z => box('court', -139.7, 0, z, .7, 2.35, .12, C.woodD));   // 문설주
  sign(scene, '공동 식탁', -139.36, 3.55, 3.5, 'E', { w: 4.6, h: 1.05, bg: 0xf0e4c8, fg: 0x7b2d22 });
  sign(scene, '빈자리에 편하게 앉으세요', -139.36, 2.6, 3.5, 'E', { w: 4.6, h: .42, bg: 0xf0e4c8, fg: 0x5f3f2b });
  box('court', -136.3, .56, 3.5, 1.2, .07, 8.6, 0xb98a5a);
  [-.4, 3.5, 7.4].forEach(z => [-.45, .45].forEach(dx => box('court', -136.3 + dx, 0, z, .09, .56, .09, C.woodD)));
  const stoolC = [C.o3, C.o1, C.o4, C.o2];
  [1.4, 3.5, 5.6].forEach((z, i) => stool('court', D.npcSeat.x - MX, z, stoolC[i]));
  D.seats.filter(s => s.kind === 'table').forEach(s => stool('court', s.x - MX, s.z - MZ, s.color));
  D.seats.filter(s => s.kind === 'table').forEach(s => shade(s.x - MX, s.z - MZ, .75, .75)); [1.4, 3.5, 5.6].forEach(z => shade(D.npcSeat.x - MX, z, .75, .75)); shade(-136.3, 3.5, 2.2, 9.6);
  ball('court', -136.3, .76, 5.55, .13, .13, .13, 0xd9a441); cyl('court', -136.3, .63, 5.55, .1, .05, 0xd9a441, 10); put('court', gCyl(8, .6), 0xd9a441, -136.3, .8, 5.38, .03, .16, .03, 0, 1.0);
  cyl('court', -136.45, .63, 1.35, .05, .14, C.steel, 8); cyl('court', -136.3, .63, 1.5, .05, .1, C.steel, 8);
  box('court', -136.5, .63, 7.35, .14, .13, .24, C.wood);
  [[-138.6, -1.6], [-138.6, 8.6]].forEach(p => { cyl('court', p[0], 0, p[1], .4, .55, 0x9c6b4a, 10, 1.15); ball('court', p[0], 1.1, p[1], .6, .7, .6, C.leafD); });

  OFF.x = 0; OFF.z = 0;

  signScene = null;
  /* ===== 경복궁 안: 낮 고궁 산책 ===== */
  const P = 'pal';
  box(P, 0, -.2, -23.7, 25.2, .2, 21, C.sand); box(P, 0, -.2, -40.8, 25.2, .2, 7.6, C.sand); box(P, 0, -.2, -61.9, 33.2, .2, 24.6, C.sand);
  box(P, 0, -.3, -35.6, 27, .285, 2.6, C.water); box(P, 0, -.2, -34.25, 27, .23, .3, C.stoneD); box(P, 0, -.2, -36.95, 27, .23, .3, C.stoneD);
  box(P, 0, -.2, -35.6, 4.8, .2, 3.9, C.stoneL);
  [-1, 1].forEach(s => {
    box(P, s * 2.3, 0, -35.6, .14, .42, 3.9, C.stoneD); [-37.5, -33.7].forEach(z => box(P, s * 2.3, 0, z, .24, .62, .24, C.stoneD));
    [-33.95, -37.25].forEach(z => { ball(P, s * 4.3, .2, z, .36, .22, .2, 0xc9c2b1); ball(P, s * 4.62, .32, z, .16, .15, .15, 0xc9c2b1); });
    corridor(P, s * 13.7, -33.2, 22.6, true); corridor(P, s * 10.8, -47.2, 12.8, false);
    for (let i = 0; i < 12; i++) box(P, s * 3.0, 0, -54 - i * 1.5, .22, .42, .16, 0xcfc8b6);
  });
  corridor(P, 17.7, -62, 26, true); corridor(P, -17.7, -53, 8, true); corridor(P, -17.7, -71.7, 6.6, true);
  box(P, -17.7, 0, -60.3, 1.0, 1.5, 6.6, C.wall); box(P, -17.7, 1.5, -60.3, 1.3, .2, 6.8, C.tile);
  [[-29, 10], [-40.85, 7.3], [-62, 24.4]].forEach(a => { box(P, 0, 0, a[0], 4.2, .014, a[1], C.stoneL); box(P, 0, .014, a[0], 1.5, .012, a[1], 0xeee9dc); });
  box(P, 0, 0, -47.2, 4.2, .014, 5.6, C.stoneL);
  /* 근정문(지나갈 때 시야를 가리지 않게 따로 그린다) */
  const Gm = 'gjm';
  [-1, 1].forEach(s => { box(Gm, s * 3.5, 0, -47.2, 1.9, 3.6, 4.4, C.red); [-49.5, -44.9].forEach(z => { cyl(Gm, s * 2.35, 0, z, .2, 3.6, C.redD, 8); cyl(Gm, s * 4.55, 0, z, .2, 3.6, C.redD, 8); }); });
  box(Gm, 0, 3.6, -47.2, 9.6, .9, 5.2, C.red); box(Gm, 0, 4.5, -47.2, 9.8, .3, 5.4, C.green);
  box(Gm, 0, 4.78, -47.2, 12.4, .08, 8.2, C.cap); hip(Gm, 0, 4.8, -47.2, 12.2, 1.3, 8, .6, C.tile);
  box(Gm, 0, 6.1, -47.2, 7, 1.2, 3.4, C.red); box(Gm, 0, 7.3, -47.2, 7.2, .3, 3.6, C.green);
  ridge(Gm, 0, 7.6, -47.2, 10.4, 2.1, 6.8, .58, C.tile); box(Gm, 0, 9.65, -47.2, 5.8, .24, .45, C.cap);
  /* 근정전 */
  box(P, 0, 0, -86, 31, .9, 23, 0xd6d0c1); box(P, 0, .9, -86.5, 27, .8, 19, 0xdcd6c8);
  box(P, 0, 0, -74.25, 5, .3, .5, C.stoneL); box(P, 0, .3, -74.7, 5, .3, .5, C.stoneL); box(P, 0, .6, -75.15, 5, .3, .5, C.stoneL);
  box(P, 0, .9, -76.6, 5, .4, .5, C.stoneL); box(P, 0, 1.3, -76.95, 5, .4, .5, C.stoneL);
  for (let x = -15; x <= 15; x += 1.5) { if (Math.abs(x) > 2.6) box(P, x, .9, -74.7, .16, .55, .16, C.stoneD); if (Math.abs(x) > 2.6 && Math.abs(x) < 13.4) box(P, x, 1.7, -77.2, .16, .5, .16, C.stoneD); }
  box(P, 0, 1.7, -84.5, 19, 4.6, 10, C.red);
  for (let x = -9; x <= 9; x += 3) cyl(P, x, 1.7, -79.3, .26, 4.6, C.redD, 10);
  for (let x = -7.5; x <= 7.5; x += 3) box(P, x, 1.9, -79.46, 2.2, 3.0, .05, 0xc7774f);
  box(P, 0, 6.3, -84.5, 19.3, .5, 10.3, C.green); box(P, 0, 6.76, -84.5, 25.4, .1, 15.4, C.cap); hip(P, 0, 6.8, -84.5, 25, 1.8, 15, .6, C.tile);
  box(P, 0, 8.6, -84.5, 14.5, 2.0, 7, C.red); box(P, 0, 10.6, -84.5, 14.8, .4, 7.3, C.green);
  box(P, 0, 10.96, -84.5, 20.8, .1, 12.3, C.cap); ridge(P, 0, 11.0, -84.5, 20.5, 3.2, 12, .58, C.tile);
  box(P, 0, 14.15, -84.5, 12, .3, .55, C.cap); [-6.2, 6.2].forEach(x => box(P, x, 14.15, -84.5, .5, .65, .55, C.tileL));
  sign(scene, '勤政殿', 0, 9.6, -80.94, 'S', { w: 2.3, h: 1.0, bg: 0x1d1a18, fg: 0xe9c46a, border: true });
  /* 경회루 가는 길과 연못 */
  box(P, -24, -.2, -66.2, 15.6, .2, 4.2, 0xd3ccbc); box(P, -40.5, -.2, -65.5, 19.4, .2, 10.4, 0xd3ccbc);
  box(P, -34, -.2, -50.5, 30, .23, 19, C.grass); box(P, -23.75, -.2, -75.5, 11.5, .23, 9, C.grass);   /* 연못은 난간 바로 앞까지 물 */
  if (LK) box(P, -37.2, -.3, -96, 42.4, .285, 48, C.water); else box(P, -44, -.3, -96, 56, .285, 48, C.water);   // 실측 판: 서쪽 담(효자로) 안쪽까지만 box(P, -19.5, -.2, -96, 7, .24, 48, C.grass);
  box(P, -40.5, -.2, -71.75, 22, .26, .5, C.stoneD);
  box(P, -40.5, -.3, -92, 22, .55, 14, 0xd6d0c1); box(P, -26.3, -.3, -92, 6.6, .5, 1.6, C.stoneL);
  for (let ix = 0; ix < 7; ix++) for (let iz = 0; iz < 4; iz++) box(P, -49.5 + ix * 3, .25, -97 + iz * 3.33, .5, 3.0, .5, 0xcfc8b6);
  box(P, -40.5, 3.25, -92, 21, .35, 13, C.woodD);
  for (let ix = 0; ix < 7; ix++) { cyl(P, -49.5 + ix * 3, 3.6, -86, .2, 2.6, C.redD, 8); cyl(P, -49.5 + ix * 3, 3.6, -98, .2, 2.6, C.redD, 8); }
  [-93.9, -90.1].forEach(z => { cyl(P, -49.5, 3.6, z, .2, 2.6, C.redD, 8); cyl(P, -31.5, 3.6, z, .2, 2.6, C.redD, 8); });
  box(P, -40.5, 3.6, -85.6, 21, .5, .08, C.red); box(P, -40.5, 6.2, -92, 21.4, .45, 13.4, C.green);
  box(P, -40.5, 6.62, -92, 26.4, .1, 17.9, C.cap); ridge(P, -40.5, 6.65, -92, 26, 4.2, 17.5, .55, C.tile); box(P, -40.5, 10.85, -92, 14, .3, .55, C.cap);
  if (LK) { ball(P, -50, .3, -111, 3.2, .9, 2.4, C.grass); pine(P, -50.5, -111, 1.2); pine(P, -48.4, -110.2, .9); }   // 실측 판: 줄인 연못 안으로(연못 섬)
  else { ball(P, -62, .3, -104, 4, .9, 3, C.grass); pine(P, -62.5, -104, 1.2); pine(P, -60, -103, .9); }
  [[-54.5, -66], [-55, -60], [-27, -76.5], [-24.5, -58], [-53.5, LK ? -68.6 : -74]].forEach(a => tree(P, a[0], a[1], 1.1));
  (LK ? [[-56.6, -63.2], [-50.6, -61.6]] : [[-70, -74], [-74, -90]]).forEach(a => pine(P, a[0], a[1], 1.6));   // 동쪽 물가에 있던 소나무 둘은 물가길(town20)로 옮겼다
  [[20, -30], [22, -42], [-22, -30], [24, -70], [28, -86]].forEach(a => tree(P, a[0], a[1], 1.3));
  /* 안내판과 나가는 곳 */
  D.walkSpots.forEach(s => infoPost(P, s.x, s.z));
  cyl(P, 3.4, 0, -25.3, .05, 1.6, C.woodD, 8);
  sign(scene, '나가는 곳', 3.4, 1.75, -25.28, 'S', { w: 1.15, h: .36, bg: 0x2f4b6e, fg: 0xfff3d6, border: true });

  /* ---------- 배치를 메시로 ---------- */
  const lit = surfaceDetail(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const far = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false });
  const glow = new THREE.MeshBasicMaterial({ vertexColors: true });
  out.meshes = {};
  Object.keys(zones).forEach(n => {
    let mat = n === 'far' ? far : n === 'glow' ? glow : lit;
    if (n === 'gjm' || n.indexOf('arch') === 0 || n.indexOf('statue') === 0 || n === 'mk' || n === 'court') mat = surfaceDetail(new THREE.MeshLambertMaterial({ vertexColors: true }));   /* 동상은 밤에 따로 밝힌다 */
    const m = zones[n].mesh(mat); if (n === 'base' || n === 'far') m.frustumCulled = false;
    if (n === 'mtg') m.userData.noBody = true;   // 인왕산 비탈 · 언덕 채움 상자: 길(gy 비탈)이 상자 옆면을 스쳐 지나가므로 몸 충돌에서 뺀다(울타리 · 성곽 · 쉼터는 'mt'에 남아 막는다)
    scene.add(m); out.meshes[n] = m;
  });
  if (SH.length) {   /* 바닥 그림자 묶음 */
    shadowBlob(); const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), shadowMat, SH.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), v = new THREE.Vector3(), sc = new THREE.Vector3();
    SH.forEach((h, i) => { m4.compose(v.set(h[0], h[1], h[2]), q, sc.set(h[3], h[4], 1)); im.setMatrixAt(i, m4); }); im.frustumCulled = false; im.renderOrder = 1; scene.add(im); out.shadows = im;
  }
  out.verts = Object.keys(zones).reduce((a, n) => a + zones[n].p.length / 3, 0);

  /* 큰길 발자국 */
  const fp = [], gd = D.guide; let carry = 0, side = 1;
  for (let i = 0; i < gd.length - 1; i++) {
    const ax = gd[i][0], az = gd[i][1], bx = gd[i + 1][0], bz = gd[i + 1][1], L = Math.hypot(bx - ax, bz - az), h = Math.atan2(bx - ax, bz - az);
    for (let d = carry; d < L; d += 1.25) { const t = d / L; fp.push([ax + (bx - ax) * t + Math.cos(h) * .15 * side, az + (bz - az) * t - Math.sin(h) * .15 * side, h]); side = -side; carry = d + 1.25 - L; }
  }
  const fg = new THREE.CircleGeometry(1, 10);
  const fm = new THREE.InstancedMesh(fg, new THREE.MeshBasicMaterial({ color: 0x7d6549, transparent: true, opacity: .3, depthWrite: false }), fp.length);
  fp.forEach((f, i) => { _e.set(-Math.PI / 2, f[2], 0, 'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(f[0], .02, f[1]), _q, _s.set(.085, .15, 1)); fm.setMatrixAt(i, _m); });
  fm.frustumCulled = false; fm.renderOrder = 1; scene.add(fm);

  out.signs = signs; out.redrawSigns = () => signs.forEach(drawSign);
  return out;
}

function stool(zn, x, z, col) { cyl(zn, x, 0, z, .17, .34, col, 12, 1.12); cyl(zn, x, .34, z, .2, .03, col, 12); }

function produce(x, side, cols) {
  const N = side === 'N', zc = N ? .5 : 6.5, back = N ? -1 : 1;
  box('mk', x, 0, zc, 2.6, .5, 1.0, C.wood);
  cols.forEach((c, i) => {
    const cx = x - .85 + i * .85; box('mk', cx, .5, zc, .7, .16, .8, C.woodL);
    for (let k = 0; k < 6; k++) ball('mk', cx - .2 + (k % 3) * .2, .72 + (k > 2 ? .1 : 0), zc - .15 + (k % 2) * .3, .11, .1, .11, c);
  });
  awning(x, side, [0x4f8f5b, 0xf4ecd8]); figure('mk', x + .4, zc + back * .85, 0x7f8fa6, 0x5a4a42, 0xe9e2cf);
}
function awning(x, side, cols) {
  const N = side === 'N', zc = N ? -.35 : 7.35, tilt = N ? .19 : -.19;
  for (let i = 0; i < 6; i++) put('mk', gBox(), cols[i % 2], x - 1.25 + .5 * i, 3.3, zc, .5, .05, 2.15, 0, tilt);
  [-1.45, 1.45].forEach(dx => cyl('mk', x + dx, 0, N ? .72 : 6.28, .035, 3.1, C.steel, 6));
  /* 차양에 두께를: 앞 끝의 나무 테와 늘어진 천 자락, 차양 밑 알전구 */
  const ze = N ? .72 : 6.28; box('mk', x, 3.08, ze, 3.02, .07, .07, C.woodD);
  for (let i = 0; i < 6; i++) box('mk', x - 1.25 + .5 * i, 2.9, ze + (N ? .02 : -.02), .46, .18, .03, cols[(i + 1) % 2]);
  cyl('mk', x, 2.72, ze + (N ? -.5 : .5), .012, .4, 0x3a3f47, 5); ball('glow', x, 2.66, ze + (N ? -.5 : .5), .085, .1, .085, 0xffe2a0);
}
/* 반찬 좌판: 좌판·차양·상인까지. 접시와 집게는 game.js가 누를 수 있는 물건으로 올린다 */
function stall(scene, b, awn) {
  const N = b.side === 'N', zc = N ? .5 : 6.5, back = N ? -1 : 1;
  box('mk', b.x, 0, zc, 2.6, .56, 1.0, C.wood); box('mk', b.x, .56, zc, 2.7, .06, 1.1, C.woodL);
  box('mk', b.x, 0, zc + back * 1.2, 2.6, 1.5, .5, C.woodD);
  awning(b.x, b.side, awn);
  if (!(D.vendors || []).some(v => v.stall === b.id)) figure('mk', b.x + .75, zc + back * .7, awn[0], 0xf4ecd8, 0xe9e2cf);   // 움직이는 상인이 있는 좌판은 game.js가 세운다
  if (!b.noPan) { cyl('mk', b.x - .25, .62, zc + back * -.12, .47, .07, C.steel, 16); cyl('mk', b.x - .25, .66, zc + back * -.12, .43, .04, 0x8f9499, 16); }
  /* 좌판에 두께와 깊이를: 앞판 테두리, 뒤 선반과 그 위의 단지·상자, 옆 기둥판, 두께 있는 간판 */
  box('mk', b.x, .5, zc - back * .53, 2.7, .1, .05, C.woodD); box('mk', b.x, 0, zc - back * .5, 2.5, .08, .06, C.woodD);
  box('mk', b.x, 1.5, zc + back * 1.2, 2.72, .07, .62, C.woodL); box('mk', b.x, 2.2, zc + back * 1.32, 2.6, .06, .36, C.woodL); box('mk', b.x, 1.57, zc + back * 1.44, 2.6, .9, .05, 0xf1e6cf);
  [[-.95, 0xc8553d, .13], [-.6, 0xe9dcc0, .1], [-.2, 0x8fb0a6, .12], [.35, 0xd9a441, .1], [.8, 0x7b2d22, .13]].forEach((j, i) => { if (i % 2) box('mk', b.x + j[0], 1.57, zc + back * 1.18, .26, .2, .22, j[1]); else { cyl('mk', b.x + j[0], 1.57, zc + back * 1.18, j[2], .24, j[1], 10); cyl('mk', b.x + j[0], 1.81, zc + back * 1.18, j[2] * .8, .04, C.woodD, 10); } });
  [-.7, .1, .9].forEach((dx, i) => box('mk', b.x + dx, 2.26, zc + back * 1.3, .34, .22, .26, [0xe2c79a, 0xcfb283, 0xd9b46a][i]));
  [-1.33, 1.33].forEach(dx => box('mk', b.x + dx, 0, zc + back * .95, .06, 2.3, 1.0, C.woodD));
  shade(b.x, zc + back * .35, 3.5, 2.9);
  if (b.name) { const zs = N ? 1.0 : 6.0; box('mk', b.x + 1.43, 2.6, zs, .07, .5, 1.22, C.woodD); [-.45, .45].forEach(dz => cyl('mk', b.x + 1.43, 3.1, zs + dz, .012, .22, 0x3a3f47, 5)); sign(scene, b.name, b.x + 1.47, 2.85, zs, 'E', { w: 1.1, h: .42, bg: 0xf4ecd8, fg: 0x3b2a20, border: true }); }
}

/* 길가 가게 겉모습 */
function shop(scene, s) {
  if (s.partner) s.name = D.partners[s.partner].signName;   // 협업 가게 간판은 설정에서 가져온다
  const zn = s.zone, N = s.side === 'N', front = N ? -1.8 : 8.8, dir = N ? -1 : 1, o = -dir;
  const depth = 5, zc = front + dir * depth / 2, loft = s.style === 'loft', tent = s.style === 'tent', h = loft ? 5.4 : tent ? 2.5 : 3.1;
  box(zn, s.x, 0, zc, s.w, h, depth, s.wall);
  box(zn, s.x, 0, front + o * .03, s.w, .35, .06, s.trim);
  box(zn, s.x - s.w * .24, 0, front + o * .05, .95, 1.85, .08, s.trim);
  if (s.interior) {   // 열 수 있는 유리문과 발판
    box(zn, s.x - s.w * .24, .12, front + o * .09, .78, 1.6, .04, C.glass); box(zn, s.x - s.w * .24 + .3, .85, front + o * .12, .04, .3, .04, 0xe2b33c);
    box(zn, s.x - s.w * .24, 0, front + o * .42, .95, .02, .62, 0x8c2a22);
  }
  box(zn, s.x + s.w * .17, .7, front + o * .04, s.w * .42, 1.25, .06, s.trim); box(zn, s.x + s.w * .17, .78, front + o * .07, s.w * .42 - .16, 1.09, .04, tent ? C.warm : C.glass);
  box(zn, s.x, 2.2, front + o * .06, s.w * .92, .42, .1, s.sign[0]);
  if (s.style === 'hanok') {
    for (let i = 0; i <= 3; i++) box(zn, s.x - s.w / 2 + .15 + i * (s.w - .3) / 3, 0, front + o * .06, .2, h, .12, s.trim);
    box(zn, s.x, h - .25, front + o * .06, s.w, .25, .14, s.trim);
    ridge(zn, s.x, h, zc, s.w + 1.0, 1.35, depth + 1.2, .82, C.tile); box(zn, s.x, h + 1.32, zc, s.w * .8, .12, .3, C.cap);
  } else if (tent) {
    ridge(zn, s.x, h, zc, s.w + .5, 1.2, depth + .5, .7, 0xe2772f);
    for (let i = 0; i < 4; i++) box(zn, s.x - s.w / 2 + .5 + i * (s.w - 1) / 3, 0, front + o * .09, .5, h, .03, i % 2 ? 0xf4ecd8 : 0xe2772f);
    cyl(zn, s.x + 1.2, 0, front + o * .45, .32, .5, C.steel, 12); stool(zn, s.x + .6, front + o * .5, C.o1); stool(zn, s.x + 1.85, front + o * .5, C.o2);
  } else {
    box(zn, s.x, h, zc, s.w + .1, .3, depth + .1, s.trim);
    if (loft) {
      box(zn, s.x + s.w * .17, 3.2, front + o * .04, s.w * .5, 1.3, .06, s.trim); box(zn, s.x + s.w * .17, 3.28, front + o * .07, s.w * .5 - .16, 1.14, .04, C.warm);
      for (let i = 0; i < 6; i++) box(zn, s.x - s.w / 2 + .3 + i * .42, 0, front + o * .4, .42, .42 + i * .42, .7, 0xbdb5a6);
      box(zn, s.x - s.w * .1, 2.9, front + o * .05, .9, 1.7, .08, s.trim);
    }
  }
  if (s.blank) { if (s.awn) for (let i = 0; i < 6; i++) put(zn, gBox(), s.awn[i % 2], s.x - s.w * .42 + (i + .5) * s.w * .84 / 6, 2.02, front + o * .4, s.w * .84 / 6, .05, .85, 0, o * .32); return; }   // 실측 지도 미리보기에서 숨긴 가상 가게: 간판 없는 빈 가게
  if (s.awn) for (let i = 0; i < 6; i++) put(zn, gBox(), s.awn[i % 2], s.x - s.w * .42 + (i + .5) * s.w * .84 / 6, 2.02, front + o * .4, s.w * .84 / 6, .05, .85, 0, o * .32);
  if (s.deco === 'hanbok') [[0xe89aa8, 0xf4ecd8], [0x7fb8a4, 0xf1d98a], [0x34507a, 0xf4ecd8]].forEach((c, i) => {
    const x = s.x + s.w * .17 - .8 + i * .8, z = front + o * .38;
    cyl(zn, x, 0, z, .3, .75, c[0], 10, .3); box(zn, x, .72, z, .36, .26, .2, c[1]); ball(zn, x, 1.12, z, .13, .13, .13, 0xe9dcc6);
  });
  if (s.deco === 'chairs') { cyl(zn, s.x + 1.6, 0, front + o * .45, .3, .5, C.wood, 12); stool(zn, s.x + .9, front + o * .5, C.woodD); stool(zn, s.x + 2.3, front + o * .5, C.woodD); }
  if (s.deco === 'lantern') [-1, 1].forEach(k => { const x = s.x - s.w * .24 + k * .75, z = front + o * .3; ball(zn, x, 2.0, z, .17, .2, .17, 0xc8322a); cyl(zn, x, 2.18, z, .07, .05, 0xe2b33c, 8); cyl(zn, x, 1.77, z, .07, .05, 0xe2b33c, 8); });
  const n = Array.from(s.name.replace(/\s/g, '')).length, sh = .42 * n + .3, sx = s.x + s.w / 2 - .12, sz = front + o * .47;
  box(zn, sx - .03, 2.15 + sh, sz, .05, .05, .9, 0x4a4f57);
  sign(scene, s.name, sx, 2.25 + sh / 2, sz, 'E', { w: .74, h: sh, bg: s.sign[0], fg: s.sign[1], vertical: true, border: true });
  sign(scene, s.interior ? '이용 가능' : '준비 중', sx, 2.0, sz, 'E', s.interior ? { w: .76, h: .3, bg: 0x2f5d50, fg: 0xfff3d6 } : { w: .66, h: .3, bg: 0xf4ecd8, fg: 0x4a3a2c });
}

/* ---------- 아바타: 2.4등신, 닫힌 불투명 메시, 매트 재질 ---------- */
const mats = {};
const lam = col => { const c2 = recolor('part', col); return mats[c2] || (mats[c2] = new THREE.MeshLambertMaterial({ color: c2 })); };   // 따로 만든 물건(동상·사람 소품)도 같은 바꿈표
const uSph = new THREE.SphereGeometry(1, 18, 14), uSphLo = new THREE.SphereGeometry(1, 10, 8);
const uCyl = new THREE.CylinderGeometry(1, 1, 1, 12), uBox = new THREE.BoxGeometry(1, 1, 1);
const hairGeo = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, 1.78);
const mouthGeo = new THREE.TorusGeometry(.03, .007, 5, 10, Math.PI);
function part(parent, g, col, x, y, z, sx, sy, sz) {
  const m = new THREE.Mesh(g, lam(col)); m.position.set(x, y, z); m.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); parent.add(m); return m;
}
let shadowMat = null;
function shadowBlob() {
  if (!shadowMat) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(40,30,20,.5)'); g.addColorStop(1, 'rgba(40,30,20,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.78, .78), shadowMat); m.rotation.x = -Math.PI / 2; m.position.y = .025; m.renderOrder = 1; return m;
}
/* 아바타: 손바닥 크기 피규어 비율(약 2.4등신). 큰 둥근 머리, 통통한 볼, 앞뒤 두께가 있는 몸통, 짧은 팔다리, 둥근 손발.
   한복(collar가 있는 옷)은 아이보리 동정, 겹깃, 짧은 고름, 넓은 소매 끝동, 넉넉한 바지와 발목 대님까지 입체로 붙인다.
   뼈대(다리·팔·머리가 도는 자리)는 예전과 같아서 걷기·앉기·먹기 동작과 의자 높이가 그대로 맞는다 */
const skirtGeo = new THREE.CylinderGeometry(.62, 1, 1, 16), skirtHemGeo = new THREE.CylinderGeometry(.948, .981, 1, 16), hemGeo = new THREE.CylinderGeometry(.84, 1, 1, 16), sleeveGeo = new THREE.CylinderGeometry(.78, 1, 1, 12), legGeo = new THREE.CylinderGeometry(1, .86, 1, 12);
function buildAvatar(o) {
  const skin = o.skin || C.skin, root = new THREE.Group(), body = new THREE.Group(), K = 1.055;
  const shadow = shadowBlob(); root.add(shadow); root.add(body);
  part(body, uSph, o.pants, 0, .42, 0, .19, .14, .172);                         // 넉넉한 바지 윗부분
  part(body, uSph, o.top, 0, .58, 0, .202, .2, .182);                           // 저고리 몸통(앞뒤 두께)
  part(body, hemGeo, o.top, 0, .462, 0, .214, .1, .192);                        // 허리 아래로 살짝 퍼지는 저고리 단
  const cuff = o.collar || o.top, band = o.cuff || o.pants;
  const leg = sx => { const g = new THREE.Group(); g.position.set(sx * .09, .36, 0); body.add(g);
    part(g, legGeo, o.pants, 0, -.115, 0, .084, .21, .088); part(g, uSphLo, o.shoe, 0, -.297, .04, .09, .066, .13);   // 바지통, 신발(둘째 자리: 운동화 매장이 색을 바꾼다)
    if (!o.lite) part(g, uCyl, band, 0, -.222, 0, .074, .028, .078);              // 발목 대님
    return g; };
  const arm = sx => { const g = new THREE.Group(); g.position.set(sx * .205, .69, 0); body.add(g);
    part(g, uSphLo, o.top, 0, 0, 0, .078); part(g, sleeveGeo, o.top, 0, -.1, 0, .07, .2, .07); part(g, uSph, skin, 0, -.238, 0, .068);   // 어깨, 넓은 소매, 둥근 손
    if (o.collar) part(g, uCyl, cuff, 0, -.192, 0, .071, .026, .071);            // 소매 끝동
    /* 색동 소매: 어깨 아래부터 끝동 위까지 다섯 줄 띠. 소매(위가 좁은 원뿔) 겉면을 따라 반지름을 맞춘다. 갈아입는 아바타는 숨겨 두었다가 색동 옷에서 켠다 */
    if (o.saek || o.wardrobe) for (let i = 0; i < 5; i++) { const y = -.04 - i * .029, r = .07 * (.78 + .22 * (-y / .2)) + .004;
      const m = part(g, uCyl, o.saek ? o.saek[i % o.saek.length] : 0xffffff, 0, y, 0, r, .028, r); if (o.wardrobe) { m.userData.role = 'saek'; m.userData.i = i; m.visible = !!o.saek; } }
    return g; };
  const legL = leg(1), legR = leg(-1), armL = arm(1), armR = arm(-1);
  /* 목과 동정: 뒤나 옆에서 봐도 머리와 옷 사이가 비지 않게 목을 채우고 깃을 두른다 */
  part(body, uCyl, skin, 0, .775, 0, .08, .09, .078);
  const ring = part(body, uCyl, o.collar || o.top, 0, .758, -.004, .128, .05, .118); ring.rotation.x = .2;
  const head = new THREE.Group(); head.position.set(0, .99, 0); body.add(head);
  part(head, uSph, skin, 0, 0, 0, .27 * K, .255 * K, .26 * K);
  const eyes = [];
  [-1, 1].forEach(s => {
    if (!o.lite) part(head, uSphLo, skin, s * .155, -.095, .105, .108, .095, .105);                       // 통통한 볼
    eyes.push(part(head, uSphLo, 0x2b2320, s * .1, -.015, .257, .03, .038, .016));
    if (!o.lite) { part(head, uSphLo, 0xffffff, s * .1 + .009, .0, .27, .008, .009, .005); part(head, uSphLo, 0xf0a39a, s * .176, -.09, .21, .047, .031, .02); }   // 눈빛, 볼터치
    if (!o.wardrobe) part(head, uSphLo, o.hair, s * .264, -.05, -.02, .072, .104, .104);
  });
  if (o.wardrobe) hairSets(head, o.hair, K);   /* 내 아바타: 가발(머리 모양)을 모두 만들어 두고 styleAvatar가 하나만 켠다 */
  else {
    const hair = new THREE.Mesh(hairGeo, lam(o.hair)); hair.scale.set(.287 * K, .275 * K, .28 * K); hair.rotation.x = -.42; head.add(hair);
    if (o.bun !== false) part(head, uSphLo, o.hair, 0, .285, -.074, .094, .088, .094);
    if (!o.lite) curls(head, o.hair);
  }
  const mouth = new THREE.Mesh(mouthGeo, lam(0x8a3b2e)); mouth.position.set(0, -.094, .26); mouth.rotation.z = Math.PI; head.add(mouth);
  if (o.apron) part(body, uBox, o.apron, 0, .47, .138, .28, .33, .1);
  if (o.collar) {
    /* 겹깃: 왼쪽 깃이 오른쪽 깃 위로 겹친다. 고름: 매듭 하나와 짧은 끈 두 가닥 */
    [-1, 1].forEach(k => { const m = part(body, uBox, o.collar, k * .05, .668, .158 + (k > 0 ? .006 : 0), .046, .21, .024); m.rotation.z = k * .5; m.rotation.x = -.16; });
    if (o.tie) { part(body, uSphLo, o.tie, .058, .612, .178, .024, .022, .016); part(body, uBox, o.tie, .05, .556, .181, .032, .12, .014).rotation.z = -.14; part(body, uBox, o.tie, .092, .57, .178, .03, .095, .014).rotation.z = -.5; }
  }
  if (o.robe) part(body, uCyl, o.robe, 0, .3, 0, .21, .3, .185);
  if (o.skirt) { part(body, skirtGeo, o.skirt, 0, .3, 0, .262, .4, .236); part(body, uCyl, o.skirtBand || o.collar || o.skirt, 0, .505, 0, .2, .03, .178); if (o.hem) part(body, skirtHemGeo, o.hem, 0, .1375, 0, .265, .035, .239); }   /* hem: 치마 아랫단 금빛 스란단 */   /* 한복 치마: 가슴 아래에서 발목 위까지 퍼진다. 다리는 치마 안에서 움직인다 */
  if (o.wardrobe) {   /* 옷을 갈아입는 아바타(내 아바타): 옷 부위에 표를 달고, 치마와 갓은 숨겨 둔 채 미리 만든다. 갈아입기는 dressAvatar */
    const role = (m, r) => { m.userData.role = r; return m; }, mTop = lam(o.top), mPants = lam(o.pants), mCol = lam(o.collar), mTie = o.tie ? lam(o.tie) : null;
    body.traverse(m => { if (!m.isMesh || m.userData.role) return; let p = m.parent, inHead = false; while (p) { if (p === head) inHead = true; p = p.parent; } if (inHead) return;
      if ((m.parent === legL || m.parent === legR) && m.parent.children[1] === m) return;   // 신발은 운동화 매장이 맡는다
      if (m.material === mTop) role(m, 'top'); else if (m.material === mPants) role(m, 'pants'); else if (mTie && m.material === mTie) role(m, 'tie'); else if (m.material === mCol) role(m, 'collar'); });
    [role(part(body, skirtGeo, 0xc8456b, 0, .3, 0, .262, .4, .236), 'skirt'), role(part(body, uCyl, 0xf7f3ea, 0, .505, 0, .2, .03, .178), 'skirtBand'), role(part(body, skirtHemGeo, 0xd9a63a, 0, .1375, 0, .265, .035, .239), 'hem')].forEach(m => { m.visible = false; });
    [part(head, uCyl, 0x1f1f24, 0, .2, -.01, .4, .012, .4), part(head, uCyl, 0x1f1f24, 0, .29, -.01, .15, .17, .15), part(head, uCyl, 0x2c2c33, 0, .215, -.01, .156, .02, .156)].forEach(m => { role(m, 'gat'); m.visible = false; });
    accSets(body, head);
  }
  if (o.gat) { part(head, uCyl, 0x1f1f24, 0, .2, -.01, .4, .012, .4); part(head, uCyl, 0x1f1f24, 0, .29, -.01, .15, .17, .15); part(head, uCyl, 0x2c2c33, 0, .215, -.01, .156, .02, .156); }   /* 갓: 넓은 양태와 대우 */
  if (o.hat) { part(head, uCyl, o.hat, 0, .262, -.01, .212, .09, .212); part(head, uSph, o.hat, 0, .322, -.01, .222, .1, .222); }
  const anchor = new THREE.Group(); anchor.position.set(0, .575, .3); body.add(anchor);
  return { root, body, head, legL, legR, armL, armR, anchor, shadow, eyes, mouth, seed: Math.random() * 4, hy: 0, ph: null };
}
/* 덩어리감 있는 머리카락: 이마 위 앞머리 뭉치와 뒤통수·목덜미 뭉치 */
function curls(head, col) {
  [[-.165, .185, .15, .092], [-.058, .215, .185, .098], [.058, .215, .185, .098], [.165, .185, .15, .092]].forEach(a => part(head, uSphLo, col, a[0], a[1], a[2], a[3], a[3] * .72, a[3] * .7));
  [[-.15, -.1, -.2, .12], [.15, -.1, -.2, .12], [0, -.15, -.215, .13], [0, .06, -.25, .13]].forEach(a => part(head, uSphLo, col, a[0], a[1], a[2], a[3], a[3] * .95, a[3] * .8));
}
/* 내 아바타의 머리 모양(한복집 가발). 2026-12-10 대표: 기본은 남녀 구분 없는 단순한 짧은 머리. 뭉치·묶음 없이 매끈한 머리덮개 + 일자 앞머리 + 짧은 옆머리.
   다른 모양은 한복집에서 고른다: 곱슬(예전 기본), 단발, 댕기 땋은 머리. 그룹마다 표(role 'hairset', v)를 달아 styleAvatar가 켜고 끈다 */
function hairSets(head, col, K) {
  const set = v => { const g = new THREE.Group(); g.userData.role = 'hairset'; g.userData.v = v; g.visible = v === 'short'; head.add(g); return g; };
  const cap = (g, sx) => { const m = new THREE.Mesh(hairGeo, lam(col)); m.scale.set((sx || .283) * K, .272 * K, .277 * K); m.rotation.x = -.42; g.add(m); };
  const fringe = g => part(g, uSphLo, col, 0, .165, .195, .205, .07, .09);
  let g = set('short'); cap(g); fringe(g); [-1, 1].forEach(s => part(g, uSphLo, col, s * .272, -.02, -.03, .035, .085, .075));
  g = set('curly'); cap(g, .287); curls(g, col); [-1, 1].forEach(s => part(g, uSphLo, col, s * .264, -.05, -.02, .072, .104, .104));
  g = set('bob'); cap(g, .29); fringe(g); [-1, 1].forEach(s => part(g, uSphLo, col, s * .255, -.1, -.04, .085, .17, .19)); part(g, uSphLo, col, 0, -.1, -.19, .25, .17, .13);
  g = set('braid'); cap(g); fringe(g); [-1, 1].forEach(s => part(g, uSphLo, col, s * .27, -.02, -.03, .036, .09, .08));
  [[-.2, -.25], [-.31, -.26], [-.42, -.25], [-.52, -.23]].forEach((a, i) => part(g, uSphLo, col, 0, a[0], a[1], .06 - i * .006, .07, .055));
  part(g, uBox, 0xc8456b, 0, -.6, -.22, .07, .1, .016);   // 댕기(붉은 천)
}
/* 장신구(한복집): 노리개(가슴 옆 매듭과 술), 복주머니(허리 옆), 남바위(겨울 쓰개). 그룹 표 role 'accset' */
function accSets(body, head) {
  const set = (p, v) => { const g = new THREE.Group(); g.userData.role = 'accset'; g.userData.v = v; g.visible = false; p.add(g); return g; };
  let g = set(body, 'norigae'); part(g, uSphLo, 0xc8456b, -.075, .53, .186, .026, .024, .016); part(g, uSphLo, 0x6fae8f, -.075, .49, .186, .022, .022, .014); part(g, uBox, 0xc8456b, -.075, .435, .184, .022, .07, .01);
  g = set(body, 'jumeoni'); part(g, uSphLo, 0xc8456b, .205, .43, .07, .055, .065, .045); part(g, uCyl, 0xdba85f, .205, .485, .07, .03, .012, .025); part(g, uSphLo, 0xdba85f, .205, .5, .07, .014);
  g = set(head, 'nambawi'); part(g, uSph, 0x2b3346, 0, .07, -.02, .315, .25, .31); part(g, uCyl, 0x8a6a4a, 0, .02, .01, .322, .045, .318).rotation.x = -.25; part(g, uSphLo, 0xc8456b, 0, .32, -.02, .035);
}
/* 한복집에서 고른 머리·신발·장신구를 내 아바타에 입힌다. look: { hair, acc, shoe(색) }. 갓을 쓰는 옷(도포)에서는 남바위를 감춘다 */
function styleAvatar(A, look, o) {
  look = look || {};
  A.root.traverse(m => { const r = m.userData && m.userData.role;
    if (r === 'hairset') m.visible = m.userData.v === (look.hair || 'short');
    else if (r === 'accset') m.visible = m.userData.v === look.acc && !(look.acc === 'nambawi' && o && o.gat); });
  if (look.shoe != null) [A.legL, A.legR].forEach(l => { l.children[1].material = lam(look.shoe); });
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
/* 옷 갈아입기: wardrobe로 만든 아바타의 옷 색을 바꾸고 치마·갓을 켜고 끈다(몸·머리·신발은 그대로) */
function dressAvatar(A, o) {
  A.root.traverse(m => { const r = m.userData && m.userData.role; if (!r) return;
    if (r === 'top') m.material = lam(o.top); else if (r === 'pants') m.material = lam(o.pants); else if (r === 'collar') m.material = lam(o.collar || o.top);
    else if (r === 'tie') { m.visible = !!o.tie; if (o.tie) m.material = lam(o.tie); }
    else if (r === 'skirt') { m.visible = !!o.skirt; if (o.skirt) m.material = lam(o.skirt); } else if (r === 'skirtBand') { m.visible = !!o.skirt; m.material = lam(o.collar || o.top); }
    else if (r === 'hem') { m.visible = !!(o.skirt && o.hem); if (o.hem) m.material = lam(o.hem); }
    else if (r === 'saek') { m.visible = !!o.saek; if (o.saek) m.material = lam(o.saek[m.userData.i % o.saek.length]); }
    else if (r === 'gat') m.visible = !!o.gat; });
}
/* 잔을 기울이는 정도(0~1). w는 한 모금 동작의 진행(0~1) */
const cupTilt = w => { const a = clamp((w - .5) / .1, 0, 1), b = 1 - clamp((w - .68) / .1, 0, 1), v = Math.min(a, b); return v * v * (3 - 2 * v); };
/* 상태 s: speed, gait(0 걷기~1 달리기), phase, time, carry, sit, atTable, pick, eat, wave (모두 0~1 섞기 값)
   가게 사람용: reachL/reachR(팔 뻗기), sweep(닦기), bow(숙이기), look(고개 숙이기), headY(고개 돌리기), stir(젓기) */
/* 따릉이 치수: 크랭크 축(y·z)과 크랭크 길이 r, 안장에 앉을 때 몸을 올리는 높이 lift, 앞으로 숙이는 정도 */
const BIKE_BB = { y: .55, z: .02, r: .065, lift: .4 }, BIKE_LEAN = .3;
function poseAvatar(A, s) {
  const mv = clamp(s.speed / 1.2, 0, 1), g = s.gait || 0, sw = Math.sin(s.phase), t = s.time;
  const legA = lerp(.55, .95, g) * mv, armA = lerp(.45, .95, g) * mv;
  let lL = -sw * legA, lR = sw * legA, aLx = sw * armA, aRx = -sw * armA, aLz = .1, aRz = -.1;
  let by = Math.abs(Math.cos(s.phase)) * lerp(.016, .045, g) * mv + Math.sin(t * 2.1) * .004 * (1 - mv);
  let lean = lerp(.04, .17, g) * mv, hx = 0;
  const c = s.carry || 0;
  if (c > 0) { aLx = lerp(aLx, -1.05, c); aRx = lerp(aRx, -1.05, c); aLz = lerp(aLz, -.22, c); aRz = lerp(aRz, .22, c); }
  const st = s.sit || 0;
  if (st > 0) {
    lL = lerp(lL, -1.36, st); lR = lerp(lR, -1.36, st); by += .09 * st; A.legL.rotation.z = .1 * st; A.legR.rotation.z = -.1 * st; lean = lerp(lean, s.atTable ? .05 : 0, st);
    if (s.atTable && c < .01) { aLx = lerp(aLx, -.85, st); aRx = lerp(aRx, -.85, st); }
  }
  if (s.pick > 0) { const k = Math.sin(Math.PI * clamp(s.pick, 0, 1)); aLx = lerp(aLx, -1.5, k); aLz = lerp(aLz, -.1, k); lean += .1 * k; }
  if (s.eat > 0) {
    const w = 1 - clamp(s.eat, 0, 1), k = Math.min(1, w / .12) * Math.min(1, (1 - w) / .15), up = w > .3;
    if (s.eatKind === 'hand') {   /* 손으로 집어 먹기: 앞의 봉투로 손을 뻗고(0~.26) → 입으로 올리고(.26~.55) → 씹으며 내린다. 팔은 몸 옆을 돌아 올라간다 */
      const m = clamp((w - .26) / .22, 0, 1), e = m * m * (3 - 2 * m);
      const X = lerp(-1.18, -2.25, e), Z = lerp(.02, .5, e); if (s.eatLeft) { aLx = lerp(aLx, X, k); aLz = lerp(aLz, -Z, k); } else { aRx = lerp(aRx, X, k); aRz = lerp(aRz, Z, k); }
      lean += .1 * (1 - e) * k; hx = w > .5 ? Math.sin(t * 18) * .04 * k : .16 * (1 - e) * k;
    } else if (s.eatKind === 'sticks') {   /* 젓가락: 그릇으로 손을 내리고(0~.3) → 면을 들어 올려 입으로(.3~.5) → 씹으며 내린다. 뚝 끊기지 않게 부드럽게 잇는다 */
      const m = clamp((w - .3) / .2, 0, 1), e = m * m * (3 - 2 * m);
      const X = lerp(-1.0, -2.2, e), Z = lerp(.1, .55, e); if (s.eatLeft) { aLx = lerp(aLx, X, k); aLz = lerp(aLz, -Z, k); } else { aRx = lerp(aRx, X, k); aRz = lerp(aRz, Z, k); }   /* eatLeft: 카메라 쪽 손으로 먹는다(동작이 몸에 가리지 않게) */
      lean += .06 * (1 - e) * k; hx = w > .56 ? Math.sin(t * 18) * .05 * k : .14 * (1 - e) * k;
    } else if (s.eatKind === 'cup') {      /* 잔: 탁자의 잔을 잡고(0~.2) → 입으로 올려(.3~.48) → 기울여 한 모금(.5~.76) → 다시 내려놓는다(~.92) */
      const k2 = Math.min(1, w / .12) * Math.min(1, (1 - w) / .08), m = clamp((w - .3) / .18, 0, 1) * (1 - clamp((w - .78) / .14, 0, 1)), e = m * m * (3 - 2 * m), tl = cupTilt(w);
      const X = lerp(-1.0, -1.5, e) - .25 * tl, Z = lerp(.1, .5, e); lean += .1 * (1 - e) * k2; if (s.eatLeft) { aLx = lerp(aLx, X, k2); aLz = lerp(aLz, -Z, k2); } else { aRx = lerp(aRx, X, k2); aRz = lerp(aRz, Z, k2); }
      hx = lerp(lerp(.12, .06, e), -.05, tl) * k2;   /* 팔이 짧아서 잔을 조금 앞에 쥐고, 고개를 살짝 숙였다가 마실 때 든다 */
    } else { aRx = lerp(aRx, up ? -2.2 : -1.0, k); aRz = lerp(aRz, up ? .55 : .1, k); hx = up ? Math.sin(t * 18) * .05 * k : .14 * k; }
  }
  if (s.reachL > 0) { aLx = lerp(aLx, -1.3, s.reachL); aLz = lerp(aLz, -.12, s.reachL); }
  if (s.reachR > 0) { aRx = lerp(aRx, -1.3, s.reachR); aRz = lerp(aRz, .12 + (s.sweep || 0), s.reachR); }
  if (s.stir > 0) { aRx = lerp(aRx, -1.2 + Math.sin(s.stirA || 0) * .13, s.stir); aRz = lerp(aRz, .3 + Math.cos(s.stirA || 0) * .13, s.stir); hx += .16 * s.stir; }
  if (s.vsign > 0) { aRx = lerp(aRx, -2.85, s.vsign); aRz = lerp(aRz, -.6, s.vsign); }   /* 사진 찍힐 때 V: 오른손을 얼굴 옆으로 */
  if (s.wave > 0) { const k = Math.min(1, s.wave * 5, 1); aRx = lerp(aRx, 0, k); aRz = lerp(aRz, -(2.5 + Math.sin(t * 13) * .35), k); }
  lean += s.bow || 0; hx += s.look || 0;
  /* 표정: 가끔 눈을 깜빡이고, 몸을 돌릴 때 고개가 먼저 간다. 걸을 때는 고개가 아주 조금 따라 흔들리고, 씹을 때 입이 움직인다 */
  if (A.eyes) {
    const bt = (t + A.seed) % 3.6, bl = bt < .12 ? .15 : 1; A.eyes[0].scale.y = A.eyes[1].scale.y = .038 * bl;
    let turn = 0; if (s.h !== undefined) { if (A.ph !== null) { let d = s.h - A.ph; d = Math.atan2(Math.sin(d), Math.cos(d)); turn = clamp(d * 9, -.45, .45); } A.ph = s.h; }
    A.hy += (turn - A.hy) * .14;
    const chew = s.eat > 0 && s.eat < .45 ? 1 : 0; A.mouth.scale.set(1 + (s.wave > 0 ? .25 : 0), 1 + chew * (.5 + .5 * Math.sin(t * 22)), 1);
    A.head.rotation.z = sw * .035 * mv;
  }
  A.head.rotation.y = (s.headY || 0) + (A.hy || 0) + sw * .05 * mv;
  if (!st) { A.legL.rotation.z = 0; A.legR.rotation.z = 0; }
  A.legL.rotation.x = lL; A.legR.rotation.x = lR;
  A.armL.rotation.set(aLx, 0, aLz); A.armR.rotation.set(aRx, 0, aRz);
  const rl = s.rideLift || 0;   /* 따릉이 안장 높이: 타는 동안만 s.rideLift(0~1)가 있고, 내리면 0이라 몸이 바로 땅으로 돌아온다 */
  const bk = s.bike || 0;
  if (bk > 0) lean = lerp(lean, BIKE_LEAN, bk);
  const bY = by + BIKE_BB.lift * rl, bZ = -.16 * rl;
  A.body.position.y = bY; A.body.position.z = bZ; A.body.rotation.x = lean; A.head.rotation.x = hx;
  A.legL.scale.y = A.legR.scale.y = 1;
  if (bk > 0) {
    /* 따릉이: 손은 손잡이(x ±.22, y .98, z .22), 발은 돌아가는 페달 위. 아바타 뿌리(=자전거) 좌표의 점을 몸 좌표로 옮겨 팔·다리가 그쪽을 가리키게 한다.
       다리는 한 마디라 페달이 멀어지고 가까워지는 만큼 조금 늘고 줄어든다 */
    const cL = Math.cos(lean), sL = Math.sin(lean), B = BIKE_BB, c = s.crank || 0;
    const aim = (jx, jy, px, py, pz) => { const dy = py - bY, dz = pz - bZ, ly = dy * cL + dz * sL - jy, lz = -dy * sL + dz * cL; return [Math.atan2(-lz, -ly), Math.hypot(px - jx, ly, lz)]; };
    const hl = aim(.205, .69, .22, .98, .22), hr = aim(-.205, .69, -.22, .98, .22);
    aLx = lerp(aLx, hl[0], bk); aRx = lerp(aRx, hr[0], bk); aLz = lerp(aLz, .05, bk); aRz = lerp(aRz, -.05, bk);
    A.armL.rotation.set(aLx, 0, aLz); A.armR.rotation.set(aRx, 0, aRz);
    [[A.legL, 1, 0], [A.legR, -1, Math.PI]].forEach(q => { const k = q[1], a = c + q[2], f = aim(k * .09, .36, k * .13, B.y - B.r * Math.cos(a), B.z - B.r * Math.sin(a));
      q[0].rotation.x = lerp(q[0].rotation.x, f[0], bk); q[0].rotation.z = lerp(q[0].rotation.z, k * .13, bk); q[0].scale.y = lerp(1, clamp(f[1] / .3, .8, 1.25), bk); });
  }
}

/* ---------- 반찬과 도시락판 ---------- */
function banchanGroup(id) {
  const g = new THREE.Group();
  const P = (geo, col, x, y, z, sx, sy, sz, rx, ry, rz) => { const m = part(g, geo, col, x, y, z, sx, sy, sz); m.rotation.set(rx || 0, ry || 0, rz || 0); return m; };
  if (id === 'tteok') {
    [[-.03, .016, -.07, .3], [.025, .016, -.03, -.5], [-.02, .016, .02, .9], [.03, .016, .06, .2], [-.03, .034, .08, -.4], [0, .04, -.02, 1.2]].forEach(a => P(uCyl, 0xc8452b, a[0], a[1], a[2], .017, .075, .017, Math.PI / 2, 0, a[3]));
    P(uBox, 0x4f8f3c, .01, .055, .03, .03, .006, .012, 0, .5); P(uBox, 0x4f8f3c, -.02, .05, -.05, .03, .006, .012, 0, -.8);
  } else if (id === 'egg') {
    [-.07, 0, .07].forEach((z, i) => { P(uBox, 0xf2c94c, 0, .02, z, .09, .036, .05, 0, (i - 1) * .15); P(uBox, 0xfbe38a, 0, .0385, z, .06, .004, .03, 0, (i - 1) * .15); });
  } else if (id === 'japchae') {
    P(uSphLo, 0xa9744a, 0, .018, -.05, .055, .02, .06); P(uSphLo, 0xa9744a, .008, .022, .04, .055, .022, .06); P(uSphLo, 0x8f5f3a, -.01, .034, 0, .04, .016, .05);
    P(uBox, 0x4f8a3c, .02, .048, -.02, .05, .005, .008, 0, .6); P(uBox, 0xe07b39, -.02, .046, .03, .05, .005, .008, 0, -.4); P(uBox, 0xe07b39, .01, .042, .075, .04, .005, .008, 0, 1.2);
  } else if (id === 'jeon') {
    [[-.02, .012, -.07, .038], [.018, .022, -.005, .04], [-.012, .03, .06, .036]].forEach(a => { P(uCyl, 0xe3b23c, a[0], a[1], a[2], a[3], .012, a[3]); P(uCyl, 0x5c9a47, a[0] + .008, a[1] + .008, a[2], .012, .004, .012); });
  } else if (id === 'gimbap') {
    [[-.03, -.06], [.03, -.02], [-.03, .03], [.03, .075]].forEach(a => { P(uCyl, 0x26331f, a[0], .02, a[1], .027, .036, .027); P(uCyl, 0xf6f1e4, a[0], .0385, a[1], .022, .002, .022); P(uCyl, 0xe9a13a, a[0], .04, a[1], .008, .002, .008); });
  } else if (id === 'namul') {
    P(uSphLo, 0x3e7d3a, 0, .02, -.05, .05, .022, .055); P(uSphLo, 0x3e7d3a, .01, .024, .03, .052, .024, .055); P(uSphLo, 0x56963f, -.01, .036, -.01, .035, .016, .04);
    [[.01, .053, -.01], [-.02, .045, -.05], [.02, .05, .04], [-.01, .05, .02]].forEach(a => P(uSphLo, 0xf4ecd8, a[0], a[1], a[2], .005));
  }
  return g;
}
function buildTray() {
  const g = new THREE.Group(), slots = [];
  part(g, uBox, 0xefe2c4, 0, .012, 0, .48, .024, .32);
  part(g, uBox, 0xe0d1ac, 0, .03, .153, .48, .014, .014); part(g, uBox, 0xe0d1ac, 0, .03, -.153, .48, .014, .014);
  part(g, uBox, 0xe0d1ac, .233, .03, 0, .014, .014, .32); part(g, uBox, 0xe0d1ac, -.233, .03, 0, .014, .014, .32);
  for (let i = 0; i < 3; i++) { part(g, uBox, 0xdccfae, (i - 1) * .155, .0255, 0, .135, .004, .25); const s = new THREE.Group(); s.position.set((i - 1) * .155, .028, 0); g.add(s); slots.push(s); }
  return { g, slots };
}

/* 실내처럼 나중에 만드는 구역을 메시로 바꾼다 */
function flushZone(zn, basic) {
  const b = zones[zn]; if (!b) return null; delete zones[zn];
  if (basic) return b.mesh(new THREE.MeshBasicMaterial({ vertexColors: true }));
  const lam = new THREE.MeshLambertMaterial({ vertexColors: true });
  return b.mesh(b.winc || b.w.some(f => f) ? surfaceDetail(lam, true) : lam);   // 작은 창이 든 묶음만 창 셰이더(밤 불빛)
}
/* 바닥 빛 웅덩이용 둥근 번짐(가운데 밝고 가장자리로 사라짐). 밤 길빛·좌판빛 원판에 map으로 붙인다 */
const poolMap = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.78)'); g.addColorStop(.7, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
/* 사람 목록: 내 아바타가 다른 사람을 뚫고 지나가지 않게(game.js 이동에서 쓴다) */
const PEOPLE = [];
function buildAvatarReg(o) { const a = buildAvatar(o); PEOPLE.push(a.root); return a; }
HG.world = { BIKE_BB, people: PEOPLE, setOff(x, z) { OFF.x = x || 0; OFF.z = z || 0; }, culled, poolMap, detailU: DU, PAL, ridge, hip, tree, pine, prop, streetLamp, potProp, corridor, infoPost, wallRun, bldg, roadBand, zebra, build, stall, stool, buildAvatar: buildAvatarReg, poseAvatar, dressAvatar, styleAvatar, cupTilt, banchanGroup, buildTray, part, lam, C, uBox, uCyl, uSph, uSphLo, box, cyl, ball, put, gBox, gCyl, sign, signs, drawSign, flushZone, Zb };
})();
