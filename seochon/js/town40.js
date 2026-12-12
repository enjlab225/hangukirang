/* 한국이랑 · 서촌이랑 동네 기능 40: 실측 서촌 그리기(seochon-real.js · seochon-remap.js)
   - 길: OpenStreetMap 길 선분을 실제 폭대로(큰길은 보도 + 차도, 골목은 돌바닥)
   - 건물: OSM 건물 바닥 모양을 층수 높이로 세운다. 작은 단층 집은 한옥처럼 낮은 벽 + 기와색 지붕
   - 경복궁 서쪽 돌담(효자로 · 경복궁 돌담길): 사직로 모퉁이에서 북쪽으로 영추문 지나 청와대로까지
   - 길 이름 표지: 큰 갈림길마다 실제 도로명(관광객이 지도 앱과 맞춰 볼 수 있게)
   실제 가게 겉모습 · 간판은 town21.js(실제 가게), town27.js(실제 장소), town37.js(카멜커피 · 살로몬)가 짓는다.
   지도 데이터 © OpenStreetMap contributors, ODbL 1.0 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, C = W.C, SR = HG.seochonReal;
if (!SR || !HG.cullOld) return;
const OUT = new THREE.Group(); OUT.userData.keep = true; G.outG.add(OUT);
const KEEP = HG.seochonKeep || [];
const CUT = { p: { value: new THREE.Vector3(0, -999, 0) }, c: { value: new THREE.Vector3(0, -999, 0) } };
const inKeep = (x, z, m) => KEEP.some(k => x >= k.x1 - (m || 0) && x <= k.x2 + (m || 0) && z >= k.z1 - (m || 0) && z <= k.z2 + (m || 0));
const mk = D.walk.find(r => r.id === 'market'), ct = D.walk.find(r => r.id === 'court');
const inMarketBox = (x, z) => [mk, ct].some(r => r && x >= r.x1 - 1 && x <= r.x2 + 1 && z >= r.z1 - 4 && z <= r.z2 + 4);

/* ---------- 길 ---------- */
const SEGS = D.walk.filter(r => r.seg);
const col = new THREE.Color();
const RC = [0xc9c4b8, 0xcbc5b8, 0xd3ccbc, 0xd8d0c0, 0xdcd4c4];   // 보도 · 골목 돌바닥(종류별로 아주 조금씩)
const ASP = 0x8f918d, LINE = 0xe9e4d6;
const P = [], N = [], CC = [];
function quad(ax, az, bx, bz, hw, y, c) {
  const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < 1e-4) return; const nx = -dz / L * hw, nz = dx / L * hw;
  const v = [ax + nx, y, az + nz, bx + nx, y, bz + nz, bx - nx, y, bz - nz, ax + nx, y, az + nz, bx - nx, y, bz - nz, ax - nx, y, az - nz];
  col.setHex(c); for (let i = 0; i < 6; i++) { P.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]); N.push(0, 1, 0); CC.push(col.r, col.g, col.b); }
}
function disc(x, z, r, y, c) { const n = 10; col.setHex(c); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; P.push(x, y, z, x + Math.cos(b) * r, y, z + Math.sin(b) * r, x + Math.cos(a) * r, y, z + Math.sin(a) * r); for (let k = 0; k < 3; k++) { N.push(0, 1, 0); CC.push(col.r, col.g, col.b); } } }
SEGS.forEach(s => {
  const mx = (s.ax + s.bx) / 2, mz = (s.az + s.bz) / 2; if (inMarketBox(mx, mz)) return;
  if (s.name === '경복궁 돌담길') {   // 담 옆 걷는 길: 돌담빛 판석, 이음줄
    const y = .021, c = 0xcfc2aa; quad(s.ax, s.az, s.bx, s.bz, s.hw, y, c); disc(s.ax, s.az, s.hw, y, c); disc(s.bx, s.bz, s.hw, y, c);
    const L = Math.hypot(s.bx - s.ax, s.bz - s.az); for (let t = .6; t < L; t += 1.2) { const u = t / L, v = Math.min(1, (t + .05) / L); quad(s.ax + (s.bx - s.ax) * u, s.az + (s.bz - s.az) * u, s.ax + (s.bx - s.ax) * v, s.az + (s.bz - s.az) * v, s.hw, y + .002, 0xb9ab92); }
    return;
  }
  const k = s.kind || 0, y0 = .014 - k * .0012;
  quad(s.ax, s.az, s.bx, s.bz, s.hw, y0, RC[k]); disc(s.ax, s.az, s.hw, y0, RC[k]); disc(s.bx, s.bz, s.hw, y0, RC[k]);
  if (k <= 1) {   // 큰길: 가운데 차도(아스팔트)와 가운데 선
    const cw = s.hw * (k === 0 ? .62 : .55); quad(s.ax, s.az, s.bx, s.bz, cw, y0 + .003, ASP); disc(s.ax, s.az, cw, y0 + .003, ASP); disc(s.bx, s.bz, cw, y0 + .003, ASP);
    const L = Math.hypot(s.bx - s.ax, s.bz - s.az); for (let t = .8; t < L - .8; t += 2.4) { const u = t / L, v = Math.min(1, (t + 1.2) / L); quad(s.ax + (s.bx - s.ax) * u, s.az + (s.bz - s.az) * u, s.ax + (s.bx - s.ax) * v, s.az + (s.bz - s.az) * v, .06, y0 + .005, LINE); }
  }
});
{ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(CC, 3)); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.matrixAutoUpdate = false; m.receiveShadow = false; m.userData.keep = true; OUT.add(m); }

/* ---------- 건물 ---------- */
/* 한지 · 돌담 · 모래빛 벽(서촌 낮은 집들), 가끔 붉은 벽돌. 지붕은 먹빛 · 기와색 */
const WALLS = [0xece3d0, 0xe2d6bf, 0xd8cbb7, 0xd9d0c0, 0xcfc4b0, 0xe6ddcc, 0xb98a6e, 0xc9b9a0];
const ROOFS = [0x6d6e69, 0x5f625f, 0x7a756b, 0x8a8277];
const TILE = 0x4f5552, HAN = 0xf1e8d6;
const BP = [], BN = [], BC = [];
const hash = (x, z) => { const r = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return r - Math.floor(r); };
const v3 = new THREE.Vector3();
function wallQuad(ax, az, bx, bz, y0, y1, c) {
  const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < 1e-4) return; const nx = dz / L, nz = -dx / L;   // 바깥 방향(시계 반대 둘레 기준)
  col.setHex(c); const sh = .78 + .22 * Math.abs(nx * .5 + nz * .85);
  const v = [ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y0, az, bx, y1, bz, ax, y1, az];
  for (let i = 0; i < 6; i++) { BP.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]); BN.push(nx, 0, nz); BC.push(col.r * sh, col.g * sh, col.b * sh); }
}
let nB = 0; const BG = {};
SR.blds.forEach(b => {
  const f = b[0], pts = []; for (let i = 0; i < f.length; i += 2) pts.push(new THREE.Vector2(f[i], f[i + 1]));
  let cx = 0, cz = 0; pts.forEach(p => { cx += p.x; cz += p.y; }); cx /= pts.length; cz /= pts.length;
  if (inKeep(cx, cz, .5) || inMarketBox(cx, cz)) return;
  if (G.inWalk(cx, cz)) return;   // 길 위에 걸친 덩어리(지도 오차)는 세우지 않는다
  /* 둘레 방향을 시계 반대로 맞춘다(x 동, z 남 → 위에서 볼 때) */
  let a2 = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a2 += p.x * q.y - q.x * p.y; } if (a2 > 0) pts.reverse();
  const lv = b[1], hanok = b[2] === 1, h = hanok ? 1.25 : Math.min(14, .55 + lv * .82), hv = hash(cx, cz);
  const wc = hanok ? HAN : WALLS[Math.floor(hv * WALLS.length) % WALLS.length], rc = hanok ? TILE : ROOFS[Math.floor(hv * 7) % ROOFS.length];
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; wallQuad(p.x, p.y, q.x, q.y, 0, h, wc); if (hanok) wallQuad(p.x, p.y, q.x, q.y, h, h + .12, 0x8a6a4c); }
  /* 지붕(한옥은 처마처럼 조금 높고 어둡게) */
  const tri = THREE.ShapeUtils.triangulateShape(pts, []), yR = hanok ? h + .5 : h; col.setHex(rc);
  tri.forEach(t => { [t[0], t[2], t[1]].forEach(k => { BP.push(pts[k].x, yR, pts[k].y); BN.push(0, 1, 0); BC.push(col.r, col.g, col.b); }); });
  if (hanok) { /* 지붕 둘레를 벽 위로 잇는 짧은 기와 면 */ for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; wallQuad(p.x, p.y, q.x, q.y, h + .12, yR, TILE); } }
  { let x1 = 1e9, x2 = -1e9, z1 = 1e9, z2 = -1e9; pts.forEach(p => { x1 = Math.min(x1, p.x); x2 = Math.max(x2, p.x); z1 = Math.min(z1, p.y); z2 = Math.max(z2, p.y); });
    const e = { pts: pts.map(p => [p.x, p.y]), top: yR + .2, x1, x2, z1, z2 };
    for (let gx = Math.floor(x1 / 4); gx <= Math.floor(x2 / 4); gx++) for (let gz = Math.floor(z1 / 4); gz <= Math.floor(z2 / 4); gz++) { const k = gx + ',' + gz; (BG[k] || (BG[k] = [])).push(e); } }
  nB++;
});
/* 카메라가 건물 속·뒤로 들어가지 않게: (x, z) 높이 y가 어느 건물 안이면 막힘(game.js 카메라 당기기가 쓴다) */
function inPoly(a, x, z) { let c = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) { const p = a[i], q = a[j]; if ((p[1] > z) !== (q[1] > z) && x < (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1]) + p[0]) c = !c; } return c; }
G.hooks.camBlock = (x, z, y) => { const L = BG[Math.floor(x / 4) + ',' + Math.floor(z / 4)]; if (!L) return false; for (let i = 0; i < L.length; i++) { const e = L[i]; if (y < e.top && x >= e.x1 - .4 && x <= e.x2 + .4 && z >= e.z1 - .4 && z <= e.z2 + .4 && (inPoly(e.pts, x, z) || inPoly(e.pts, x + .4, z) || inPoly(e.pts, x - .4, z) || inPoly(e.pts, x, z + .4) || inPoly(e.pts, x, z - .4))) return true; } return false; };
{ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(BP, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(BN, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(BC, 3)); g.computeBoundingSphere();
  /* 좁은 골목에서 카메라와 내 사이를 가리는 건물 면은 잘라 보인다(건물을 뚫고 가지는 않는다. 보이기만) */
  const bm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  bm.onBeforeCompile = sh => {
    sh.uniforms.hgCutP = CUT.p; sh.uniforms.hgCutC = CUT.c;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCutW;').replace('#include <project_vertex>', '#include <project_vertex>\nvCutW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCutW; uniform vec3 hgCutP; uniform vec3 hgCutC;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n{ vec3 d = hgCutP - hgCutC; float t = clamp(dot(vCutW - hgCutC, d) / max(dot(d, d), 1e-4), 0., 1.); if (t < .9) { float r = length(vCutW - (hgCutC + d * t)), R = mix(.45, 1.05, t), e = (R - r) / .3; if (e > 1.) discard; if (e > 0.) { vec2 q = floor(gl_FragCoord.xy); if (fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453) < e) discard; } } }');
  };
  const m = new THREE.Mesh(g, bm); m.matrixAutoUpdate = false; m.userData.keep = true; m.userData.noXray = true;   /* 이 건물들은 가리는 면을 잘라 보이므로(위 hgCut) 실루엣 판정에서 뺀다 */ OUT.add(m); }
/* 2026-12-12 #72(통인시장 등 건물 옆에서 벽이 거대한 원으로 뚫려 안이 보임): 예전에는 늘 켜져 있고 캐릭터 둘레 1.7m까지 잘라, 캐릭터 바로 옆 벽 · 가게 앞면에 큰 구멍이 났다.
   이제는 카메라와 캐릭터 사이 선이 실제로 건물을 지날 때만 켜고, 캐릭터 가까이(선의 마지막 10%)는 자르지 않으며, 반지름을 줄이고 가장자리는 점점 비치게 한다 */
let cutOn = false, cutTick = 0;
function lineBlocked(c, px, py, pz) { const hb = G.hooks.camBlock; if (!hb) return false; for (let i = 1; i < 9; i++) { const t = i / 10, x = c.x + (px - c.x) * t, y = c.y + (py - c.y) * t, z = c.z + (pz - c.z) * t; if (hb(x, z, y)) return true; } return false; }
G.hooks.update.push(() => { if (G.indoor() || !Number.isFinite(G.P.x) || !Number.isFinite(G.P.z)) { cutOn = false; CUT.p.value.set(0, -999, 0); CUT.c.value.set(0, -999, 0); return; } const c = G.camera.position, gy = G.groundY(G.P.x, G.P.z);
  if (++cutTick % 4 === 0) cutOn = lineBlocked(c, G.P.x, gy + .9, G.P.z) || lineBlocked(c, G.P.x, gy + 1.5, G.P.z);
  if (!cutOn) { CUT.p.value.set(0, -999, 0); CUT.c.value.set(0, -999, 0); return; } CUT.c.value.copy(c); CUT.p.value.set(G.P.x, gy + .9, G.P.z); });

/* ---------- 경복궁 서쪽 돌담(효자로 동쪽) ---------- */
W.setOff(1e-7, 0);   // 새로 짓는 것은 예전 자리 지우기(cullOld)에 걸리지 않게(아주 작은 밀기 = '옮겨 짓는 묶음' 표시)
const Z = 'rs40', box = (x, y, z, w, h, d, c, ry) => W.put(Z, W.gBox(), c, x, y + h / 2, z, w, h, d, ry);
const HYO = [[-52.9, 1.0], [-55.95, -38.6], [-58.3, -55.2], [-59.6, -60.0]];
for (let i = 0; i < HYO.length - 1; i++) { const a = HYO[i], b = HYO[i + 1], cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(b[0] - a[0], b[1] - a[1]);
  box(cx, 0, cz, .8, 2.9, L + .4, C.wall, ry); box(cx, 2.9, cz, 1.3, .3, L + .6, C.tile, ry); }
/* 담 안쪽 궁 터(국립고궁박물관 뒤 숲): 잔디와 나무 */
W.put(Z, W.gBox(), C.grass, -51.2, -.1, -28, 9.6, .2, 58, 0);
[[-50.5, -8], [-49, -19], [-52, -30], [-50, -41], [-53.5, -50], [-49.2, -52]].forEach(a => W.tree(Z, a[0], a[1], 1.1));
{ const m = W.flushZone(Z); if (m) { m.userData.keep = true; OUT.add(m); } }

/* ---------- 길 이름 표지(실제 도로명) ---------- */
/* 이름이 있는 길마다 가장 긴 선분 가운데쯤 한 번(큰길은 두 번). 파란 도로명판 모양(글자만, 공공 표지 그림 · 로고 아님) */
const byName = {}; SEGS.forEach(s => { if (!s.name || s.name === '서촌 골목' || s.kind > 2) return; const L = Math.hypot(s.bx - s.ax, s.bz - s.az); (byName[s.name] = byName[s.name] || []).push({ s, L }); });
const SIGNG = new THREE.Group(); SIGNG.userData.keep = true; OUT.add(SIGNG);
Object.keys(byName).forEach(name => {
  const list = byName[name].sort((a, b) => b.L - a.L), total = list.reduce((a, b) => a + b.L, 0), n = total > 120 ? 2 : 1;
  if (total < 25) return;   // 짧은 골목 이름판은 생략(꼭 필요한 표지만)
  list.slice(0, n).forEach(({ s }) => {
    if (inMarketBox((s.ax + s.bx) / 2, (s.az + s.bz) / 2)) return;
    const t = .5, x = s.ax + (s.bx - s.ax) * t, z = s.az + (s.bz - s.az) * t, L = Math.hypot(s.bx - s.ax, s.bz - s.az), nx = -(s.bz - s.az) / L, nz = (s.bx - s.ax) / L;
    const px = x + nx * (s.hw + .25), pz = z + nz * (s.hw + .25);
    W.cyl(Z, px, 0, pz, .045, 2.6, 0x4a4f57, 6);
    const ew = Math.abs(s.bx - s.ax) > Math.abs(s.bz - s.az), face = ew ? 'S' : 'E';
    const m = W.sign(SIGNG, name, px, 2.35, pz, face, { w: Math.min(3.2, .7 + name.length * .3), h: .42, bg: 0x2f4b8c, fg: 0xffffff }); if (m) m.userData.keep = true;
  });
});
{ const m = W.flushZone(Z); if (m) { m.userData.keep = true; OUT.add(m); } }

W.setOff(0, 0);
api.seochonReal = { segs: SEGS.length, blds: nB };
});
})();
