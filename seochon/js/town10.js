/* 한국이랑 · 서촌이랑 동네 기능 10: 엽전이 모자랄 때의 무료 미션, 밤에 걸어갈 곳의 빛 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn;
const dayKST = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

/* ================= 무료 미션: 복주머니 세 개 =================
   엽전이 모자랄 때만 버튼이 보인다(지갑이 0냥일 때, 값을 치르지 못했을 때). 하루에 한 번 50냥 */
const FM = D.freeMission, freeEl = document.querySelector('#free'); let lowUntil = 0;
function st() { const d = dayKST(); if (!S.free || S.free.day !== d) S.free = { day: d, on: false, found: [], paid: S.ledger.some(l => l.id === 'free-' + d) }; return S.free; }
const fmG = new THREE.Group(); fmG.visible = false; G.outG.add(fmG);
const things = FM.pouches.map((p, i) => {
  const g = new THREE.Group(); g.position.set(p.x, 0, p.z); fmG.add(g); p.g = g;
  W.part(g, W.uSphLo, 0xe2b33c, 0, .2, 0, .2, .19, .17); W.part(g, W.uSphLo, 0xc8402f, 0, .4, 0, .09, .06, .09); W.part(g, W.uBox, 0xfff3d6, 0, .34, 0, .16, .03, .16);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(.9, 20), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending })); halo.rotation.x = -Math.PI / 2; halo.position.y = .04; g.add(halo); p.halo = halo;
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(.22, 3.4), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.y = 1.9; g.add(beam); p.beam = beam;   // 멀리서도 보이는 빛기둥
  const c = G.clampToWalk(p.x, p.z);
  return G.addThing({ id: 'free:' + p.id, reach: 30, label: '빛나는 복주머니', aria: '무료 미션 복주머니 줍기', x: p.x, z: p.z, ringY: .03, ringR: .5, hitY: .5, hit: [1.2, 1.4, 1.2], labelY: 1.1, ax: c.x, az: c.z, ah: Math.atan2(p.x - c.x, p.z - c.z), enabled: () => st().on && st().found.indexOf(p.id) < 0, act: () => pick(p) });
});
function show() { const f = st(); fmG.visible = f.on; FM.pouches.forEach(p => { p.g.visible = f.on && f.found.indexOf(p.id) < 0; }); }
function pick(p) {
  const f = st(); if (!f.on || f.found.indexOf(p.id) >= 0) return; f.found.push(p.id); G.sfx.pop(); show();
  if (f.found.length >= FM.pouches.length) {
    f.on = false; const got = G.grant('free-' + f.day, FM.reward); f.paid = true; G.saveNow(); show();
    if (got) { G.coinDelta('+' + FM.reward); G.sfx.coin(); G.hint('복주머니 세 개를 다 찾았어요! ' + FM.reward + '냥을 받았어요. 지금 ' + S.coins + '냥 · 아까 고른 것을 다시 주문할 수 있어요', 6200); }
    else G.hint('복주머니를 다 찾았어요. 오늘 보상은 이미 받았어요', 4600);
  } else { G.saveNow(); const left = FM.pouches.filter(q => f.found.indexOf(q.id) < 0); G.hint('복주머니 ' + f.found.length + '/' + FM.pouches.length + ' · 다음은 ' + left[0].where + '. 빛기둥을 누르면 걸어가요', 5200); }
}
function start() {
  const f = st(); freeEl.hidden = true; lowUntil = 0; if (G.sheetOpen()) G.closeSheet();
  if (f.paid) { G.hint('오늘 무료 미션 보상은 이미 받았어요. 내일 방문하면 ' + D.grants.daily + '냥이 들어와요', 5600); return; }
  if (G.indoor()) { G.hint('먼저 문으로 나간 뒤 다시 눌러요. 무료 미션은 광화문광장에서 해요', 5200); lowUntil = performance.now() + 20000; return; }
  f.on = true; G.saveNow(); show();
  const far = Math.hypot(P.x, P.z - 40) > 5 || G.inPalace(P.x, P.z);   // 시작점은 광장 입구(이정표 앞). 복주머니는 모두 그 북쪽에 있다
  if (far && api.follow) { api.follow('plaza'); G.hint('무료 미션 시작! 광화문광장 입구까지 걸어가요. 광장 가장자리에서 빛나는 복주머니 세 개를 찾으면 ' + FM.reward + '냥', 6800); }
  else G.hint('무료 미션 시작! 광장 가장자리에서 빛나는 복주머니 세 개를 찾아요(0/3). 빛기둥을 누르면 걸어가요', 6800);
}
freeEl.addEventListener('click', start);
hooks.short = () => { if (!st().paid && !st().on) lowUntil = performance.now() + 15000; };
hooks.update.push(() => {
  const f = st(), on = performance.now() < lowUntil && !f.on && !f.paid && !G.sheetOpen(); if (freeEl.hidden === on) freeEl.hidden = !on;
  if (fmG.visible !== f.on) show();
  if (f.on) { const t = P.time; FM.pouches.forEach((p, i) => { if (!p.g.visible) return; p.halo.material.opacity = .35 + .15 * Math.sin(t * 3 + i); p.beam.rotation.y = G.camera.rotation.y; p.g.children[0].position.y = .2 + .04 * Math.sin(t * 2.4 + i); }); }
});
const prevWallet = hooks.wallet;
hooks.wallet = sheet => {
  if (prevWallet) prevWallet(sheet); const f = st();
  if (f.on) { sheet.appendChild(el('p', 'small freelog', '무료 미션 진행 중 · 복주머니 ' + f.found.length + '/' + FM.pouches.length + ' (광화문광장 가장자리)')); return; }
  if (S.coins > 0 && performance.now() > lowUntil) return;   // 0냥이거나 방금 값을 치르지 못했을 때만
  if (f.paid) { sheet.appendChild(el('p', 'small freelog', '오늘 무료 미션 보상(' + FM.reward + '냥)은 이미 받았어요. 내일 방문하면 ' + D.grants.daily + '냥이 들어와요.')); return; }
  sheet.appendChild(el('p', 'freelog', '지금 ' + S.coins + '냥이에요. 광화문광장에서 복주머니 세 개를 찾으면 ' + FM.reward + '냥을 받아요(하루 한 번).'));
  const row = el('div', 'row'); row.appendChild(btn('go', '무료 미션으로 엽전 받기', start)); sheet.appendChild(row);
};
show();
api.free = { state: st, start, pouches: FM.pouches };

/* ================= 밤에 걸어갈 곳의 빛 =================
   화면 전체를 밝히지 않고, 걸어갈 길 바닥과 이정표·갈림길에만 빛을 놓는다 */
const lightG = new THREE.Group(); lightG.visible = false; G.outG.add(lightG);
const NP = D.nightPath, pool = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0xffc27a, map: HG.world.poolMap, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending }), NP.length);
const m4 = new THREE.Matrix4(), q90 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), v = new THREE.Vector3(), sc = new THREE.Vector3();
NP.forEach((p, i) => { m4.compose(v.set(p[0], G.groundY(p[0], p[1]) + .05, p[1]), q90, sc.set(p[2], p[2], 1)); pool.setMatrixAt(i, m4); }); pool.frustumCulled = false; pool.renderOrder = 2; lightG.add(pool);
const bulb = new THREE.MeshBasicMaterial({ color: 0xffe9b0 }), glow = new THREE.MeshBasicMaterial({ color: 0xffd38a, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending });
const footGlow = new THREE.MeshBasicMaterial({ color: 0xffd38a, map: HG.world.poolMap, transparent: true, opacity: .14, depthWrite: false, blending: THREE.AdditiveBlending });   // 발치 빛은 작고 옅게: 바닥 경계가 지워지지 않게
D.signposts.forEach(sp => {   // 이정표 위의 등과 발치의 빛
  const b = new THREE.Mesh(W.uSphLo, bulb); b.scale.setScalar(.16); b.position.set(sp.x, 2.66, sp.z); lightG.add(b);
  const h = new THREE.Mesh(W.uSphLo, glow); h.scale.setScalar(.5); h.position.copy(b.position); lightG.add(h);
  const g = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20), footGlow); g.rotation.x = -Math.PI / 2; g.position.set(sp.x, .055, sp.z); g.renderOrder = 2; lightG.add(g);
});
hooks.update.push(() => { const on = X.isNight() && !G.indoor(); if (lightG.visible !== on) lightG.visible = on; const du = HG.world.detailU; if (du) du.night.value = X.isNight() ? 1 : 0; });   // 건물 유리띠 창불(world.js surfaceDetail)
api.nightLights = () => lightG.visible; api.nightPath = NP;
});
})();
