/* 한국이랑 · 서촌이랑 동네 기능 9: 밤에 열린 가게의 불빛 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, hooks = G.hooks, clamp = G.clamp;
const S = G.S(), el = G.el, btn = G.btn;

/* 궁 안 발자국 길안내는 없앴다(낮 관람·야간 산책 모두). 근정전·경회루·광화문 출구는 궁 안 고정 이정표(data.js signposts)로 찾는다.
   바닥을 누르는 일반 이동은 그대로다 */

/* ================= 밤에 열린 가게의 불빛 =================
   밤이 되면 길가 건물이 어두워 가게가 모두 닫힌 것처럼 보였다. 들어갈 수 있는 곳은 문과 창에 불을 켠다 */
const glowG = new THREE.Group(); glowG.visible = false; G.outG.add(glowG);
const warm = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide }), pool = new THREE.MeshBasicMaterial({ color: 0xffc97a, map: HG.world.poolMap, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending });
for (const id in G.IN) { const s = G.IN[id].street; if (!s || G.IN[id].closed) continue; const out = Math.sign(s.az - s.z) || 1;   // 문에서 길 쪽
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.95), warm); door.position.set(s.x, 1.02, s.z + out * .1); glowG.add(door);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.0), warm); win.position.set(s.x + 2.0, 1.45, s.z + out * .1); glowG.add(win);
  const g = new THREE.Mesh(new THREE.CircleGeometry(1.9, 20), pool); g.rotation.x = -Math.PI / 2; g.position.set(s.ax, .045, s.az); g.renderOrder = 2; glowG.add(g);
}
hooks.update.push(() => { const on = X.isNight() && !G.indoor(); if (glowG.visible !== on) glowG.visible = on; });

/* ================= 따릉따릉(거리 풍경) =================
   초록 자전거를 탄 사람들이 큰 대로변(세종대로 서쪽 보도, 사직로~율곡로 남쪽 가장자리)을 한 번씩 달려 지나가고 사라졌다가 잠시 뒤 다시 온다.
   한 명은 광장 서쪽 가장자리를 따라 내려와 거치대에 자전거를 세우고 걸어간다(2026-12-10 대표: 혼자 계속 빙빙 돌지 않게).
   길을 막지 않는다: 부딪힘이 없고, 걷는 길·길찾기에 아무 영향을 주지 않는다 */
const BK = D.bikes, bikeG = new THREE.Group(); G.outG.add(bikeG);
const GREEN = 0x3fae5a, BASKET = GREEN, HANJI9 = 0xf8f2e7, INK9 = 0x353a38;   // 대표가 정한 색: 실제 따릉이처럼 초록 차체·초록 바구니·초록 덮개. 로고와 글자는 자전거에 넣지 않는다(PR 11의 먹빛·호박색에서 되돌림)
const BB = HG.world.BIKE_BB;   // 크랭크 축 자리(아바타 다리가 페달을 따라가는 기준과 같은 값)
/* 페달 돌리기: 크랭크를 a만큼 돌리고 페달 발판은 늘 수평으로 둔다 */
function spinBike(g, a) { const c = g.userData.crank; if (!c) return; c.rotation.x = a; g.userData.pedals.forEach(p => { p.rotation.x = -a; }); }
function bike(parent) {
  const g = new THREE.Group(); parent.add(g);
  [-.46, .46].forEach(z => { const w = W.part(g, W.uCyl, 0x23262b, 0, .31, z, .31, .05, .31); w.rotation.z = Math.PI / 2; const r = W.part(g, W.uCyl, 0xdfe6e0, 0, .31, z, .2, .055, .2); r.rotation.z = Math.PI / 2; });
  const a = W.part(g, W.uBox, GREEN, 0, .52, 0, .05, .05, .86); a.rotation.x = .28; W.part(g, W.uBox, GREEN, 0, .56, -.08, .05, .36, .05); W.part(g, W.uBox, GREEN, 0, .68, .4, .05, .56, .05);
  /* 생활 자전거 모양: 낮은 안장, 뒤로 굽은 높은 손잡이(타는 사람 손이 닿게), 페달 크랭크 */
  W.part(g, W.uBox, 0x23262b, 0, .74, -.08, .12, .04, .24); W.part(g, W.uBox, BASKET, 0, .78, .62, .26, .2, .2);   // 안장, 앞 바구니
  W.part(g, W.uBox, 0x23262b, 0, .975, .35, .04, .04, .12); W.part(g, W.uBox, 0x23262b, 0, .99, .3, .5, .035, .035);   // 손잡이 기둥, 가로대
  [-1, 1].forEach(k => W.part(g, W.uBox, 0x23262b, k * .22, .98, .25, .04, .04, .11));   // 뒤로 굽은 손잡이(손 자리: x ±.22, z .22)
  const crank = new THREE.Group(); crank.position.set(0, BB.y, BB.z); g.add(crank); const pedals = [];
  W.part(crank, W.uCyl, 0x8a8f96, -.07, 0, 0, .085, .015, .085).rotation.z = Math.PI / 2;   // 앞 톱니
  [1, -1].forEach(k => { const y = -k * BB.r; W.part(crank, W.uBox, 0x8a8f96, k * .1, y / 2, 0, .02, BB.r, .025);   // 크랭크 팔(왼쪽은 아래, 오른쪽은 위에서 시작)
    const pd = new THREE.Group(); pd.position.set(k * .13, y, 0); crank.add(pd); W.part(pd, W.uBox, 0x23262b, 0, 0, 0, .08, .022, .05); pedals.push(pd); });
  g.userData.crank = crank; g.userData.pedals = pedals;
  W.part(g, W.uBox, BASKET, 0, .58, -.48, .16, .03, .34);   // 뒷바퀴 덮개
  return g;
}
(function rack() {
  const zn = 'bikerack', x = BK.rack.x, z = BK.rack.z; W.box(zn, x, 0, z, 2.6, .06, .5, 0x8a8f96); [-1, -.33, .33, 1].forEach(k => { W.cyl(zn, x + k, 0, z, .03, .62, 0x8a8f96, 6); });
  const m = W.flushZone(zn); if (m) bikeG.add(m);
  /* '자전거 대여소' 판은 거치대 표지와 겹쳐 2026-12-10 뺌(안내판 정리) */ W.sign(bikeG, BK.name + ' 거치대', x - .2, .98, z + .28, 'S', { w: 1.5, h: .24, bg: HANJI9, fg: INK9 });
  [-1, -.33].forEach(k => { const b = bike(bikeG); b.position.set(x + k + .16, 0, z); });   // 세워 둔 자전거 두 대
})();
/* 지나가는 길(실제 축척 좌표, plaza-real.js 뒤). 걷는 사람(streetfolk.js) 줄과 겹치지 않는 가운데쯤 선 */
const RIDE_WAYS = {
  sjd: [[-9.0, 150], [-9.0, 289]],                                   // 세종대로 서쪽 보도, 남쪽으로
  sjdN: [[-10.2, 288], [-10.2, 150]],                                // 같은 보도, 대한문 앞에서 북쪽으로
  ddg: [[-12, 289.6], [-76, 289.6], [-80, 279], [-98, 257.5], [-120, 241], [-135, 217]],   // 대한문 옆 덕수궁 돌담길 → 정동 로터리 → 정동길(12-10 실제 길대로)
  sajik: [[-56, 6.2], [123, 6.2], [131.5, -.6], [143.5, -10.2], [150.5, -14.7], [156, -19]],                                   // 사직로 → 율곡로, 광화문 앞을 동쪽으로
  park: [[-8.55, 8.5], [-8.55, BK.rack.z - 3]]                       // 광장 서쪽 가장자리를 내려와 거치대 앞
};
/* 갑자기 나타나거나 사라지지 않게(2026-12-10 대표): 화면 밖이거나 아주 멀 때만 나타나고 사라진다.
   길 끝이 화면 안이면 사라지지 않고 돌아서 반대로 달린다 */
const _pv = new THREE.Vector3();
function unseen(x, z) { if ((x - P.x) ** 2 + (z - P.z) ** 2 > 115 * 115) return true; _pv.set(x, 1, z).project(G.camera); return _pv.z > 1 || Math.abs(_pv.x) > 1.2 || Math.abs(_pv.y) > 1.2; }
const riderG = new THREE.Group(); G.outG.add(riderG);
const riders = BK.riders.map((c, i) => {
  const root = new THREE.Group(); riderG.add(root); const b = bike(root); root.visible = false;
  const A = W.buildAvatar({ top: c.top, pants: c.pants, shoe: 0x2a2320, hair: c.hair, lite: true, bun: !!c.bun }); root.add(A.root);
  const way = (RIDE_WAYS[c.way] || RIDE_WAYS.sjd).slice();
  return { c, way, root, b, A, x: way[0][0], z: way[0][1], h: 0, i: 1, wait: c.delay, st: 'off', t: 0, phase: 0, time: i * 3, speed: 0, sit: 1, reachL: .5, reachR: .5 };
});
function startRider(r) {
  let w = r.way; const s0 = unseen(w[0][0], w[0][1]), s1 = unseen(w[w.length - 1][0], w[w.length - 1][1]);
  if (!s0 && (r.c.park || !s1)) return false;   // 나타날 자리가 보이면 기다린다
  if (!s0) { w.reverse(); }                      // 출발점이 보이면 반대쪽 끝에서 나타난다
  r.x = w[0][0]; r.z = w[0][1]; r.i = 1; r.h = Math.atan2(w[1][0] - w[0][0], w[1][1] - w[0][1]); r.st = 'ride'; r.sit = 1; r.wx = 0; r.A.root.position.set(0, 0, 0); r.A.root.rotation.y = 0; return true;
}
hooks.update.push(dt => {
  const out = !G.indoor(); bikeG.visible = out && P.z > -40 && P.x > -90; riderG.visible = out; if (!out) return;
  riders.forEach(r => {
    r.time += dt; const c = r.c;
    if (r.st === 'off') { r.wait -= dt; if (r.wait > 0 || !startRider(r)) { r.root.visible = false; return; } }
    if (r.st === 'ride') {
      const t = r.way[r.i], dx = t[0] - r.x, dz = t[1] - r.z, d = Math.hypot(dx, dz);
      if (d < .2) { r.i++; if (r.i >= r.way.length) {
          if (c.park) { r.st = 'park'; r.t = 0; }
          else if (unseen(r.x, r.z)) { r.st = 'off'; r.wait = c.gap; }   // 끝까지 가서 화면 밖이면 사라졌다가 gap초 뒤
          else { r.way.reverse(); r.i = 1; } } }                                                                       // 끝이 화면 안이면 돌아서 다시 달린다
      else { const hh = Math.atan2(dx, dz); r.h += clamp(G.angDiff(hh, r.h), -dt * 3.2, dt * 3.2); const s = Math.min(d, c.speed * dt); r.x += dx / d * s; r.z += dz / d * s; r.phase += dt * 7; }
    } else if (r.st === 'park') {   // 거치대 앞에서 내려 자전거를 세우고 걸어간다. 화면 밖이 되면 사라진다
      r.t += dt; if (r.t < 1.2) { r.sit = 1 - r.t / 1.2; r.A.root.position.set(-.5 * (r.t / 1.2), 0, 0); }
      else if (r.t < 9) { r.sit = 0; r.speed = 1.3; r.phase += dt * 5; r.wx = (r.wx || 0) + dt * 1.3; r.A.root.position.set(-.5 - Math.min(r.wx, .8), 0, -.16 - Math.max(0, r.wx - .8)); r.A.root.rotation.y = Math.PI; }
      else { r.speed = 0; if (unseen(r.x, r.z)) { r.st = 'off'; r.wait = c.gap; r.root.visible = false; return; } }
    }
    r.root.visible = (r.x - P.x) ** 2 + (r.z - P.z) ** 2 < 120 * 120;   // 가까이(120m) 있을 때만 그린다(그 너머는 안개 속이라 작게만 보인다)
    r.root.position.set(r.x, 0, r.z); r.root.rotation.y = r.h; r.reachL = r.reachR = 0; r.rideLift = r.bike = r.sit; r.crank = r.phase; spinBike(r.b, r.phase); W.poseAvatar(r.A, r);   // 손은 손잡이, 발은 페달
  });
});
api.bikes = { riders, rack: BK.rack };

/* ================= 따릉따릉 대여: 광화문 두 바퀴 =================
   거치대를 누르면 값 한 줄만 뜬다. 계산은 한 번(주문 번호로 중복을 막는다). 타면 정해진 길을 자동으로 정확히 두 바퀴 돌고 같은 거치대에 세운다.
   도중에 그만 타면 그 자리에서 내리고 자전거는 거치대로 돌아간다(환불 없음, 추가 차감 없음). 타던 중 새로고침하면 거치대에서 남은 바퀴를 이어 탄다 */
const RT = BK.rental, LOOP = RT.loop, HOME = RT.home;
const ride = { on: false, i: 0, lap: 0, v: 0, k: 0, ending: false, id: null };
const myBike = bike(G.avatar.root); myBike.visible = false;
let rackOpen = false;
const rackT = G.addThing({ id: 'bikerack', label: BK.name + ' 거치대', aria: BK.name + ' 빌리기 · 광화문 두 바퀴 ' + RT.price + '냥', x: BK.rack.x, z: BK.rack.z, ringY: .03, ringR: 1.1, hitY: .7, hit: [3.0, 1.5, 1.1], labelY: 1.35, ax: HOME.x, az: HOME.z, ah: Math.PI,
  enabled: () => !ride.on, act: () => { rackOpen = true; G.hideHint(); G.renderCtx(); } });
function startRide(resume) {
  ride.on = true; P.rideLift = 0; ride.i = 0; ride.v = 0; ride.k = 0; ride.ending = false; rackOpen = false; P.path = []; P.pending = null; myBike.visible = true;
  G.tone(1320, .09, 'sine', .06); G.tone(1320, .12, 'sine', .06, .16); G.renderCtx();
  G.hint(resume ? BK.name + jo(BK.name, '을', '를') + ' 타던 중이었어요. 남은 바퀴를 이어 타요' : '광화문을 두 바퀴 돌고 거치대로 돌아와요. 자동으로 가요', 4800);
}
function rent() {
  if (ride.on) return;
  if (api.skate && api.skate()) { G.hint('스케이트를 데스크에 반납한 뒤에 탈 수 있어요', 4200); return; }
  const id = 'bike-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), r = G.charge(id, RT.price);
  if (r === 'short') { G.hint(G.shortMsg(RT.price, BK.name + ' 두 바퀴'), 5200); return; } if (r !== 'ok') return;
  G.coinDelta('-' + RT.price); G.sfx.coin(); G.stopAuto('ride'); S.bike = { id: id, lap: 0 }; ride.id = id; ride.lap = 0; G.saveNow(); startRide(false);
}
function landOnFoot() {
  // Both bicycle routes use a single grounded transition and clear the saddle pose immediately.
  myBike.visible = false; P.bike = 0;
  const land = G.inWalk(P.x, P.z) ? P : G.clampToWalk(P.x, P.z);
  const safe = land && G.inWalk(land.x, land.z) ? land : HOME;
  P.x = safe.x; P.z = safe.z;
  P.mode = 'free'; P.seat = null; P.atTable = false; P.sit = 0; P.rideLift = 0;
  P.reachL = P.reachR = 0; P.speed = 0; P.gait = 0; P.path = []; P.pending = null; P.auto = false;
  P.lastSafe = { x: P.x, z: P.z };
  const A = G.avatar;
  A.root.position.set(P.x, G.groundY(P.x, P.z), P.z);
  W.poseAvatar(A, P);
}
function endRide(msg) {
  ride.on = false; ride.k = 0; ride.v = 0; ride.ending = false;
  landOnFoot(); S.bike = null; G.saveNow(); G.renderCtx(); G.hint(msg, 4600);
}
function quitRide() { if (ride.on) endRide('그 자리에서 내렸어요. ' + BK.name + '은 거치대로 돌아갔어요'); }
const prevDrive = hooks.drive;
hooks.drive = dt => {
  if (trip.on) return tripDrive(dt);
  if (!ride.on) return prevDrive ? prevDrive(dt) : false;
  P.path = []; P.pending = null; ride.k = Math.min(1, ride.k + dt / .45);
  const t = ride.ending ? HOME : LOOP[ride.i], dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz);
  if (d < (ride.ending ? .15 : .5)) {
    if (ride.ending) { P.h += clamp(G.angDiff(Math.PI, P.h), -dt * 5, dt * 5); ride.v = 0; if (Math.abs(G.angDiff(Math.PI, P.h)) < .08) { endRide('두 바퀴를 다 탔어요. ' + BK.name + jo(BK.name, '을', '를') + ' 거치대에 세웠어요'); G.emit('bikeDone'); } P.speed = 0; return true; }
    ride.i++; if (ride.i >= LOOP.length) { ride.i = 0; ride.lap++; if (S.bike) { S.bike.lap = ride.lap; G.saveNow(); } G.renderCtx(); if (ride.lap >= RT.laps) ride.ending = true; else G.tone(1320, .08, 'sine', .05); }
  } else {
    const hh = Math.atan2(dx, dz), vT = ride.k < 1 ? 0 : Math.min(RT.speed, Math.max(.9, d * 1.6)); ride.v += clamp(vT - ride.v, -dt * 5, dt * 2.4);
    P.h += clamp(G.angDiff(hh, P.h), -dt * 3.4, dt * 3.4); const st = Math.min(d, ride.v * dt), off = Math.abs(G.angDiff(hh, P.h));
    P.x += Math.sin(P.h) * st * (off > 1.2 ? .4 : 1) + (off > 1.2 ? dx / d * st * .6 : 0); P.z += Math.cos(P.h) * st * (off > 1.2 ? .4 : 1) + (off > 1.2 ? dz / d * st * .6 : 0);
    P.phase += ride.v * dt * 2; G.stats.dist += st;
  }
  P.speed = 0; P.gait = 0; P.rideLift = ride.k; P.sit = ride.k; P.reachL = P.reachR = 0; P.bike = ride.k; P.crank = P.phase;
  return true;
};
hooks.tap.push(() => { if (trip.on) { G.hint(trip.paused ? '아래에서 계속 탈지, 내려서 걸을지 골라요' : '따릉이로 가는 중이에요. 내리려면 아래 "그만 타기"를 눌러요', 3000); return true; } if (!ride.on) return false; G.hint('타는 중이에요. 내리려면 아래 "그만 타기"를 눌러요', 3000); return true; });
hooks.ctx.push(ctx => {
  if (trip.on) {
    const w = el('span', 'what wide'), nm = placeName(trip.dest), left = Math.ceil(tripLeft() / TV.speed);
    w.appendChild(el('b', '', BK.name + ' · '));
    if (trip.paused) { w.appendChild(document.createTextNode(TV.sec + '초를 다 탔어요. ' + nm + '까지 약 ' + left + '초 더')); ctx.appendChild(w); ctx.appendChild(btn('go', TV.price + '냥 더 내고 계속 타기', payMore)); ctx.appendChild(btn('sub', '내려서 걷기', () => stopTrip(true))); }
    else { w.appendChild(document.createTextNode(nm + '까지 · ' + Math.max(0, Math.ceil(TV.sec - trip.t)) + '초 남음')); ctx.appendChild(w); ctx.appendChild(btn('sub', '그만 타기', () => stopTrip(false))); }
    return true;
  }
  if (ride.on) { const w = el('span', 'what'); w.appendChild(el('b', '', BK.name + ' · ')); w.appendChild(document.createTextNode(Math.min(RT.laps, ride.lap + 1) + '/' + RT.laps + '바퀴')); ctx.appendChild(w); ctx.appendChild(btn('sub', '그만 타기', quitRide)); return true; }
  if (!rackOpen) return false;
  const w = el('span', 'what wide'); w.appendChild(el('b', '', BK.name + ' · ')); w.appendChild(document.createTextNode('자동으로 두 바퀴 돌고 여기로 돌아와요')); ctx.appendChild(w);
  ctx.appendChild(btn('go', '광화문 두 바퀴 · ' + RT.price + '냥', rent)); ctx.appendChild(btn('sub', '닫기', () => { rackOpen = false; G.renderCtx(); })); return true;
});
hooks.update.push(() => {
  if (myBike.visible) spinBike(myBike, P.crank || 0);
  if (rackOpen && Math.hypot(P.x - HOME.x, P.z - HOME.z) > 2.8) { rackOpen = false; G.renderCtx(); }
});
if (S.bike && S.bike.id) {   /* 타던 중 새로고침: 다시 계산하지 않고 거치대에서 남은 바퀴를 이어 탄다 */
  if (S.bike.lap >= RT.laps || G.indoor()) { S.bike = null; }
  else { P.x = HOME.x; P.z = HOME.z; P.h = Math.PI; P.path = []; P.lastSafe = { x: P.x, z: P.z }; ride.id = S.bike.id; ride.lap = S.bike.lap || 0; setTimeout(() => startRide(true), 900); }
}
/* ================= 따릉이로 이동: 동네 골라 20냥에 20초씩 =================
   하단 이동 → 따릉이 타기 → 갈 곳(town22 목록)을 고르면 지금 자리에서 바로 탄다. 값은 탈 때 한 번(주문 번호로 중복 방지).
   길찾기 길을 따라 speed로 달리고, sec초어치(speed×sec 거리)를 달려도 못 닿으면 그 자리에 멈춰 "값 더 내고 계속 / 내려서 걷기"를 묻는다.
   닿으면 장소 방향을 보고 내린다(도착 기록·bikeDone). 그만 타면 그 자리에서 내리고 환불은 없다. 타던 중 새로고침하면 남은 초로 이어 탄다 */
function jo(w, a, b) { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 ? a : b; }   // 받침 있으면 을/은, 없으면 를/는
const TV = D.bikeTravel || { price: 20, sec: 20, speed: 7, dests: [] };
const trip = { on: false, dest: null, path: [], t: 0, v: 0, k: 0, paused: false, id: null };
const placeOf = id => D.places.find(p => p.id === id);
const placeName = p => p ? p.name : '';
function tripLeft() { let L = 0, px = P.x, pz = P.z; trip.path.forEach(w => { L += Math.hypot(w.x - px, w.z - pz); px = w.x; pz = w.z; }); return L; }
function tripCheck() {
  if (ride.on || trip.on) return '이미 따릉이를 타는 중이에요';
  if (G.indoor()) return '따릉이는 밖에서 타요. 먼저 문으로 나가요';
  if (G.inPalace(P.x, P.z)) return '경복궁 안에서는 탈 수 없어요. 광화문 출구로 나간 뒤 다시 눌러요';
  if (api.skate && api.skate()) return '스케이트를 데스크에 반납한 뒤에 탈 수 있어요';
  return '';
}
/* 갈 곳까지 길(없으면 빈 배열) */
function pathTo(p) { const c = G.clampToWalk(p.at.x, p.at.z), path = G.findPath(P.x, P.z, c.x, c.z); return path.length ? path : []; }
function estimate(id) { const p = placeOf(id); if (!p || !p.at) return null; const path = pathTo(p); if (!path.length) return { id, far: Math.hypot(P.x - p.at.x, P.z - p.at.z) < 2 ? 0 : Infinity }; let L = 0, px = P.x, pz = P.z; path.forEach(w => { L += Math.hypot(w.x - px, w.z - pz); px = w.x; pz = w.z; }); return { id, far: L, sec: Math.ceil(L / TV.speed), rides: Math.max(1, Math.ceil(L / TV.speed / TV.sec - .02)) }; }
function payId() { return 'biketrip-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36); }
function pay(what) { const id = payId(), r = G.charge(id, TV.price); if (r === 'short') { G.hint(G.shortMsg(TV.price, what), 5200); return null; } if (r !== 'ok') return null; G.coinDelta('-' + TV.price); G.sfx.coin(); return id; }
function beginTrip(p, path, t0, resume) {
  G.hooks.manual.forEach(f => f('ride')); G.stopAuto('ride');
  trip.on = true; P.rideLift = 0; trip.dest = p; trip.path = path.slice(); trip.t = t0 || 0; trip.v = 0; trip.k = 0; trip.paused = false; P.path = []; P.pending = null; myBike.visible = true;
  S.bikeTrip = { id: trip.id, dest: p.id, t: trip.t }; G.saveNow();
  G.tone(1320, .09, 'sine', .06); G.tone(1320, .12, 'sine', .06, .16); G.renderCtx();
  G.hint(resume ? (trip.t >= TV.sec ? BK.name + jo(BK.name, '을', '를') + ' ' + TV.sec + '초 다 탄 자리예요. 더 탈지, 내려서 걸을지 골라요' : BK.name + jo(BK.name, '을', '를') + ' 타던 중이었어요. 남은 ' + Math.ceil(TV.sec - trip.t) + '초를 이어 타요') : p.name + '까지 ' + BK.name + '로 가요. ' + TV.sec + '초 동안 자동으로 달려요', 4200);
}
function startTrip(id) {
  const why = tripCheck(); if (why) { G.hint(why, 4000); return false; }
  const p = placeOf(id); if (!p || !p.at) return false;
  if (Math.hypot(P.x - p.at.x, P.z - p.at.z) < 2) { G.hint('여기가 ' + p.name + '이에요', 3000); return false; }
  const path = pathTo(p); if (!path.length) { G.hint('여기서는 ' + p.name + '까지 길이 이어져 있지 않아요', 4200); return false; }
  const pid = pay(BK.name + ' ' + TV.sec + '초'); if (!pid) return false;
  trip.id = pid; beginTrip(p, path, 0, false); return true;
}
function payMore() { if (!trip.on || !trip.paused) return; const pid = pay(BK.name + ' ' + TV.sec + '초 더'); if (!pid) return; trip.id = pid; trip.t = 0; trip.paused = false; trip.path = pathTo(trip.dest).length ? pathTo(trip.dest) : trip.path; S.bikeTrip = { id: pid, dest: trip.dest.id, t: 0 }; G.saveNow(); G.renderCtx(); G.hint(trip.dest.name + '까지 이어서 달려요', 3000); }
function endTrip(msg) {
  trip.on = false; trip.paused = false; trip.k = 0; trip.v = 0;
  landOnFoot(); S.bikeTrip = null; G.saveNow(); G.renderCtx(); if (msg) G.hint(msg, 4200);
}
/* 내려서 걷기(walk=true): 내린 뒤 같은 곳까지 걸어서 길 따라가기 */
function stopTrip(walk) { if (!trip.on) return; const p = trip.dest; endTrip(walk ? '' : '그 자리에서 내렸어요. ' + BK.name + jo(BK.name, '은', '는') + ' 가까운 대여소에 반납했어요'); if (walk && api.follow) api.follow(p.id); }
let tripSave = 0;
function tripDrive(dt) {
  P.path = []; P.pending = null; trip.k = Math.min(1, trip.k + dt / .45);
  if (!trip.paused) {
    const w = trip.path[0];
    if (!w) {   // 도착: 장소 방향으로 돌아서 내린다
      const h = trip.dest.at.h == null ? P.h : trip.dest.at.h; P.h += clamp(G.angDiff(h, P.h), -dt * 5, dt * 5); trip.v = 0;
      if (Math.abs(G.angDiff(h, P.h)) < .08) { const p = trip.dest; endTrip(p.name + '에 도착했어요. ' + BK.name + jo(BK.name, '은', '는') + ' 가까운 대여소에 반납했어요'); G.emit('bikeDone'); G.emit('arrive', p); return false; }
    } else {
      const dx = w.x - P.x, dz = w.z - P.z, d = Math.hypot(dx, dz), last = trip.path.length === 1;
      if (d < (last ? .2 : .6)) trip.path.shift();
      else {
        const hh = Math.atan2(dx, dz), vT = trip.k < 1 ? 0 : Math.min(TV.speed, last ? Math.max(1, d * 1.8) : TV.speed); trip.v += clamp(vT - trip.v, -dt * 8, dt * 4);
        P.h += clamp(G.angDiff(hh, P.h), -dt * 4.2, dt * 4.2); const st = Math.min(d, trip.v * dt), off = Math.abs(G.angDiff(hh, P.h));
        P.x += off > 1 ? dx / d * st * .7 : Math.sin(P.h) * st; P.z += off > 1 ? dz / d * st * .7 : Math.cos(P.h) * st;
        P.phase += trip.v * dt * 2; G.stats.dist += st;
        trip.t += st / TV.speed;   // 탄 초 = 달린 거리 ÷ 최고 속도(출발·모퉁이에서 느린 시간은 세지 않아 목록의 '약 N초'와 맞는다)
        if (trip.t >= TV.sec && trip.path.length) { trip.paused = true; trip.v = 0; if (S.bikeTrip) S.bikeTrip.t = trip.t; G.saveNow(); G.renderCtx(); G.hint(TV.sec + '초를 다 탔어요. ' + TV.price + '냥 더 내고 계속 탈지, 내려서 걸을지 골라요', 5200); }
        tripSave += dt; if (tripSave > 1) { tripSave = 0; if (S.bikeTrip) { S.bikeTrip.t = trip.t; G.saveNow(); } G.renderCtx(); }
      }
    }
  } else trip.v = 0;
  P.speed = 0; P.gait = 0; P.rideLift = trip.k; P.sit = trip.k; P.reachL = P.reachR = 0; P.bike = trip.k; P.crank = P.phase;
  return true;
}
if (S.bikeTrip && S.bikeTrip.id && !S.bike) {   /* 타던 중 새로고침: 다시 계산하지 않고 남은 초로 이어 탄다 */
  const p = placeOf(S.bikeTrip.dest), t0 = S.bikeTrip.t || 0;
  if (!p || G.indoor()) S.bikeTrip = null;
  else setTimeout(() => { const path = pathTo(p); if (!path.length) { S.bikeTrip = null; G.saveNow(); return; } trip.id = S.bikeTrip.id; beginTrip(p, path, Math.min(t0, TV.sec), true); if (trip.t >= TV.sec) { trip.paused = true; G.renderCtx(); } }, 900);
}
api.bikeTrip = { state: trip, start: startTrip, more: payMore, stop: stopTrip, estimate, check: tripCheck, cfg: TV };
api.bikeRide = { state: ride, rent, quit: quitRide, loop: LOOP, home: HOME };
/* ----- 겨울 노천탕(D.plazaBath): 나무 테두리 · 따뜻한 물 · 김 · 수건 양머리 손님 넷(찜질방 옷, 모두 앉아서 하품·이야기·기지개·졸기·물 끼얹기, 나도 들어가 20초) ----- */
(function bath() {
  const B = D.plazaBath; if (!B) return; const x0 = B.x - B.w / 2, x1 = B.x + B.w / 2, z0 = B.z - B.d / 2, z1 = B.z + B.d / 2, top = .5, wy = .38;
  const g = new THREE.Group(); G.outG.add(g); const wood = 0x9a6b45, woodD = 0x6f4b31, stone = 0xbdb5a6;
  W.part(g, W.uBox, stone, B.x, .04, B.z, B.w + .9, .08, B.d + .9);
  [[B.x, z0 - .17, B.w + .5, .34], [B.x, z1 + .17, B.w + .5, .34]].forEach(([x, z, w, d]) => { W.part(g, W.uBox, wood, x, top / 2, z, w, top, d); W.part(g, W.uBox, woodD, x, top + .02, z, w + .02, .04, d + .02); });
  [[x0 - .17, B.z, .34, B.d], [x1 + .17, B.z, .34, B.d]].forEach(([x, z, w, d]) => { W.part(g, W.uBox, wood, x, top / 2, z, w, top, d); W.part(g, W.uBox, woodD, x, top + .02, z, w + .02, .04, d + .02); });
  const water = new THREE.Mesh(new THREE.BoxGeometry(B.w, .02, B.d), new THREE.MeshLambertMaterial({ color: 0x7ec8d3, emissive: 0x1c4a52, emissiveIntensity: .35 })); water.position.set(B.x, wy, B.z); g.add(water);
  W.part(g, W.uBox, 0x3e7d88, B.x, wy / 2, B.z, B.w, wy - .02, B.d);   // 물 아래(어두운 탕 안)
  /* 김: 하얀 덩어리가 천천히 오르며 옅어진다 */
  const steamMat = i => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false });
  const puffs = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(W.uSphLo, steamMat(i)); m.userData = { x: x0 + .4 + (i * 0.37 % 1) * (B.w - .8), z: z0 + .5 + ((i * .61) % 1) * (B.d - 1), t: i * .45 }; g.add(m); puffs.push(m); }
  /* 손님: 수건 양머리 · 찜질방 옷(반팔 윗도리 + 반바지 한 벌, 자체 디자인). 12-11 대표: 서 있는 손님 없이 모두 앉아서, 하품·이야기·기지개·졸기·물 끼얹기처럼 동작을 다양하게 */
  const JJ = [{ top: 0xe39a55, trim: 0xf7f3ea }, { top: 0xe7a6b6, trim: 0xf7f3ea }, { top: 0x9cc3dc, trim: 0xf7f3ea }];   // 호박빛 · 분홍 · 하늘(같은 색 윗도리와 반바지, 흰 테두리)
  /* 찜질방 옷 입히기: 소매를 반팔로 줄이고 팔뚝을, 바짓가랑이를 반바지로 줄이고 종아리를 드러낸다. 가슴 주머니 하나. on=false면 원래 옷 모양으로 되돌린다(내 아바타용) */
  function jjimFit(A, on, c) {
    if (!A.jj) { const skin = W.C.skin, ex = []; A.jj = { ex, keep: [] };
      [A.armL, A.armR].forEach(g => { const sl = g.children[1]; A.jj.keep.push([sl, sl.scale.y, sl.position.y]); ex.push(W.part(g, W.uCyl, skin, 0, -.155, 0, .05, .13, .05)); });
      [A.legL, A.legR].forEach(g => { const pl = g.children[0]; A.jj.keep.push([pl, pl.scale.y, pl.position.y]); ex.push(W.part(g, W.uCyl, skin, 0, -.17, 0, .055, .16, .058)); });
      A.jj.pocket = W.part(A.body, W.uBox, 0xffffff, .085, .62, .178, .07, .065, .012); ex.push(A.jj.pocket);
      A.jj.hemB = W.part(A.body, W.uCyl, 0xffffff, 0, .462, 0, .218, .022, .196); ex.push(A.jj.hemB);
      A.jj.shoes = [A.legL.children[1], A.legR.children[1]]; }
    A.jj.keep.forEach(([m, sy, py], i) => { const arm = i < 2; m.scale.y = on ? sy * (arm ? .42 : .45) : sy; m.position.y = on ? (arm ? -.058 : -.058) : py; });
    A.jj.ex.forEach(m => { m.visible = on; }); A.jj.shoes.forEach(m => { m.visible = true;   // 탕 안에서는 맨발: 신발을 숨기지 않고 살색 발로 바꾼다(12-12 대표: 발이 없어 보였음)
      if (on && !m.userData.jjMat) { m.userData.jjMat = m.material; m.userData.jjS = m.scale.clone(); m.material = W.lam(W.C.skin); m.scale.set(m.scale.x * .82, m.scale.y * .8, m.scale.z * .9); }
      else if (!on && m.userData.jjMat) { m.material = m.userData.jjMat; m.scale.copy(m.userData.jjS); m.userData.jjMat = null; } });
    if (on && c) { A.jj.pocket.material = W.lam(c.trim); A.jj.hemB.material = W.lam(c.trim); }
  }
  /* 양머리: 수건을 머리에 두르고(이마 띠) 양옆을 돌돌 말아 양 귀처럼 둥근 말이 둘. 머리 묶음(bun)은 수건 안에 감춘다(12-11 대표: 모자·번처럼 보였음) */
  function towelOn(head, T) { const tg = new THREE.Group(); head.add(tg); const TD = new THREE.Color(T).multiplyScalar(.9).getHex();
    W.part(tg, W.uSph, T, 0, .075, -.03, .318, .225, .318);                                         // 정수리를 덮는 수건
    W.part(tg, W.uCyl, TD, 0, .06, -.02, .322, .075, .322).rotation.x = -.12;                       // 이마·뒤통수를 감는 띠(접힌 단)
    [-1, 1].forEach(s => { const r = W.part(tg, W.uCyl, T, s * .2, .2, .0, .105, .19, .105); r.rotation.x = Math.PI / 2; r.rotation.z = s * .35;   // 옆으로 말린 수건(앞뒤로 누운 원통)
      W.part(tg, W.uSphLo, TD, s * .2, .2, .095, .085, .085, .03); });                               // 말린 단면(소용돌이 끝)
    return tg; }
  /* [x, z, 바라보는 쪽, 기본 자세, 동작 차례] 모두 앉아 있다. rim: 등을 탕 벽에 대고 양팔을 난간에 */
  const SPOT = [
    [x0 + .32, B.z - 1.2, Math.PI / 2, 'rim', ['rest', 'yawn', 'rest', 'rest', 'splash']],
    [x0 + .42, z0 + .42, .75, 'sit', ['talk', 'listen', 'talk', 'laugh', 'listen']],              // 북쪽 벽 둘이 마주 보고 이야기
    [B.x - .95, z0 + .32, -.45, 'sit', ['listen', 'talk', 'laugh', 'listen', 'talk']],
    [x0 + .32, B.z + .9, Math.PI / 2 - .25, 'sit', ['rest', 'stretch', 'rest', 'splash', 'yawn']],
    [B.x - 1.35, z1 - .32, Math.PI + .2, 'rim', ['doze', 'doze', 'yawn', 'doze', 'rest']],
    [x1 - .34, z0 + .9, -Math.PI / 2, 'rim', ['rest', 'stretch', 'rest', 'yawn', 'rest']] ];       // 내 자리 옆(들어오면 손 흔들어 반김)
  const towel = [0xf7f3ea, 0xf4c7d1, 0xf7f3ea, 0xcfe3f0, 0xf7f3ea, 0xf4c7d1], dress = [0, 1, 0, 2, 1, 0];
  const hairs = [0x2a2320, 0x3a2a22, 0x5a4a42, 0x2a2320, 0x8a8078, 0x3a2a22], skins = [null, null, 0xe8b996, null, 0xf1cdb0, 0xd9a882];
  const folk = SPOT.map((sp, i) => { const c = JJ[dress[i]], A = W.buildAvatar({ top: c.top, pants: c.top, shoe: 0xe9dcc0, hair: hairs[i], skin: skins[i] || undefined, lite: true, bun: false });
    towelOn(A.head, towel[i]);
    jjimFit(A, true, c); A.hole = W.part(A.head, W.uSphLo, 0x6b2a24, 0, -.105, .25, .05, .04, .03); A.hole.visible = false;   // 벌린 입(하품·이야기·웃음)
    g.add(A.root); return { A, i, sp, time: i * 1.7, speed: 0, gait: 0, wave: 0, look: 0, headY: 0, sweep: 0, reachL: 0, reachR: 0, bow: 0, phase: 0, sit: 1, act: sp[4][0], actT: i * 1.3 }; });
  const ACT_SEC = 4.2;   // 동작 하나 길이(초). 차례대로 돌아간다
  const sm = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
  const env = u => sm(0, .2, u) * (1 - sm(.78, 1, u));   // 동작 안에서 0→1→0
  /* 한 사람 그리기: 기본 자세(rim/sit) 위에 지금 동작을 얹는다 */
  function poseFolk(f, dt) {
    const A = f.A, [x, z, h, base, seq] = f.sp; f.time += dt; f.actT += dt; if (f.wave > 0) f.wave = Math.max(0, f.wave - dt);
    const n = Math.floor(f.actT / ACT_SEC), act = seq[n % seq.length], u = (f.actT % ACT_SEC) / ACT_SEC, k = env(u), t = f.time; f.act = act;
    f.reachL = f.reachR = 0; f.bow = 0;
    A.root.position.set(x, 0, z); A.root.rotation.y = h; W.poseAvatar(A, f);
    A.root.position.y = wy - .5 + Math.sin(t * 1.6 + f.i) * .012;
    let aL = base === 'rim' ? [.5, 0, 1.25] : [-.2, 0, .22], aR = base === 'rim' ? [.5, 0, -1.25] : [-.2, 0, -.22], hx = base === 'rim' ? -.12 : 0, hy = 0, hz = 0, mo = 1, eye = 1;
    const mix = (v, w, kk) => v.map((q, j) => q + (w[j] - q) * kk);
    if (act === 'rest') { hy = Math.sin(t * .45 + f.i) * .25; }
    else if (act === 'yawn') {   // 하품: 한 손으로 입을 가리고 고개를 젖히며 입을 크게
      aR = mix(aR, [-2.45, 0, .42], k); aL = mix(aL, [-.1, 0, .9], k * .6); hx -= .32 * k; mo = 1 + 2.6 * k; eye = 1 - .85 * k; }
    else if (act === 'stretch') {   // 기지개: 두 팔을 머리 위로 쭉
      aL = mix(aL, [0, 0, 2.85], k); aR = mix(aR, [0, 0, -2.85], k); hx -= .22 * k; mo = 1 + 1.2 * k; eye = 1 - .8 * k; }
    else if (act === 'talk') {   // 이야기: 입이 움직이고 한 손으로 손짓, 고개 끄덕
      aR = mix(aR, [-1.0 - Math.max(0, Math.sin(t * 2.3)) * .55, 0, -.15 + Math.sin(t * 1.7) * .2], k); mo = 1 + k * (.6 + .6 * Math.sin(t * 15)); hx += Math.sin(t * 3.1) * .06 * k; hy = Math.sin(t * .9) * .15 * k; }
    else if (act === 'listen') { hx += Math.max(0, Math.sin(t * 2.2)) * .12 * k; hy = .1 * k; }   // 듣기: 고개를 끄덕
    else if (act === 'laugh') { aL = mix(aL, [-.9, 0, .5], k); aR = mix(aR, [-.9, 0, -.5], k); hx -= .15 * k; mo = 1 + 1.4 * k; eye = 1 - .7 * k; A.root.position.y += Math.abs(Math.sin(t * 11)) * .02 * k; }   // 손뼉 치듯 웃기
    else if (act === 'doze') { hx += (.38 + Math.sin(t * .8) * .06) * k; hz = .15 * k; eye = 1 - .9 * k; }   // 꾸벅꾸벅 졸기
    else if (act === 'splash') {   // 두 손으로 물을 떠 어깨에 끼얹기
      const w = Math.sin(u * Math.PI * 3) * .5 + .5; aL = mix(aL, [-.6 - 1.6 * w, 0, .55 + .3 * w], k); aR = mix(aR, [-.6 - 1.6 * w, 0, -.55 - .3 * w], k); hx += .12 * k; }
    if (f.wave > 0) aR = [0, 0, -(2.5 + Math.sin(t * 13) * .35)];
    A.armL.rotation.set(aL[0], aL[1], aL[2]); A.armR.rotation.set(aR[0], aR[1], aR[2]);
    A.head.rotation.set(hx, hy, hz); const op = Math.max(0, Math.min(1, (mo - 1.15) / 1.6)); A.hole.visible = op > 0; A.mouth.visible = op < .35; if (op > 0) A.hole.scale.set(.04 + .02 * op, .02 + .055 * op, .03); if (eye < 1) A.eyes[0].scale.y = A.eyes[1].scale.y = .038 * Math.max(.12, eye);
  }
  /* 내 자리(12-12 대표): 화면을 등지지 않게 북쪽 벽 가운데를 비워 두고, 거기까지 걸어가 화면(남쪽)을 보고 앉는다 */
  const ME = [B.x + .25, z0 + .34, 0];
  const MAX = B.sec || 20, OUT = { x: B.x, z: z1 + .95 };
  /* 탈의실(12-12 대표): 노천탕 왼쪽 앞. 들어가기를 누르면 여기서 찜질방 옷으로 갈아입고 탕으로, 나올 때 여기서 원래 옷으로 갈아입고 나온다 */
  const HUT = { x: x0 - .05, z: z1 + 2.3, w: 1.6, d: 1.2, h: 1.95 }, hx0 = HUT.x - HUT.w / 2, hx1 = HUT.x + HUT.w / 2, hz0 = HUT.z - HUT.d / 2, hz1 = HUT.z + HUT.d / 2, DOOR = { x: HUT.x, z: hz1 + .55 };
  (function hut() { const wallC = 0xb98a5e, dark = 0x4a3a2c, roofC = 0x5a4636, cloth = 0x526454;
    W.part(g, W.uBox, stone, HUT.x, .04, HUT.z, HUT.w + .2, .08, HUT.d + .2);                                   // 바닥돌
    W.part(g, W.uBox, dark, HUT.x, HUT.h / 2, HUT.z - .05, HUT.w - .1, HUT.h - .1, HUT.d - .2);                   // 안쪽 어둠(문 안이 비어 보이지 않게)
    W.part(g, W.uBox, wallC, HUT.x, HUT.h / 2, hz0 + .05, HUT.w, HUT.h, .1);                                     // 뒷벽
    [hx0 + .05, hx1 - .05].forEach(x => W.part(g, W.uBox, wallC, x, HUT.h / 2, HUT.z, .1, HUT.h, HUT.d));         // 옆벽
    [hx0 + .3, hx1 - .3].forEach(x => W.part(g, W.uBox, wallC, x, HUT.h / 2, hz1 - .05, .6, HUT.h, .1));         // 앞벽 양쪽(가운데가 문)
    W.part(g, W.uBox, wallC, HUT.x, HUT.h - .2, hz1 - .05, .7, .4, .1);                                          // 문 위
    [-1, 1].forEach(s => { const r = W.part(g, W.uBox, roofC, HUT.x + s * (HUT.w / 4 + .06), HUT.h + .2, HUT.z, HUT.w / 2 + .3, .08, HUT.d + .5); r.rotation.z = -s * .38; });   // 맞배지붕
    W.part(g, W.uBox, woodD, HUT.x, HUT.h + .38, HUT.z, .12, .1, HUT.d + .5);                                    // 용마루
    [-.24, 0, .24].forEach(dx => W.part(g, W.uBox, cloth, HUT.x + dx, HUT.h - .62, hz1 + .01, .22, .66, .02));   // 문발(천 세 폭)
    W.sign(g, '탈의실', HUT.x, HUT.h + .02, hz1 + .08, 'S', { w: .9, h: .26, bg: 0xf8f2e7, fg: 0x353a38 }); })();
  (D.blocks = D.blocks || []).push({ id: 'bathhut', x1: hx0 - .15, x2: hx1 + .15, z1: hz0 - .15, z2: hz1 + .1 });
  const MY = JJ[0], MYO = { top: MY.top, pants: MY.top, collar: MY.trim };
  /* 내 양머리(12-11 대표: 나도 씌워 주기). 들어갈 때 켜고 나올 때 끈다. 머리 위 장신구(남바위)는 그동안 숨긴다 */
  const myTowel = towelOn(G.avatar.head, 0xf7f3ea); myTowel.visible = false; let hidAcc = [];
  function myTowelOn(on) { myTowel.visible = on;
    if (on) { hidAcc = G.avatar.head.children.filter(m => m.visible && m.userData && (m.userData.role === 'accset' || m.userData.role === 'gat')); hidAcc.forEach(m => { m.visible = false; }); }
    else { hidAcc.forEach(m => { m.visible = true; }); hidAcc = []; } }   // 들어가면 내 아바타도 찜질방 옷(호박빛), 나오면 원래 옷으로
  const bath = { on: false, t: 0, ph: null, k: 0, y: 0, folk }; api.plazaBath = bath;
  D.blocks.push({ id: 'plazabath', x1: x0 - .45, x2: x1 + .45, z1: z0 - .45, z2: z1 + .45 });
  /* 12-11 대표: 스케이트장처럼 누구나 걸어 들어갔다 나온다. 동쪽 입구 디딤돌로 올라가 탕에 들어가 앉고(in),
     최대 MAX초 쉬며 머리 위 남은 시간 막대(soak), 입구 옆 '나가기'나 바닥을 누르면(또는 시간이 다 되면) 다시 걸어 나온다(out) */
  const STEP = { x: B.x, z: z1 + .17, y: top + .05 };
  W.part(g, W.uBox, stone, B.x, .12, z1 + .62, 1.0, .24, .5); W.part(g, W.uBox, woodD, B.x, top + .03, z1 + .17, .9, .03, .36);   // 입구 디딤돌 · 난간 위 발판(남쪽 가운데, 광장에서 걸어오는 쪽)
  W.part(g, W.uCyl, woodD, B.x + .95, .55, z1 + .75, .035, 1.1, .035);   // 입구 안내판 기둥
  W.sign(g, '노천탕 입구', B.x + .95, 1.15, z1 + .75, 'S', { w: 1.1, h: .24, bg: 0xf8f2e7, fg: 0x353a38 });
  const lerp3 = (a, b, k) => a + (b - a) * k, WADE = wy - .44;
  /* 걷는 길(12-11·12 대표): 탈의실 문 → 안에서 갈아입기(안 보임) → 문 → 디딤돌 → 난간 위에 잠깐 → 물속에 서서 → 물을 헤치고 비워 둔 자리까지 → 돌아 앉기.
     d: 그 점까지 걸리는 초, hide: 탈의실 안, swap: 옷 바꾸는 점, h: 그 점에서 바라볼 쪽(없으면 걷는 쪽) */
  const WPS = [{ x: DOOR.x, z: DOOR.z, y: 0, d: 0 }, { x: HUT.x, z: HUT.z, y: 0, d: .9, hide: 1 }, { x: HUT.x, z: HUT.z, y: 0, d: 1.4, hide: 1, swap: 1 }, { x: DOOR.x, z: DOOR.z, y: 0, d: .9, hide: 2 },
    { x: OUT.x, z: OUT.z, y: 0, d: 1.5 }, { x: B.x, z: z1 + .62, y: .24, d: .5 }, { x: B.x, z: z1 + .17, y: top + .05, d: .55 }, { x: B.x, z: z1 + .17, y: top + .05, d: .3 },
    { x: B.x + .1, z: z1 - .45, y: WADE, d: .7 }, { x: ME[0], z: z0 + 1.05, y: WADE, d: 4.4, wade: 1 }, { x: ME[0], z: ME[1], y: wy - .5, d: 1.0, h: ME[2], sit: 1 }];
  const WALL = WPS.reduce((a, w) => a + w.d, 0); let acc = 0; WPS.forEach(w => { acc += w.d; w.t = acc / WALL; });
  const IN_SEC = WALL, OUT_SEC = WALL * .85;
  function walkAt(k, out) { let i = 0; while (i < WPS.length - 2 && k > WPS[i + 1].t) i++; const a = WPS[i], b = WPS[i + 1], u = Math.max(0, Math.min(1, (k - a.t) / (b.t - a.t))), e = sm(0, 1, u);
    const up = b.y > a.y, y = up ? a.y + (b.y - a.y) * sm(.15, .7, u) + Math.sin(u * Math.PI) * .05 : a.y + (b.y - a.y) * e;   // 올라갈 때는 발을 들어 디디고, 내려갈 때는 천천히
    const move = a.x !== b.x || a.z !== b.z, sx = out ? a.x - b.x : b.x - a.x, sz = out ? a.z - b.z : b.z - a.z;
    let h = move ? Math.atan2(sx, sz) : null; if (b.h !== undefined && !out) h = u > .35 ? b.h : h; if (b.sit && out) h = Math.atan2(sx, sz);
    const hide = (b.hide === 1 && u > .55) || b.swap || (b.hide === 2 && u < .45);
    return { x: lerp3(a.x, b.x, e), z: lerp3(a.z, b.z, e), y, sit: b.sit ? sm(.25, 1, u) : 0, move, h, hide, wade: !!b.wade, dressed: k >= WPS[2].t - (WPS[2].t - WPS[1].t) * .5 }; }
  /* 옷 바꾸기: 탈의실 안(안 보일 때)에서만 */
  function wearJjim(on) { if (bath.jj === on) return; bath.jj = on;
    if (on) { jjimFit(G.avatar, true, MY); W.dressAvatar(G.avatar, MYO); myTowelOn(true); }
    else { myTowelOn(false); jjimFit(G.avatar, false); W.dressAvatar(G.avatar, D.outfits[S.rentWear || S.outfit] || D.outfits[D.startOutfit]); } }
  function enter() { if (bath.on) return; bath.on = true; bath.ph = 'in'; bath.k = 0; bath.t = 0; P.path = []; P.pending = null; P.speed = 0; P.x = DOOR.x; P.z = DOOR.z; P.h = Math.PI;
    G.sfx.pop(); G.hint('탈의실에서 찜질방 옷으로 갈아입고 노천탕에 들어가요. ' + MAX + '초 동안 몸을 녹여요', 4600); G.renderCtx(); }
  function leave(auto) { if (!bath.on || bath.ph === 'out') return; bath.ph = 'out'; bath.auto = !!auto; bath.k = 1; api.timeBar && api.timeBar.clear('bath'); G.hideHint(); G.renderCtx(); }
  function finish() { bath.on = false; bath.ph = null; P.x = DOOR.x; P.z = DOOR.z; P.h = 0; P.lastSafe = { x: P.x, z: P.z }; P.sit = 0; P.speed = 0; wearJjim(false); G.avatar.root.visible = true; G.hint(bath.auto ? MAX + '초 다 쉬었어요. 몸이 따끈해요' : '노천탕에서 나왔어요', 3200); G.renderCtx(); }
  const bathT = G.addThing({ id: 'plazabath', label: '겨울 노천탕', aria: '광화문광장 겨울 노천탕에 들어가기(' + MAX + '초)', x: B.x, z: B.z, ringY: .03, ringR: .001, hitY: .5, hit: [B.w + .6, 1.2, B.d + .6], labelY: 1.8, reach: 12, ax: DOOR.x, az: DOOR.z, ah: Math.PI, enabled: () => !bath.on, act: enter });   // 탕을 누르면 탈의실 문 앞으로 걸어가 시작
  /* 나가기: 내가 앉은 자리 바로 옆 물 위에만 뜬다(나를 따라다니지 않음) */
  G.addThing({ id: 'bathexit', reach: 18, pin: true, local: true, label: '나가기', aria: '노천탕에서 나가기', x: ME[0] + .85, z: ME[1] + .55, ringY: .03, ringR: .001, hitY: .6, hit: [.9, 1.0, .9], labelY: .95, enabled: () => bath.on && bath.ph === 'soak', act: () => leave(false) });
  const prevBathDrive = hooks.drive; hooks.drive = dt => { if (bath.on) { P.path = []; P.pending = null;
      if (bath.ph === 'in' || bath.ph === 'out') { bath.k = Math.max(0, Math.min(1, bath.k + (bath.ph === 'in' ? dt / IN_SEC : -dt / OUT_SEC))); const out = bath.ph === 'out', w = walkAt(bath.k, out); P.x = w.x; P.z = w.z; P.sit = w.sit; P.speed = w.move && w.sit < .5 ? (w.wade ? .55 : .8) : 0; P.phase += P.speed * dt * 2.4; bath.y = w.y; bath.hide = w.hide;
        wearJjim(w.dressed);   // 탈의실 안에서 갈아입는다(들어갈 땐 찜질방 옷, 나올 땐 원래 옷)
        if (w.h !== null) P.h += Math.max(-dt * 6, Math.min(dt * 6, Math.atan2(Math.sin(w.h - P.h), Math.cos(w.h - P.h))));
        if (!out && bath.k >= 1) { bath.ph = 'soak'; bath.t = 0; P.h = ME[2]; folk[5].wave = 1.4; G.hint(MAX + '초 동안 몸을 녹여요. 옆의 나가기나 바닥을 누르면 나와요', 4200); G.renderCtx(); } else if (out && bath.k <= 0) finish(); }
      else { P.speed = 0; P.sit = 1; P.x = ME[0]; P.z = ME[1]; P.h = ME[2]; bath.y = wy - .5; }
      return true; } return prevBathDrive ? prevBathDrive(dt) : false; };
  hooks.tap.unshift(() => { if (!bath.on) return false; leave(false); return true; });
  hooks.update.push(dt => {
    const near = Math.hypot(P.x - B.x, P.z - B.z) < 70 && !G.indoor(); g.visible = near; if (!near) { if (bath.on) { bath.auto = false; finish(); } return; }
    G.avatar.root.visible = !(bath.on && bath.hide);   // 탈의실 안에서는 안 보인다
    puffs.forEach(m => { const u = m.userData; u.t += dt; const k = (u.t % 4.5) / 4.5; m.position.set(u.x + Math.sin(u.t * .7) * .15, wy + .1 + k * 1.6, u.z); m.scale.setScalar(.18 + k * .35); m.material.opacity = .32 * (1 - k); });
    folk.forEach(f => poseFolk(f, dt));
    if (bath.on) { const A = G.avatar; A.root.position.y = bath.y; A.shadow.visible = bath.y > -.01 && bath.y < .02; bath.hid = true;
      if (bath.ph === 'soak') { bath.t += dt; api.timeBar && api.timeBar.set('bath', 1 - bath.t / MAX); const sk = env(Math.min(1, Math.max(0, (bath.t - .8) / 3))); A.armL.rotation.set(.5 - .5 * sk, 0, 1.25 + 1.6 * sk); A.armR.rotation.set(.5 - .5 * sk, 0, -1.25 - 1.6 * sk); A.head.rotation.x = -.2 * sk;   // 앉자마자 한 번 기지개, 그다음 난간에 팔 걸치고 쉰다
        if (bath.t >= MAX) leave(true); } }
    else if (bath.hid) { bath.hid = false; G.avatar.shadow.visible = true; }
  });
})();
});
})();
