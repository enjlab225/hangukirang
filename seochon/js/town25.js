/* 한국이랑 · 서촌이랑 동네 기능 25: 경복궁 안 재미
   - 박석 바닥: 흥례문~근정전 마당과 침전 뒷마당에 크기가 제각각인 화강암 판석(어도 가운데 줄은 그대로 밝은 돌)
   - 연못가 버드나무: 경회루 연못·향원정 연못 물가에 늘어진 가지(가을빛 연두)
   - 튀어 오르는 잉어: 연못 가까이 있으면 가끔 한 마리가 물 위로 뛰었다 떨어지고, 물을 누르면 그 자리에서 뛴다
   - 앉는 벤치: data.js seats의 pb1~pb8(모양만 여기서 그린다)
   - 숨은 물건 찾기: 갓·노리개·비녀·버선·다듬이 방망이·부채·장승·하회탈·방패연·마패. 10개를 모두 찾으면 한 번만 100냥
   모든 모형은 게임 속 단순 모형이다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, W = G.W, P = G.P, S = G.S(), D = G.D, hooks = G.hooks, el = G.el, btn = G.btn, C = W.C;
const Z = 'pal3';
let seed = 20261208; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const HUNT = D.palaceHunt;
const GH = { x1: (D.realMap && D.realMap.on && D.realMap.links) ? -58.4 : -72, x2: -23, z1: -120, z2: -72 }, GHI = { x1: -52, x2: -29, z1: -99.5, z2: -84.5 };   // 경회루 연못과 누각 터(피한다)
const HY = { x: -2, z: -172, r: 11, isl: 4.4 };

/* ---------- 박석: 한 장(4칸)에 판석 여러 줄. 위아래·좌우가 이어지게 그린다 ---------- */
const TILE = 4;
function pavingTex() {
  const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
  g.fillStyle = '#8d8676'; g.fillRect(0, 0, N, N);
  const hs = []; let sum = 0; while (sum < N - 40) { const h = 44 + rnd() * 30; hs.push(h); sum += h; }
  const k = N / sum; let y = 0;
  hs.forEach(h0 => {
    const h = h0 * k, ws = []; let sw = 0; while (sw < N - 50) { const w = 50 + rnd() * 70; ws.push(w); sw += w; }
    const kw = N / sw, off = rnd() * N; let x = 0;
    ws.forEach(w0 => {
      const w = w0 * kw, v = 168 + rnd() * 30 | 0, warm = rnd() * 10 | 0;
      g.fillStyle = 'rgb(' + (v + warm) + ',' + (v + warm * .6 | 0) + ',' + (v - 8) + ')';
      for (const dx of [-N, 0]) { const sx = (x + off) % N + dx; g.fillRect(sx + 2, y + 2, w - 4, h - 4); if (sx + w > N) g.fillRect(sx - N + 2, y + 2, w - 4, h - 4); }
      for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(' + (rnd() < .5 ? '255,255,255' : '60,55,48') + ',' + (.05 + rnd() * .06) + ')'; const px = ((x + off + rnd() * w) % N), py = y + rnd() * h; g.fillRect(px, py, 2 + rnd() * 3, 2 + rnd() * 3); }
      x += w;
    });
    y += h;
  });
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
const paveMat = new THREE.MeshLambertMaterial({ map: pavingTex() });
function pave(x1, x2, z1, z2) {
  const w = x2 - x1, d = z2 - z1, geo = new THREE.PlaneGeometry(w, d), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w + x1) / TILE, (uv.getY(i) * d - z2) / TILE);
  const m = new THREE.Mesh(geo, paveMat); m.rotation.x = -Math.PI / 2; m.position.set((x1 + x2) / 2, .008, (z1 + z2) / 2); G.outG.add(m); return m;
}
const PAVE = [   // 어도(가운데 밝은 줄, |x| < 2.1)는 비우고 양쪽에 깐다
  [-12.6, -2.1, -33.95, -17.9], [2.1, 12.6, -33.95, -17.9],
  [-12.6, -2.1, -44.55, -37.15], [2.1, 12.6, -44.55, -37.15],
  [-16.6, -2.1, -74.2, -49.6], [2.1, 16.6, -74.2, -49.6],
  [-16.8, -4.15, -150, -98.5], [.15, 16.8, -150, -98.5]
];
PAVE.forEach(a => pave(a[0], a[1], a[2], a[3]));

/* ---------- 버드나무: 기울어진 줄기, 늘어진 가지 ---------- */
const WIL = [0xb5bf5a, 0xa9b74e, 0xc9c467, 0x93a646, 0xbcc46a];
function willow(x, z, s, toward) {
  const dx = Math.sin(toward), dz = Math.cos(toward), tx = x + dx * .7 * s, tz = z + dz * .7 * s, top = 3.1 * s;
  W.put(Z, W.gCyl(7, .7), C.trunk, (x + tx) / 2, top / 2, (z + tz) / 2, .2 * s, top + .2, .2 * s, 0, dz * .24, -dx * .24);
  [[.9, .5], [-.7, .8], [.2, -.9]].forEach(b => W.put(Z, W.gCyl(5, .5), C.trunk, tx + b[0] * .6 * s, top + .15 * s, tz + b[1] * .6 * s, .07 * s, 1.3 * s, .07 * s, 0, b[1] * .9, -b[0] * .9));
  W.ball(Z, tx, top + .35 * s, tz, 1.25 * s, .55 * s, 1.25 * s, WIL[1]);
  for (let i = 0; i < 58; i++) {
    const a = i / 58 * Math.PI * 2 + rnd() * .2, r = (.35 + rnd() * 1.35) * s, bx = tx + Math.cos(a) * r + dx * .3 * s, bz = tz + Math.sin(a) * r + dz * .3 * s;
    const y0 = top + (.5 - r / s * .28) * s, L = (1.5 + rnd() * 1.1) * s * (r > s ? 1 : .8), len = Math.min(L, y0 - 1.0);
    W.put(Z, W.gBox(), WIL[(rnd() * WIL.length) | 0], bx, y0 - len / 2, bz, .07, len, .07, a, (rnd() - .5) * .1, 0);
  }
}
const WILLOWS = [[-17.8, -109, 1, -Math.PI / 2], [-17.8, -128, .95, -Math.PI / 2], [-58, -121.5, 1.1, Math.PI], [-55.2, -71.4, 1.0, Math.PI], [-34.5, -71.1, .95, Math.PI],
  [-13.5, -165, 1, Math.PI * .8], [9.5, -166, .95, -Math.PI * .8]];
WILLOWS.forEach(w => willow(w[0], w[1], w[2], w[3]));

/* ---------- 벤치(pb1~pb8): 돌 다리에 나무 판, 등받이 ---------- */
D.seats.filter(s => s.palace).forEach(s => {
  const ns = !!s.ns, fx = Math.sin(s.h), fz = Math.cos(s.h), L = 1.8;
  const sx = ns ? L : .52, sz = ns ? .52 : L;
  W.box(Z, s.x, .3, s.z, sx, .08, sz, 0x9a6a3f);
  W.box(Z, s.x - fx * .28, .38, s.z - fz * .28, ns ? L : .07, .48, ns ? .07 : L, 0x8a5a33);
  [-.7, .7].forEach(o => W.box(Z, s.x + (ns ? o : 0), 0, s.z + (ns ? 0 : o), ns ? .14 : .46, .3, ns ? .46 : .14, 0xbdb6a6));
});

/* ---------- 숨은 물건 10개 ---------- */
const M = {};
const mat = c => M[c] || (M[c] = new THREE.MeshLambertMaterial({ color: c }));
const sph = new THREE.SphereGeometry(1, 12, 9), cylG = new THREE.CylinderGeometry(1, 1, 1, 14), box = new THREE.BoxGeometry(1, 1, 1), cone = new THREE.ConeGeometry(1, 1, 10);
function part(g, geo, c, x, y, z, sx, sy, sz, rx, ry, rz) { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx || 0, ry || 0, rz || 0); g.add(m); return m; }
const MODEL = {
  gat(g) { part(g, cylG, 0x1d1b1a, 0, .012, 0, .34, .02, .34); part(g, cylG, 0x262321, 0, .13, 0, .13, .22, .13); part(g, cylG, 0x1d1b1a, 0, .245, 0, .135, .015, .135); part(g, box, 0x2e2a27, .12, .06, .18, .012, .012, .3, 0, .5, 0); },
  norigae(g) { part(g, sph, 0xc8322a, 0, .3, 0, .06, .06, .06); part(g, box, 0x4f9a6a, 0, .2, 0, .09, .08, .03); part(g, cone, 0xd94a6a, 0, .07, 0, .05, .14, .05, Math.PI); part(g, cylG, 0xc8322a, 0, .42, 0, .008, .14, .008); part(g, cylG, 0x6b4d36, 0, .25, -.04, .02, .5, .02); },
  binyeo(g) { part(g, cylG, 0xd9b45a, 0, .02, 0, .018, .44, .018, 0, 0, Math.PI / 2); part(g, sph, 0xe6c25a, .23, .03, 0, .04, .04, .04); part(g, sph, 0x4f9a6a, .2, .05, 0, .025, .025, .025); },
  beoseon(g) { part(g, box, 0xf4f1ea, 0, .1, 0, .09, .2, .09); part(g, sph, 0xf4f1ea, .07, .04, 0, .12, .05, .06); part(g, cone, 0xf4f1ea, .19, .06, 0, .03, .07, .03, 0, 0, -1.1); part(g, box, 0xf4f1ea, .2, .1, .14, .09, .2, .09); part(g, sph, 0xf4f1ea, .27, .04, .14, .12, .05, .06); },
  dadeumi(g) { part(g, box, 0x9e978a, 0, .09, 0, .5, .18, .26); [-.06, .06].forEach((z, i) => { part(g, cylG, 0xb07a4a, 0, .21, z, .03, .38, .03, 0, 0, Math.PI / 2 + i * .1); part(g, cylG, 0x8a5a33, .22, .21, z, .022, .1, .022, 0, 0, Math.PI / 2); }); },
  buchae(g) {
    const half = new THREE.Mesh(new THREE.CircleGeometry(.22, 20, 0, Math.PI), mat(0xc8322a)); half.position.y = .2; g.add(half);
    const half2 = new THREE.Mesh(new THREE.CircleGeometry(.22, 20, Math.PI, Math.PI), mat(0x2f5fa8)); half2.position.y = .2; g.add(half2);
    [half, half2].forEach(h => { h.material = h.material.clone(); h.material.side = THREE.DoubleSide; });
    part(g, cylG, 0x8a5a33, 0, .06, 0, .015, .14, .015);
  },
  jangseung(g) { part(g, cylG, 0x8a6a4a, 0, .55, 0, .14, 1.1, .14); part(g, sph, 0x9a7a55, 0, 1.12, 0, .16, .2, .16); part(g, cylG, 0x1d1b1a, 0, 1.33, 0, .18, .12, .18); [-.06, .06].forEach(x => part(g, sph, 0x1d1b1a, x, 1.15, .14, .03, .02, .02)); part(g, box, 0xc8322a, 0, 1.03, .14, .1, .025, .02); part(g, box, 0xf4ecd8, 0, .62, .14, .07, .5, .01); },
  hahoe(g) { part(g, sph, 0xe8d2a6, 0, .12, 0, .14, .17, .06); [-.05, .05].forEach(x => part(g, box, 0x3b2a20, x, .16, .055, .04, .012, .01)); part(g, box, 0x3b2a20, 0, .06, .055, .08, .015, .01); part(g, sph, 0xd99a7a, 0, .1, .05, .03, .02, .02); },
  yeon(g) {
    const k = new THREE.Mesh(new THREE.PlaneGeometry(.42, .56), mat(0xf4f1ea)); k.material = k.material.clone(); k.material.side = THREE.DoubleSide; g.add(k);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(.08, 16), mat(0x9a6a3f)); hole.position.z = .002; g.add(hole);
    const top = new THREE.Mesh(new THREE.CircleGeometry(.1, 16, 0, Math.PI), mat(0xc8322a)); top.position.set(0, .2, .003); g.add(top);
    part(g, box, 0x8a5a33, 0, 0, .006, .01, .56, .01); part(g, box, 0x8a5a33, 0, 0, .006, .42, .01, .01);
    part(g, box, 0x2f5fa8, 0, -.45, 0, .015, .35, .005); g.rotation.z = .3;
  },
  mapae(g) { part(g, box, 0x9e978a, 0, -.05, 0, .36, .1, .3); part(g, cylG, 0xb08a3a, 0, .03, 0, .13, .02, .13); [-.05, 0, .05].forEach(x => part(g, box, 0x7a5a2a, x, .045, 0, .025, .01, .05)); part(g, cylG, 0xb08a3a, 0, .03, -.15, .03, .02, .03); }
};
if (!S.palaceHunt || !Array.isArray(S.palaceHunt.found)) S.palaceHunt = { found: [] };
const found = id => S.palaceHunt.found.indexOf(id) >= 0;
const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0, depthWrite: false });
const sparkGeo = new THREE.OctahedronGeometry(.07, 0);
HUNT.items.forEach(it => {
  const g = new THREE.Group(); MODEL[it.id](g); g.position.set(it.x, it.y, it.z); g.rotation.y = rnd() * 6.28; if (it.id === 'yeon') g.rotation.y = 0;
  if (it.id === 'jangseung' || it.id === 'hahoe') g.rotation.y = it.id === 'hahoe' ? Math.PI / 2 : -Math.PI / 2;   // 얼굴이 길 쪽을 본다
  G.outG.add(g); it.g = g;
  const sp = new THREE.Mesh(sparkGeo, sparkMat); sp.position.set(it.x, it.y + .45, it.z); G.outG.add(sp); it.spark = sp;
  g.visible = sp.visible = !found(it.id);
  const tall = it.id === 'jangseung';
  it.thing = G.addThing({ id: 'hunt:' + it.id, label: '반짝이는 물건', aria: '반짝이는 물건 줍기', x: it.x, z: it.z, ringY: .03, ringR: .45, hitY: it.y + (tall ? .7 : .25), hit: tall ? [.6, 1.4, .6] : [.8, .7, .8], labelY: it.y + (tall ? 1.6 : .8),
    ax: it.ax, az: it.az, ah: Math.atan2(it.x - it.ax, it.z - it.az), enabled: () => !found(it.id), act: () => pick(it) });
});
function pick(it) {
  if (found(it.id)) return;
  S.palaceHunt.found.push(it.id); it.g.visible = it.spark.visible = false;
  const n = S.palaceHunt.found.length, all = n >= HUNT.items.length;
  G.tone(1046, .09, 'sine', .07); G.tone(1568, .14, 'sine', .06, .09);
  let msg = it.name + '을(를) 찾았어요 (' + n + '/' + HUNT.items.length + ') · ' + it.desc;
  if (all) {
    const got = G.grant('palace-hunt', HUNT.reward);
    if (got) { setTimeout(() => { G.coinDelta('+' + HUNT.reward); G.sfx.coin(); }, 600); }
    msg = it.name + '까지 궁 안 숨은 물건 10개를 모두 찾았어요!' + (got ? ' 상으로 ' + HUNT.reward + '냥을 드려요' : '');
  }
  G.hint(msg.replace(/을\(를\)/, jo(it.name)), all ? 7000 : 6000);
  G.emit('huntFound', it, n);
  G.saveNow();
}
function jo(w) { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 ? '을' : '를'; }

/* 궁에 처음 들어오면 한 번 알려 준다(이 기기에서 한 번) */
let wasIn = false;
function huntIntro() {
  if (S.palaceHuntTold || S.palaceHunt.found.length >= HUNT.items.length) return;
  S.palaceHuntTold = 1; G.saveNow();
  setTimeout(() => G.hint('궁 안 곳곳에 갓·노리개·비녀 같은 옛 물건 10개가 숨어 있어요. 반짝이는 걸 모두 찾으면 ' + HUNT.reward + '냥! (엽전 버튼에서 찾은 것 보기)', 7000), 1600);
}

/* 엽전 지갑에 찾은 물건 */
const prevWallet = hooks.wallet;
hooks.wallet = sheet => {
  if (prevWallet) prevWallet(sheet);
  const n = S.palaceHunt.found.length, box2 = el('div', 'hunt');
  box2.appendChild(el('h3', '', '경복궁 숨은 물건 ' + n + '/' + HUNT.items.length + (n >= HUNT.items.length ? ' · 100냥 받음' : ' · 다 찾으면 ' + HUNT.reward + '냥')));
  const ul = el('ul', 'hunt-list');
  HUNT.items.forEach(it => { const li = el('li', found(it.id) ? 'got' : '', found(it.id) ? '✓ ' + it.name : '? ' + it.where + ' 어딘가'); li.dataset.item = it.id; ul.appendChild(li); });
  box2.appendChild(ul); sheet.appendChild(box2);
};

/* ---------- 튀어 오르는 잉어 ---------- */
const fishG = new THREE.Group(); fishG.visible = false; G.outG.add(fishG);
const fishCols = [0xe2772f, 0xf4ecd8, 0xd9a93a, 0xc8452b];
const fBody = part(fishG, sph, 0xe2772f, 0, 0, 0, .13, .1, .34);
const fTail = new THREE.Mesh(new THREE.ConeGeometry(.12, .22, 4), mat(0xe2772f)); fTail.rotation.x = -Math.PI / 2; fTail.position.z = -.4; fTail.scale.set(1, .35, 1); fishG.add(fTail);
const fFin = part(fishG, box, 0xe2772f, 0, .1, 0, .015, .08, .16);
[fBody, fTail, fFin].forEach(m => { m.material = mat(0xe2772f).clone(); });
const fishMats = [fBody.material, fTail.material, fFin.material];
const splashRings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.85, 1, 24), new THREE.MeshBasicMaterial({ color: 0xf2f8f8, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; G.outG.add(m); return { m, t: 9 }; });
const DROPS = 10, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(.04, 5, 4), new THREE.MeshBasicMaterial({ color: 0xeaf4f6, transparent: true, opacity: .85 }), DROPS);
drops.frustumCulled = false; drops.visible = false; G.outG.add(drops);
const dv = []; for (let i = 0; i < DROPS; i++) dv.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
let jump = null, nextJump = 3, dropT = 9;
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
function inGH(x, z) { return x > GH.x1 + .8 && x < GH.x2 - .8 && z > GH.z1 + .8 && z < GH.z2 - .8 && !(x > GHI.x1 && x < GHI.x2 && z > GHI.z1 && z < GHI.z2); }
function inHY(x, z) { const r = Math.hypot(x - HY.x, z - HY.z); return r > HY.isl + .6 && r < HY.r - .8; }
const inWater = (x, z) => inGH(x, z) || inHY(x, z);
function splash(x, y, z) {
  const r = splashRings.find(o => o.t > 1) || splashRings[0]; r.t = 0; r.m.position.set(x, y + .02, z);
  dropT = 0; drops.visible = true; dv.forEach(d => { const a = rnd() * 6.28, s = .6 + rnd() * .9; d.x = x; d.y = y + .05; d.z = z; d.vx = Math.cos(a) * s; d.vz = Math.sin(a) * s; d.vy = 1.6 + rnd() * 1.6; });
  if (Math.hypot(P.x - x, P.z - z) < 22) G.tone(180 + rnd() * 60, .09, 'sine', .05, 0, 90);
}
function startJump(x, z) {
  if (jump) return false;
  const pondY = inHY(x, z) ? .014 : -.02, a = rnd() * 6.28, len = 1.3 + rnd() * .5;
  let ex = x + Math.sin(a) * len, ez = z + Math.cos(a) * len; if (!inWater(ex, ez)) { ex = x - Math.sin(a) * len; ez = z - Math.cos(a) * len; if (!inWater(ex, ez)) { ex = x; ez = z; } }
  const c = fishCols[(rnd() * fishCols.length) | 0]; fishMats.forEach(m => m.color.setHex(c));
  jump = { x0: x, z0: z, x1: ex, z1: ez, y: pondY, t: 0, dur: .95 + rnd() * .25, h: .75 + rnd() * .45, landed: false };
  fishG.visible = true; splash(x, pondY, z); return true;
}
function randomWaterNear() {
  const dGH = Math.hypot(P.x - (GH.x1 + GH.x2) / 2, P.z - (GH.z1 + GH.z2) / 2), dHY = Math.hypot(P.x - HY.x, P.z - HY.z);
  for (let k = 0; k < 20; k++) {
    let x, z;
    if (dHY < dGH) { const a = rnd() * 6.28, r = HY.isl + 1 + rnd() * (HY.r - HY.isl - 2); x = HY.x + Math.cos(a) * r; z = HY.z + Math.sin(a) * r; }
    else { x = GH.x2 - 1.5 - rnd() * 14; z = GH.z1 + 2 + rnd() * (GH.z2 - GH.z1 - 4); }
    if (inWater(x, z) && Math.hypot(P.x - x, P.z - z) < 18) return [x, z];
  }
  return null;
}
/* 물을 누르면 그 자리에서 잉어가 뛴다(걷기는 원래대로) */
hooks.tap.push((x, z) => { if (G.inPalace(P.x, P.z) && inWater(x, z)) startJump(x, z); return false; });

/* ---------- 매 프레임 ---------- */
let tt = 0;
hooks.update.push(dt => {
  const inP = !G.indoor() && G.inPalace(P.x, P.z);
  if (inP && !wasIn) huntIntro(); wasIn = inP;
  if (!inP) { if (fishG.visible) { fishG.visible = false; jump = null; } return; }
  tt += dt;
  /* 반짝임: 가까이(9칸) 오면 찾지 않은 물건 위에서 살짝 */
  const tw = .5 + .5 * Math.sin(tt * 4); let anyNear = false;
  HUNT.items.forEach(it => { if (!it.spark.visible) return; const d = Math.hypot(P.x - it.x, P.z - it.z); const on = d < 9; it.spark.scale.setScalar(on ? .6 + tw * .7 : .001); it.spark.rotation.y = tt * 2; if (on) anyNear = true; });
  sparkMat.opacity = anyNear ? .35 + tw * .55 : 0;
  /* 잉어 */
  nextJump -= dt;
  if (nextJump <= 0 && !jump) { nextJump = 5 + rnd() * 5; const p = randomWaterNear(); if (p) startJump(p[0], p[1]); }
  if (jump) {
    const j = jump; j.t += dt; const k = Math.min(1, j.t / j.dur);
    const x = j.x0 + (j.x1 - j.x0) * k, z = j.z0 + (j.z1 - j.z0) * k, y = j.y - .05 + 4 * j.h * k * (1 - k);
    const yaw = Math.atan2(j.x1 - j.x0, j.z1 - j.z0), pitch = -Math.atan2(4 * j.h * (1 - 2 * k), Math.max(.3, Math.hypot(j.x1 - j.x0, j.z1 - j.z0))) * .9;
    fishG.position.set(x, y, z); fishG.rotation.set(pitch, yaw, Math.sin(tt * 18) * .15, 'YXZ');
    fTail.rotation.y = Math.sin(tt * 30) * .5;
    if (k >= 1) { splash(j.x1, j.y, j.z1); fishG.visible = false; jump = null; }
  }
  splashRings.forEach(o => { if (o.t > 1) { o.m.material.opacity = 0; return; } o.t += dt / 1.1; o.m.scale.setScalar(.15 + o.t * .9); o.m.material.opacity = .55 * (1 - o.t); });
  if (drops.visible) {
    dropT += dt;
    dv.forEach((d, i) => { d.vy -= 9 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; m4.compose(v.set(d.x, Math.max(-1, d.y), d.z), q.identity(), sc.setScalar(d.y > 0 ? 1 : .001)); drops.setMatrixAt(i, m4); });
    drops.instanceMatrix.needsUpdate = true; if (dropT > 1) drops.visible = false;
  }
});

/* ---------- 정적 메시로 ---------- */
const mesh = W.flushZone(Z); if (mesh) G.outG.add(mesh);

api.palaceFun = { hunt: HUNT, found: () => S.palaceHunt.found.slice(), pick: id => { const it = HUNT.items.find(i => i.id === id); if (it) pick(it); }, jump: startJump, jumping: () => !!jump, inWater, willows: WILLOWS.length, pave: PAVE.length };
});
})();
