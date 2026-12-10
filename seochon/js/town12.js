/* 한국이랑 · 서촌이랑 동네 기능 12: 통인시장의 밤 — 가게 안의 따뜻한 빛이 좌판 앞 돌바닥까지 이어지게 한다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, P = G.P, hooks = G.hooks;
/* 따뜻한 등이 따라오는 곳: 통인시장 안, 그리고 청사초롱이 걸린 세종마을 음식문화거리 */
const MX = D.market.dx, MZ = 3.5 + D.market.dz, inMk = () => !G.indoor() && P.x < -94 + MX && P.x > -140 + MX && P.z < MZ + 7 && P.z > MZ - 7;   // 시장 바탕 좌표 기준(시장을 옮기면 따라간다)
/* 좌판마다 앞바닥에 번지는 빛(밤에만) */
const stalls = D.banchan.map(b => ({ x: b.x, side: b.side })).concat([{ x: D.trayStand.x, side: D.trayStand.side }], D.marketShops.filter(m => m.x !== undefined && m.side).map(m => ({ x: m.x, side: m.side })));
const lightG = new THREE.Group(); lightG.visible = false; G.outG.add(lightG);
const NL = (D.palette && D.palette.night) || {}, PAL = G.world.PAL || {}, poolR = NL.marketPoolR || 1;   /* 호박빛은 컬러표에서: 좌판·창 둘레에만 모은다 */
const pool = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ map: HG.world.poolMap, color: PAL[NL.marketPool] !== undefined ? PAL[NL.marketPool] : 0xffc77a, transparent: true, opacity: NL.marketPoolA || .13, depthWrite: false, blending: THREE.AdditiveBlending }), stalls.length + 2);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), v = new THREE.Vector3(), sc = new THREE.Vector3();
stalls.forEach((s, i) => { const N = s.side === 'N'; m4.compose(v.set(s.x, .045, MZ + (N ? -1 : 1) * (NL.marketPoolZ || 1.3)), q, sc.set(1.5 * poolR, .75 * poolR, 1)); pool.setMatrixAt(i, m4); });
m4.compose(v.set(-131.6 + MX, .045, MZ), q, sc.set(2.4, 3.0, 1)); pool.setMatrixAt(stalls.length, m4);        // 공동 식탁 마당
m4.compose(v.set(-99.5 + MX, .045, MZ), q, sc.set(1e-4, 1e-4, 1)); pool.setMatrixAt(stalls.length + 1, m4);  // 시장 입구: 길 빛(nightPath)과 겹쳐 하얗게 뜨므로 끈다
pool.frustumCulled = false; pool.renderOrder = 2; lightG.add(pool);
/* 시장 안에 있을 때 나를 따라오는 따뜻한 등 하나: 얼굴·손·좌판이 읽히게. 늘 장면에 두고 밝기만 바꾼다 */
const lamp = new THREE.PointLight(0xffc98a, 0, 11, 1.6); lamp.position.set(-118 + MX, 3.1, MZ); G.outG.add(lamp);
const mats = [G.world.meshes.mk, G.world.meshes.court].filter(Boolean).map(m => m.material);
let lit = 0;
hooks.update.push(dt => {
  const night = X.isNight() && !G.indoor(), on = night && inMk();
  if (lightG.visible !== night) { lightG.visible = night; mats.forEach(m => m.emissive.setHex(night ? (NL.marketEmissive ? new THREE.Color(NL.marketEmissive).getHex() : 0x1d150a) : 0x000000)); }
  lit += ((on ? 1 : 0) - lit) * Math.min(1, dt * 2.2); if (lit < .004 && !on) lit = 0;
  /* 등은 나와 카메라 사이 위쪽에 둔다: 화면에 보이는 쪽(앉으면 얼굴·손·봉투)이 밝게 */
  lamp.intensity = (NL.marketLamp || 1.15) * lit;   // 컬러표 값: 얼굴·손이 읽힐 만큼만(바닥이 하얗게 뜨지 않게)
  if (lit > 0) { const c = G.camera.position, k = P.mode === 'sit' ? .55 : .35; lamp.position.set(P.x + (c.x - P.x) * k, P.mode === 'sit' ? 2.3 : 3.0, P.z + (c.z - P.z) * k); }
});
api.marketNight = { lit: () => lit, pools: stalls.length + 2, lampPos: () => [lamp.position.x, lamp.position.y, lamp.position.z] };
});
})();
