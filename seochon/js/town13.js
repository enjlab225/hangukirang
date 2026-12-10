/* 한국이랑 · 서촌이랑 동네 기능 13: 밤의 불빛 다듬기 — 세종마을 청사초롱 불, 광장 트리 전구 반짝임, 경복궁역 3호선 표지 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, hooks = G.hooks;
const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), qf = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), v = new THREE.Vector3(), sc = new THREE.Vector3();

/* 1) 청사초롱: 밤이면 등마다 은은한 빛 무리가 생기고, 등 아래 길바닥이 따뜻하게 밝아진다(음식문화거리 양쪽 줄) */
const LN = []; [-.75, 7.75].forEach(lz => { for (let x = -73.4; x >= -111.2; x -= 2.5) LN.push([x, lz]); });
const nightG = new THREE.Group(); nightG.visible = false; G.outG.add(nightG);
const halo = new THREE.InstancedMesh(W.uSphLo, new THREE.MeshBasicMaterial({ color: 0xffc56a, transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending }), LN.length);
LN.forEach((p, i) => { m4.compose(v.set(p[0], 2.84, p[1]), q0, sc.set(.42, .5, .42)); halo.setMatrixAt(i, m4); }); halo.frustumCulled = false; halo.renderOrder = 3; nightG.add(halo);
const pool = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 18), new THREE.MeshBasicMaterial({ color: 0xffc77a, map: HG.world.poolMap, transparent: true, opacity: .14, depthWrite: false, blending: THREE.AdditiveBlending }), LN.length);
LN.forEach((p, i) => { m4.compose(v.set(p[0], .05, p[1] + (p[1] < 3 ? 1.5 : -1.5)), qf, sc.set(1.5, 1.9, 1)); pool.setMatrixAt(i, m4); }); pool.frustumCulled = false; pool.renderOrder = 2; nightG.add(pool);

/* 2) 광장 트리: 전구가 서로 다른 박자로 부드럽게 밝아졌다 어두워진다(트리가 켜져 있는 기간에만) */
const TR = D.tree, bulbs = [], cols = [0xfff1c2, 0xff8a6a, 0x9fdcff, 0xffb3d1, 0xffe27a];
const treeG = new THREE.Group(); treeG.visible = false; G.outG.add(treeG);
for (let i = 0; i < 16; i++) {
  const t = (i + .3) / 16, a = i * 2.39 + 1.1, r = 1.26 * (1 - t) + .16, m = new THREE.Mesh(W.uSphLo, new THREE.MeshBasicMaterial({ color: cols[i % 5], transparent: true, opacity: .9 }));
  m.position.set(TR.x + Math.cos(a) * r, 1.0 + t * 3.6, TR.z + Math.sin(a) * r); treeG.add(m);
  const h = new THREE.Mesh(W.uSphLo, new THREE.MeshBasicMaterial({ color: cols[i % 5], transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending })); h.position.copy(m.position); h.renderOrder = 3; treeG.add(h);
  bulbs.push({ m, h, ph: i * 1.7, sp: .9 + (i % 4) * .22 });
}

/* 3) 경복궁역 표지: 지하철 3호선(주황) 둥근 표지와 역 이름 기둥. 안내소 옆, 서쪽으로 걷는 사람이 읽는 방향 */
const K = D.kiosk, px = K.x + .1, pz = K.z - 1.55;
W.box('st3sign', px, 0, pz, .34, 2.9, .34, 0x2b2f36); W.box('st3sign', px, 2.9, pz, .42, .06, .42, 0x1d2026);
const zm = W.flushZone('st3sign'); if (zm) G.outG.add(zm);
const disc = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .06, 24), new THREE.MeshBasicMaterial({ color: 0xf08a24 })); disc.rotation.z = Math.PI / 2; disc.position.set(px + .2, 2.45, pz); G.outG.add(disc);
W.sign(G.outG, '3', px + .235, 2.45, pz, 'E', { w: .34, h: .34, bg: 0xf08a24, fg: 0xffffff });
W.sign(G.outG, '경복궁역', px + .18, 1.9, pz, 'E', { w: .32, h: .62, bg: 0x2b2f36, fg: 0xffffff, vertical: true });
W.sign(G.outG, '2번 출구', px + .18, 1.28, pz, 'E', { w: .32, h: .3, bg: 0xf08a24, fg: 0xffffff });

let lit = false, tOn = false;
hooks.update.push(() => {
  const night = X.isNight() && !G.indoor(); if (night !== lit) { lit = night; nightG.visible = night; }
  const on = !G.indoor() && !!(api.treeLit && api.treeLit()) && P.z > -10 && P.x > -30; if (on !== tOn) { tOn = on; treeG.visible = on; }
  if (on) { const t = P.time; bulbs.forEach(b => { const k = .5 + .5 * Math.sin(t * b.sp + b.ph), e = k * k * (3 - 2 * k); b.m.scale.setScalar(.055 + .035 * e); b.m.material.opacity = .55 + .45 * e; b.h.scale.setScalar(.14 + .2 * e); b.h.material.opacity = .08 + .2 * e; }); }
});
api.lights13 = { lanterns: () => nightG.visible, tree: () => treeG.visible, bulbs: () => bulbs.map(b => +b.m.scale.x.toFixed(3)), n: LN.length };
});
})();
