/* 한국이랑 · 서촌이랑 동네 기능 11: 광화문광장 동상(누르면 짧은 설명), 밤의 조형물 조명 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, hooks = G.hooks;

/* 동상: 가까이(9m 안)에서 누르면 앞까지 걸어가 한 줄 설명을 본다. 창은 뜨지 않는다.
   멀리서는 눌리지 않는다: 화면 위쪽(광화문)을 눌러 한 번에 걸어가는 것을 동상이 가로채지 않게 */
const SIZE = { yi: { hit: [2.3, 9.6, 2.3], hitY: 4.8, labelY: 2.6 }, sejong: { hit: [3.2, 7.0, 2.6], hitY: 3.5, labelY: 3.3 } };
D.statues.forEach(s => { const k = SIZE[s.id];
  G.addThing({ id: 'statue:' + s.id, reach: 9, label: s.name, aria: s.name + ' 설명 보기', x: s.x, z: s.z, ringY: .03, ringR: .5, hitY: k.hitY, hit: k.hit, labelY: k.labelY, ax: s.ax, az: s.az, ah: s.ah === undefined ? Math.PI : s.ah, enabled: () => true, act: () => G.hint(s.say, 6500) }); });

/* 밤의 국소 조명: 동상과 해치 발치에 빛을 놓고, 동상 자체도 아래에서 비춘 것처럼 조금 밝힌다. 화면 전체는 밝히지 않는다 */
const lightG = new THREE.Group(); lightG.visible = false; G.outG.add(lightG);
const pool = new THREE.MeshBasicMaterial({ color: 0xffd38a, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending }), lamp = new THREE.MeshBasicMaterial({ color: 0xffe9b0 });
const disc = (x, z, r) => { const g = new THREE.Mesh(new THREE.CircleGeometry(r, 24), pool); g.rotation.x = -Math.PI / 2; g.position.set(x, .06, z); g.renderOrder = 2; lightG.add(g); };
const spot = (x, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.22, .12, .22), lamp); b.position.set(x, .08, z); lightG.add(b); };
D.statues.forEach(s => { const b = D.blocks.find(k => k.id === s.id); disc(s.x, (b.z1 + b.z2) / 2 + .6, 2.4);   /* 동상 발치 빛은 받침 둘레만: 출발점 바닥 경계가 지워지지 않게 */ [[b.x1 - .25, b.z2 + .25], [b.x2 + .25, b.z2 + .25]].forEach(c => spot(c[0], c[1])); });
D.haechi.forEach(h => { disc(h.x, h.z + .9, 2.3); spot(h.x, h.z + 1.55); });
/* 2026-12-10 대표: 이순신 동상이 걸어 들어오는 나를 바라보게. 받침째 첫 화면 출발점 쪽으로 돌린다(블록 범위 안) */
{ const yi = D.statues.find(s => s.id === 'yi'), sp = D.spawn, gA = G.world.meshes.statueA.geometry; if (yi && sp && gA) { const th = Math.atan2(sp.x - yi.x, sp.z - yi.z); gA.translate(-yi.x, 0, -yi.z); gA.rotateY(th); gA.translate(yi.x, 0, yi.z); gA.computeBoundingSphere(); } }
const matA = G.world.meshes.statueA.material, matB = G.world.meshes.statueB.material;   /* 이순신은 어두운 청동, 세종대왕은 금빛 그대로 보이게 따로 밝힌다 */
hooks.update.push(() => { const on = X.isNight() && !G.indoor(); if (lightG.visible !== on) { lightG.visible = on; matA.emissive.setHex(on ? 0x1e2a24 : 0x000000); matB.emissive.setHex(on ? 0x4a3a1c : 0x000000); } });
api.statues = { lit: () => lightG.visible };
});
})();
