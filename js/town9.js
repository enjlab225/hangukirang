/* 한국이랑 · 서촌이랑 동네 기능 9: 경복궁 안 발자국 길안내 + 밤에 열린 가게의 불빛 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, hooks = G.hooks, clamp = G.clamp;
const S = G.S(), el = G.el, btn = G.btn;

/* ================= 발자국 길안내(궁 안) =================
   관람 입구 → 영제교 → 근정전 마당 → 서쪽 행각 → 경회루 연못가. 내 앞에서 다음 길목 쪽으로 몇 개만 보인다.
   발자국 하나를 누르면 다음 볼거리 앞까지 걸어간다. 지도에서 '광화문 출구로'를 고르면 돌아가는 발자국으로 바뀐다 */
const TR = D.palaceTrail, STOPS = TR.stops, DOUT = D.doors.find(d => d.id === 'palace-out'), EX = D.nightWalk.exit;
const N = 14, shape = [new THREE.Shape(), new THREE.Shape()]; shape[0].absellipse(0, .05, .075, .125, 0, Math.PI * 2, false, 0); shape[1].absellipse(0, -.13, .052, .055, 0, Math.PI * 2, false, 0);
const geo = new THREE.ShapeGeometry(shape, 8); geo.rotateX(-Math.PI / 2);   // 바닥에 눕힌다. 발끝이 -z
const mat = new THREE.MeshBasicMaterial({ color: 0x5a4a38, transparent: true, opacity: .3, depthWrite: false });
const mesh = new THREE.InstancedMesh(geo, mat, N); mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.count = 0; G.outG.add(mesh);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v3 = new THREE.Vector3(), one = new THREE.Vector3(1.75, 1, 1.75), up = new THREE.Vector3(0, 1, 0);
let prints = [], exitMode = false, lastX = 1e9, lastZ = 1e9, target = null, done = false, toStop = [];
/* 본선: 볼거리들을 실제 보행로로 이은 선과, 선 위의 거리 */
const line = [{ x: TR.start.x, z: TR.start.z }], stopAt = [];
STOPS.forEach(s => { (s.via || []).concat([s]).forEach(w => { const a = line[line.length - 1]; G.findPath(a.x, a.z, w.x, w.z).forEach(p => line.push({ x: p.x, z: p.z })); }); stopAt.push(line.length - 1); });
const cum = [0]; for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].z - line[i - 1].z));
function progress() { let best = 0, bd = 1e9; for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], L = cum[i + 1] - cum[i] || 1, t = clamp(((P.x - a.x) * (b.x - a.x) + (P.z - a.z) * (b.z - a.z)) / (L * L), 0, 1), d = Math.hypot(P.x - (a.x + (b.x - a.x) * t), P.z - (a.z + (b.z - a.z) * t)); if (d < bd - .01) { bd = d; best = cum[i] + L * t; } } return best; }
function nextStop() { const pr = progress(); for (let k = 0; k < STOPS.length; k++) if (cum[stopAt[k]] > pr + 2.2) return k; return -1; }
function exitPoint() { const a = { x: EX.x, z: EX.z + .85, name: '출구' }, b = { x: DOUT.ax, z: DOUT.az, name: '나가는 곳' }, la = G.pathLen(P.x, P.z, G.findPath(P.x, P.z, a.x, a.z)), lb = G.pathLen(P.x, P.z, G.findPath(P.x, P.z, b.x, b.z)); return la < lb ? a : b; }
function rebuild() {
  prints = []; target = null; done = false;
  let pts = [];
  if (exitMode) { target = exitPoint(); pts = G.findPath(P.x, P.z, target.x, target.z); toStop = pts.slice(); }
  else { const pr = progress(), k = nextStop(); if (k < 0) { done = true; mesh.count = 0; toStop = []; return; } target = STOPS[k];
    /* 본선을 따라간다: 본선에서 벗어나 있으면 먼저 본선의 다음 점까지, 그다음은 본선대로. 다음 길목 너머로도 조금 이어 보여 꺾이는 쪽이 보이게 */
    let i0 = stopAt[k]; for (let i = 1; i <= stopAt[k]; i++) if (cum[i] > pr + .6) { i0 = i; break; }
    pts = G.findPath(P.x, P.z, line[i0].x, line[i0].z); for (let i = i0 + 1; i < line.length; i++) pts.push(line[i]);
    toStop = pts.slice(0, pts.length - (line.length - 1 - stopAt[k])); }
  let px = P.x, pz = P.z, s = 1.3, side = 1, total = 0;
  for (let i = 0; i < pts.length && prints.length < N; i++) { const w = pts[i], len = Math.hypot(w.x - px, w.z - pz); if (len < .01) continue; const ux = (w.x - px) / len, uz = (w.z - pz) / len;
    while (s < len && prints.length < N && total + s < TR.ahead) { prints.push({ x: px + ux * s - uz * .2 * side, z: pz + uz * s + ux * .2 * side, h: Math.atan2(ux, uz) }); side = -side; s += TR.step; }
    total += len; s -= len; px = w.x; pz = w.z; if (total > TR.ahead) break; }
  prints.forEach((p, i) => { q.setFromAxisAngle(up, p.h + Math.PI); m4.compose(v3.set(p.x, .028, p.z), q, one); mesh.setMatrixAt(i, m4); });
  mesh.count = prints.length; mesh.instanceMatrix.needsUpdate = true;
}
hooks.update.push(() => {
  const inP = G.inPalace(P.x, P.z) && !G.indoor(); mesh.visible = inP; if (!inP) { if (exitMode) exitMode = false; lastX = 1e9; return; }
  const night = X.isNight(); mat.color.setHex(night ? 0xffdf9a : 0x5a4a38); mat.opacity = night ? .66 + .08 * Math.sin(P.time * 2) : .4;   // 낮에는 은은하게, 밤에는 등불빛처럼 조금 또렷하게
  if (Math.hypot(P.x - lastX, P.z - lastZ) > .7) { lastX = P.x; lastZ = P.z; rebuild(); }
});
/* 발자국을 누르면 다음 볼거리 앞까지 걸어간다. 도착하면 멈춘다. 다른 바닥을 누르면 평소처럼 그쪽으로 간다 */
hooks.tap.push((x, z) => {
  if (!mesh.visible || !target || !prints.length) return false;
  if (!prints.some(p => Math.hypot(p.x - x, p.z - z) < .55)) return false;
  hooks.manual.forEach(f => f('route')); G.setDestination(target.x, target.z); if (toStop.length) P.path = toStop.map(p => ({ x: p.x, z: p.z })); P.auto = true; P.pathRun = true; G.sfx.pop(); return true;   // 발자국이 놓인 길 그대로 걷는다
});
api.trail = { prints: () => prints.map(p => ({ x: p.x, z: p.z })), target: () => target, done: () => done, exitMode: () => exitMode, stops: STOPS };
api.palaceExit = () => { exitMode = true; lastX = 1e9; G.hint('돌아가는 발자국이 나왔어요. 발자국을 누르면 나가는 곳 앞까지 걸어가요', 5200); };
api.palaceTour = () => { exitMode = false; lastX = 1e9; };

/* ================= 밤에 열린 가게의 불빛 =================
   밤이 되면 길가 건물이 어두워 가게가 모두 닫힌 것처럼 보였다. 들어갈 수 있는 곳은 문과 창에 불을 켠다 */
const glowG = new THREE.Group(); glowG.visible = false; G.outG.add(glowG);
const warm = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide }), pool = new THREE.MeshBasicMaterial({ color: 0xffc97a, transparent: true, opacity: .26, depthWrite: false, blending: THREE.AdditiveBlending });
for (const id in G.IN) { const s = G.IN[id].street; if (!s) continue; const out = Math.sign(s.az - s.z) || 1;   // 문에서 길 쪽
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.95), warm); door.position.set(s.x, 1.02, s.z + out * .1); glowG.add(door);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.0), warm); win.position.set(s.x + 2.0, 1.45, s.z + out * .1); glowG.add(win);
  const g = new THREE.Mesh(new THREE.CircleGeometry(1.9, 20), pool); g.rotation.x = -Math.PI / 2; g.position.set(s.ax, .045, s.az); g.renderOrder = 2; glowG.add(g);
}
hooks.update.push(() => { const on = X.isNight() && !G.indoor(); if (glowG.visible !== on) glowG.visible = on; });

/* ================= 따릉따릉(광장 풍경) =================
   초록 자전거를 탄 사람들이 광장 가장자리를 서로 다른 간격으로 지나간다. 한 명은 가끔 거치대 앞에서 내려 자전거를 세우고 걸어간다.
   길을 막지 않는다: 부딪힘이 없고, 걷는 길·길찾기에 아무 영향을 주지 않는다 */
const BK = D.bikes, bikeG = new THREE.Group(); G.outG.add(bikeG);
const GREEN = 0x3fae5a;
function bike(parent) {
  const g = new THREE.Group(); parent.add(g);
  [-.46, .46].forEach(z => { const w = W.part(g, W.uCyl, 0x23262b, 0, .31, z, .31, .05, .31); w.rotation.z = Math.PI / 2; const r = W.part(g, W.uCyl, 0xdfe6e0, 0, .31, z, .2, .055, .2); r.rotation.z = Math.PI / 2; });
  const a = W.part(g, W.uBox, GREEN, 0, .52, 0, .05, .05, .86); a.rotation.x = .28; W.part(g, W.uBox, GREEN, 0, .62, -.2, .05, .46, .05); W.part(g, W.uBox, GREEN, 0, .68, .4, .05, .56, .05);
  W.part(g, W.uBox, 0x23262b, 0, .87, -.22, .12, .04, .24); W.part(g, W.uBox, 0x23262b, 0, .97, .4, .46, .035, .035); W.part(g, W.uBox, GREEN, 0, .78, .62, .26, .2, .2);   // 안장, 손잡이, 앞 바구니
  W.part(g, W.uBox, GREEN, 0, .58, -.48, .16, .03, .34);   // 뒷바퀴 덮개(이름 자리)
  return g;
}
(function rack() {
  const zn = 'bikerack', x = BK.rack.x, z = BK.rack.z; W.box(zn, x, 0, z, 2.6, .06, .5, 0x8a8f96); [-1, -.33, .33, 1].forEach(k => { W.cyl(zn, x + k, 0, z, .03, .62, 0x8a8f96, 6); });
  W.cyl(zn, x + 1.5, 0, z, .04, 1.9, 0x3a3f47, 6); const m = W.flushZone(zn); if (m) bikeG.add(m);
  W.sign(bikeG, BK.name, x + 1.5, 1.72, z + .03, 'S', { w: 1.3, h: .36, bg: GREEN, fg: 0xffffff }); W.sign(bikeG, BK.name + ' 거치대', x - .2, .98, z + .28, 'S', { w: 1.5, h: .24, bg: 0xffffff, fg: 0x1f6b35 });
  [-1, -.33].forEach(k => { const b = bike(bikeG); b.position.set(x + k + .16, 0, z); W.sign(b, BK.name, .09, .6, -.48, 'E', { w: .34, h: .1, bg: GREEN, fg: 0xffffff }); });   // 세워 둔 자전거 두 대
})();
const riders = BK.riders.map((c, i) => {
  const root = new THREE.Group(); bikeG.add(root); const b = bike(root); W.sign(b, BK.name, .09, .6, -.48, 'E', { w: .34, h: .1, bg: GREEN, fg: 0xffffff }); W.sign(b, BK.name, -.09, .6, -.48, 'E', { w: .34, h: .1, bg: GREEN, fg: 0xffffff }).rotation.y += Math.PI;
  const A = W.buildAvatar({ top: c.top, pants: c.pants, shoe: 0x2a2320, hair: c.hair, lite: true, bun: !!c.bun }); root.add(A.root); A.root.position.set(0, .5, -.16);
  return { c, root, b, A, x: c.route[0][0], z: c.route[0][1], h: 0, i: 1, wait: c.delay, st: 'ride', t: 0, phase: 0, time: i * 3, lap: 0, speed: 0, sit: 1, reachL: .5, reachR: .5 };
});
hooks.update.push(dt => {
  const on = !G.indoor() && P.z > -8 && P.x > -30; bikeG.visible = on; if (!on) return;
  riders.forEach(r => {
    r.time += dt; const c = r.c;
    if (r.wait > 0) { r.wait -= dt; r.root.visible = r.st !== 'ride' || r.wait <= 0 || r.lap > 0; }
    else if (r.st === 'ride') {
      const t = c.route[r.i], dx = t[0] - r.x, dz = t[1] - r.z, d = Math.hypot(dx, dz);
      if (d < .2) { r.i = (r.i + 1) % c.route.length; if (r.i === 1) { r.lap++; r.wait = 2 + (r.lap * 3 + r.c.delay) % 7; }   // 한 바퀴마다 다른 간격
        if (c.park && r.i === 2 && r.lap % 2 === 1) { r.st = 'park'; r.t = 0; } }
      else { const hh = Math.atan2(dx, dz); r.h += clamp(G.angDiff(hh, r.h), -dt * 3.2, dt * 3.2); const s = Math.min(d, c.speed * dt); r.x += Math.sin(r.h) * s; r.z += Math.cos(r.h) * s; if (Math.abs(G.angDiff(hh, r.h)) > 1.2) { r.x += dx / d * s * .5; r.z += dz / d * s * .5; } r.phase += dt * 7; }
    } else if (r.st === 'park') {   // 거치대 앞에서 내려 자전거를 세우고 걸어간다
      r.t += dt; if (r.t < 1.2) { r.sit = 1 - r.t / 1.2; r.A.root.position.set(-.5 * (r.t / 1.2), .5 * (1 - r.t / 1.2), -.16); }
      else if (r.t < 9) { r.sit = 0; r.speed = 1.3; r.phase += dt * 5; r.A.root.position.x = -.5; r.A.root.position.z -= dt * 1.3 * .0; r.wx = (r.wx || 0) + dt * 1.3; r.A.root.position.set(-.5 - Math.min(r.wx, .8), 0, -.16 - Math.max(0, r.wx - .8)); r.A.root.rotation.y = Math.PI; }
      else { r.st = 'ride'; r.sit = 1; r.speed = 0; r.wx = 0; r.A.root.position.set(0, .5, -.16); r.A.root.rotation.y = 0; r.wait = 3; }
    }
    r.root.position.set(r.x, 0, r.z); r.root.rotation.y = r.h; r.reachL = r.reachR = r.sit > .5 ? .5 : 0; W.poseAvatar(r.A, r);
  });
});
api.bikes = { riders, rack: BK.rack };

/* ================= 따릉따릉 대여: 광화문 두 바퀴 =================
   거치대를 누르면 값 한 줄만 뜬다. 계산은 한 번(주문 번호로 중복을 막는다). 타면 정해진 길을 자동으로 정확히 두 바퀴 돌고 같은 거치대에 세운다.
   도중에 그만 타면 그 자리에서 내리고 자전거는 거치대로 돌아간다(환불 없음, 추가 차감 없음). 타던 중 새로고침하면 거치대에서 남은 바퀴를 이어 탄다 */
const RT = BK.rental, LOOP = RT.loop, HOME = RT.home;
const ride = { on: false, i: 0, lap: 0, v: 0, k: 0, ending: false, id: null };
const myBike = bike(G.avatar.root); myBike.visible = false; W.sign(myBike, BK.name, .09, .6, -.48, 'E', { w: .34, h: .1, bg: GREEN, fg: 0xffffff });
let rackOpen = false;
const rackT = G.addThing({ id: 'bikerack', label: BK.name + ' 거치대', aria: BK.name + ' 빌리기 · 광화문 두 바퀴 ' + RT.price + '냥', x: BK.rack.x, z: BK.rack.z, ringY: .03, ringR: 1.1, hitY: .7, hit: [3.0, 1.5, 1.1], labelY: 1.35, ax: HOME.x, az: HOME.z, ah: Math.PI,
  enabled: () => !ride.on, act: () => { rackOpen = true; G.hideHint(); G.renderCtx(); } });
function startRide(resume) {
  ride.on = true; ride.i = 0; ride.v = 0; ride.k = 0; ride.ending = false; rackOpen = false; P.path = []; P.pending = null; myBike.visible = true;
  G.tone(1320, .09, 'sine', .06); G.tone(1320, .12, 'sine', .06, .16); G.renderCtx();
  G.hint(resume ? BK.name + '을 타던 중이었어요. 남은 바퀴를 이어 타요' : '광화문을 두 바퀴 돌고 거치대로 돌아와요. 자동으로 가요', 4800);
}
function rent() {
  if (ride.on) return;
  if (api.skate && api.skate()) { G.hint('스케이트를 데스크에 반납한 뒤에 탈 수 있어요', 4200); return; }
  const id = 'bike-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), r = G.charge(id, RT.price);
  if (r === 'short') { G.hint(G.shortMsg(RT.price, BK.name + ' 두 바퀴'), 5200); return; } if (r !== 'ok') return;
  G.coinDelta('-' + RT.price); G.sfx.coin(); G.stopAuto('ride'); S.bike = { id: id, lap: 0 }; ride.id = id; ride.lap = 0; G.saveNow(); startRide(false);
}
function endRide(msg) { ride.on = false; myBike.visible = false; P.sit = 0; P.reachL = P.reachR = 0; P.speed = 0; P.path = []; P.pending = null; P.lastSafe = { x: P.x, z: P.z }; G.avatar.body.position.z = 0; S.bike = null; G.saveNow(); G.renderCtx(); G.hint(msg, 4600); }
function quitRide() { if (!ride.on) return; if (!G.inWalk(P.x, P.z)) { const c = G.clampToWalk(P.x, P.z); P.x = c.x; P.z = c.z; } endRide('그 자리에서 내렸어요. ' + BK.name + '은 거치대로 돌아갔어요'); }
const prevDrive = hooks.drive;
hooks.drive = dt => {
  if (!ride.on) return prevDrive ? prevDrive(dt) : false;
  P.path = []; P.pending = null; ride.k = Math.min(1, ride.k + dt / .45);
  const t = ride.ending ? HOME : LOOP[ride.i], dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz);
  if (d < (ride.ending ? .15 : .5)) {
    if (ride.ending) { P.h += clamp(G.angDiff(Math.PI, P.h), -dt * 5, dt * 5); ride.v = 0; if (Math.abs(G.angDiff(Math.PI, P.h)) < .08) endRide('두 바퀴를 다 탔어요. ' + BK.name + '을 거치대에 세웠어요'); P.speed = 0; return true; }
    ride.i++; if (ride.i >= LOOP.length) { ride.i = 0; ride.lap++; if (S.bike) { S.bike.lap = ride.lap; G.saveNow(); } G.renderCtx(); if (ride.lap >= RT.laps) ride.ending = true; else G.tone(1320, .08, 'sine', .05); }
  } else {
    const hh = Math.atan2(dx, dz), vT = ride.k < 1 ? 0 : Math.min(RT.speed, Math.max(.9, d * 1.6)); ride.v += clamp(vT - ride.v, -dt * 5, dt * 2.4);
    P.h += clamp(G.angDiff(hh, P.h), -dt * 3.4, dt * 3.4); const st = Math.min(d, ride.v * dt), off = Math.abs(G.angDiff(hh, P.h));
    P.x += Math.sin(P.h) * st * (off > 1.2 ? .4 : 1) + (off > 1.2 ? dx / d * st * .6 : 0); P.z += Math.cos(P.h) * st * (off > 1.2 ? .4 : 1) + (off > 1.2 ? dz / d * st * .6 : 0);
    P.phase += ride.v * dt * 2; G.stats.dist += st;
  }
  P.speed = 0; P.gait = 0; P.sit = ride.k; P.reachL = P.reachR = .5 * ride.k;
  return true;
};
hooks.tap.push(() => { if (!ride.on) return false; G.hint('타는 중이에요. 내리려면 아래 "그만 타기"를 눌러요', 3000); return true; });
hooks.ctx.push(ctx => {
  if (ride.on) { const w = el('span', 'what'); w.appendChild(el('b', '', BK.name + ' · ')); w.appendChild(document.createTextNode(Math.min(RT.laps, ride.lap + 1) + '/' + RT.laps + '바퀴')); ctx.appendChild(w); ctx.appendChild(btn('sub', '그만 타기', quitRide)); return true; }
  if (!rackOpen) return false;
  const w = el('span', 'what wide'); w.appendChild(el('b', '', BK.name + ' · ')); w.appendChild(document.createTextNode('자동으로 두 바퀴 돌고 여기로 돌아와요')); ctx.appendChild(w);
  ctx.appendChild(btn('go', '광화문 두 바퀴 · ' + RT.price + '냥', rent)); ctx.appendChild(btn('sub', '닫기', () => { rackOpen = false; G.renderCtx(); })); return true;
});
hooks.update.push(() => {
  if (rackOpen && Math.hypot(P.x - HOME.x, P.z - HOME.z) > 2.8) { rackOpen = false; G.renderCtx(); }
  if (ride.on) { const b = G.avatar.body; b.position.y += .5 * ride.k; b.position.z = -.16 * ride.k; }   /* 안장 높이로 올려 앉힌다 */
});
if (S.bike && S.bike.id) {   /* 타던 중 새로고침: 다시 계산하지 않고 거치대에서 남은 바퀴를 이어 탄다 */
  if (S.bike.lap >= RT.laps || G.indoor()) { S.bike = null; }
  else { P.x = HOME.x; P.z = HOME.z; P.h = Math.PI; P.path = []; P.lastSafe = { x: P.x, z: P.z }; ride.id = S.bike.id; ride.lap = S.bike.lap || 0; setTimeout(() => startRide(true), 900); }
}
api.bikeRide = { state: ride, rent, quit: quitRide, loop: LOOP, home: HOME };
});
})();
