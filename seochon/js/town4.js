/* 한국이랑 · 서촌이랑 동네 기능 4: 크루 코스(구간 도장) 공통 부품과 인왕산 등산 미션
   공통 규칙: 리더를 눌러 합류 → 경유지를 정해진 순서로 지나야 도장 → 건너뛰거나 끝으로 바로 가면 찍히지 않음 → 중간에 떠나도 마지막 도장부터 이어감. */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn, clamp = G.clamp, angDiff = G.angDiff;
if (!S.courses) S.courses = {};
const courses = {}; let crewOpen = null;
const flag = new THREE.Group(); flag.visible = false; G.outG.add(flag);
W.part(flag, W.uCyl, 0x5f3f2b, 0, .9, 0, .03, 1.8, .03); W.part(flag, W.uBox, 0xd9482f, .26, 1.55, 0, .5, .32, .02);
const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1.1, 24), new THREE.MeshBasicMaterial({ color: 0xf08a24, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .06; ring.renderOrder = 2; flag.add(ring);

function makeCourse(id, def, ext) {
  const st = S.courses[id] || (S.courses[id] = { on: false, next: 0 });
  if (def.off && st.on) { st.on = false; st.lead = false; }   // 쉬는 코스는 이어서 접속해도 다시 시작하지 않는다(도장은 그대로)
  const C = { id, def, st, ext: ext || {}, crew: [] };
  def.crew.forEach((c, i) => {
    const A = W.buildAvatar({ top: c.top, pants: c.pants, shoe: c.shoe || 0x3a2a22, hair: c.hair, lite: true, bun: !!c.bun, hat: c.hat || 0 });
    if (c.pack) { W.part(A.body, W.uBox, c.pack, 0, .6, -.19, .26, .34, .16); W.part(A.body, W.uBox, 0x2b2320, 0, .78, -.19, .2, .04, .14); }
    G.outG.add(A.root);
    const hx = def.leader.x + (i ? (i === 1 ? -1.3 : .2) : 0), hz = def.leader.z + (i ? (i === 1 ? .9 : 1.6) : 0);
    C.crew.push({ c, A, i, x: hx, z: hz, hx, hz, h: def.leader.h + i * 1.9, speed: 0, phase: 0, gait: 0, time: i * 1.3, wave: 0, reachL: 0, reachR: 0, bow: 0, look: 0, headY: 0, path: [], tx: null, tz: null, said: 0 });
  });
  C.leaderThing = G.addThing({ id: 'crew:' + id, reach: 16, label: def.name + ' 리더', aria: def.name + ' 리더에게 말 걸기', x: def.leader.x, z: def.leader.z, ringY: .03, ringR: .5, hitY: .7, hit: [.9, 1.5, .9], labelY: 1.6, ax: def.leader.ax === undefined ? def.leader.x + 1.1 : def.leader.ax, az: def.leader.az === undefined ? def.leader.z + 1.0 : def.leader.az, ah: def.leader.ah === undefined ? -2.3 : def.leader.ah, local: () => S.courses[id].on, enabled: () => true, act: () => { crewOpen = id; G.hideHint(); G.renderCtx(); } });
  if (st.on) C.crew.forEach((m, i) => { const c = G.clampToWalk(P.x + (i - 1) * .9, P.z - .8 - i * .3, P.x, P.z); m.x = c.x; m.z = c.z; });   // 이어서 접속하면 크루도 내 곁에서 다시 출발
  if (st.on) setTimeout(() => { if (st.on && !C.go) G.hint(def.name + '와 같이 가던 중이었어요. 리더를 누르면 다시 같이 가거나 그만둘 수 있어요', 6200); }, 1600);   // 재접속: 동행은 저절로 다시 시작하지 않는다
  courses[id] = C; return C;
}
const cpName = (C, i) => C.def.cps[i].name;
function start(id) {
  const C = courses[id], st = C.st; if (st.on || C.def.off) return;
  Object.keys(courses).forEach(k => { if (k !== id && courses[k].st.on) quit(k, true); });
  st.on = true; crewOpen = null; C.stay = 0; C.go = true; C.goX = null; C.crew.forEach(m => { m.home = null; });   // go: 내 아바타도 크루와 같이 간다(동행)
  /* 집결지와 실제 출발점이 다르면: 먼저 출발점까지 같이 간다. 기록은 도착한 뒤부터 */
  const sp = C.def.start; st.lead = !!sp && Math.hypot(P.x - sp.x, P.z - sp.z) > sp.r;
  if (st.lead) { G.hint('합류! ' + sp.name + '까지 크루와 같이 가요. 기록은 거기 도착한 뒤에 시작해요. 바닥을 누르면 따로 걸어요', 6200); say(C.crew[0], C.def.lines.join); C.crew[0].wave = 1.4; G.sfx.pop(); G.saveNow(); G.renderCtx(); }
  else begin(C);
}
function begin(C) {
  const st = C.st; st.lead = false;
  G.hint(st.next > 0 ? '구간 도장 ' + st.next + '/' + C.def.cps.length + '부터 이어가요. 다음은 ' + cpName(C, st.next) : (C.def.start ? '출발점 도착! 지금부터 기록해요. ' : '같이 출발! ') + '깃발이 선 ' + cpName(C, 0) + '부터 차례로 지나요', 5600);
  if (C.ext.onStart) C.ext.onStart(C); G.sfx.pop(); G.saveNow(); G.renderCtx();
}
function quit(id, quiet) {
  const C = courses[id], st = C.st; if (!st.on) return; st.on = false; st.lead = false; C.stay = 0; crewOpen = null; flag.visible = false;
  if (C.go) { C.go = false; P.path = []; P.pending = null; P.auto = false; P.pace = 0; }   // 동행을 그만두면 내 아바타는 바로 선다
  C.crew.forEach(m => { m.path = []; m.tx = null; });
  if (!quiet) G.hint('크루에서 빠졌어요. 도장 ' + st.next + '개는 남아 있어서 광화문광장의 리더에게 가면 이어갈 수 있어요', 5200);
  if (C.ext.onQuit) C.ext.onQuit(C); G.saveNow(); G.renderCtx();
}
hooks.ctx.push(ctx => {
  if (!crewOpen) return false; const C = courses[crewOpen];
  if (C.st.on) { const w = el('span', 'what wide', C.def.name + (C.st.lead ? ' · ' + C.def.start.name + '까지 같이 가는 중(기록 전)' : ' · 구간 도장 ' + C.st.next + '/' + C.def.cps.length)); ctx.appendChild(w); if (!C.go || P.mode === 'sit') ctx.appendChild(btn('go', '같이 가기', () => { const go = () => { C.go = true; C.goX = null; crewOpen = null; G.renderCtx(); G.hint('크루와 다시 같이 가요', 3000); }; if (P.mode === 'sit') G.standUp(go); else go(); })); ctx.appendChild(btn('sub', '그만두기', () => quit(C.id))); ctx.appendChild(btn('sub', '닫기', () => { crewOpen = null; G.renderCtx(); })); }
  else if (C.def.off) { ctx.appendChild(el('span', 'what wide', C.def.name + ' · ' + C.def.off)); ctx.appendChild(btn('sub', '닫기', () => { crewOpen = null; G.renderCtx(); })); }   // 실측 지도 미리보기에서 쉬는 코스
  else ctx.appendChild(btn('go', '같이 출발', () => start(C.id)));
  return true;
});
function say(m, text) { G.say(() => G.headPos(m.A), text, 2200); }
function moveCrew(C, dt) {
  const st = C.st, def = C.def, near = Math.hypot(P.x - def.leader.x, P.z - def.leader.z) < 60 || st.on;
  C.crew.forEach(m => { m.A.root.visible = near && !G.indoor(); });
  if (!near || G.indoor()) return;
  if (C.stay > 0) C.stay -= dt;
  let cp = st.on && st.lead ? def.start : st.on && st.next < def.cps.length ? def.cps[st.next] : null; const rest = !st.lead && !!cp && !!cp.need && !st[cp.need] && st.next > 0;
  if (rest) cp = def.cps[st.next - 1];   // 아직 할 일이 남은 곳(정상)에서는 크루도 머물러 쉰다
  C.crew.forEach(m => {
    m.time += dt; if (m.wave > 0) m.wave = Math.max(0, m.wave - dt);
    let spd = 0, headY = 0, reachL = 0, reachR = 0, bow = 0;
    const pd = Math.hypot(P.x - m.x, P.z - m.z);
    if (st.on) {
      /* 다음 경유지 앞까지 먼저 가서 기다린다. 너무 멀어지면 멈춰 돌아본다 */
      /* 내가 따로 걷는 동안(동행을 풀었을 때)에는 앞서가지 않고 내 곁으로 와서 기다린다: 리더가 늘 화면 안에 있어 다시 누를 수 있다 */
      /* 기다리는 자리는 화면이 보는 쪽 앞(카메라 방향 기준): 북쪽 고정으로 두면 동쪽을 보는 길에서 리더가 화면 왼쪽 밖에 서서 누를 수 없었다 */
      const wait = !C.go && !rest, wq = wait ? { x: Math.round(P.x / 1.5) * 1.5, z: Math.round(P.z / 1.5) * 1.5 } : null, cy = Math.round(G.cam.yaw / (Math.PI / 4)) * (Math.PI / 4), wfx = Math.sin(cy), wfz = Math.cos(cy);
      const tx = wait ? wq.x + wfx * (2.1 + (m.i === 1 ? 0 : .5)) - wfz * (m.i - 1) * 1.1 : cp ? cp.x + (m.i - 1) * .9 + (rest ? 2.2 : 0) : m.hx, tz = wait ? wq.z + wfz * (2.1 + (m.i === 1 ? 0 : .5)) + wfx * (m.i - 1) * 1.1 : cp ? cp.z + (m.i === 1 ? 1.0 : -.9 + m.i * .2) + (rest ? 4.2 : 0) : m.hz;
      if (m.tx !== tx || m.tz !== tz) { m.tx = tx; m.tz = tz; const c = G.clampToWalk(tx, tz, m.x, m.z); m.path = G.inWalk(m.x, m.z) ? G.findPath(m.x, m.z, c.x, c.z) : [{ x: c.x, z: c.z }]; }
      if (pd > 42 && P.mode === 'free') { const c = G.clampToWalk(P.x + (m.i - 1) * .9, P.z + 2.2 + m.i * .4, P.x, P.z); m.x = c.x; m.z = c.z; m.tx = null; m.path = []; }   // 내가 지도로 멀리 옮겨 갔으면 크루도 곁으로 온다
      const behindMe = m.tx !== null && Math.hypot(m.tx - m.x, m.tz - m.z) > Math.hypot(m.tx - P.x, m.tz - P.z) + 1;
      const tooFar = !wait && !rest && !behindMe && pd > (C.go ? 8 : 11) + m.i * 1.5 && m.path.length;   // 앞서 있을 때만 멈춰 기다린다. 뒤처졌으면 서둘러 따라온다
      if (m.path.length && !tooFar) {
        const w = m.path[0], dx = w.x - m.x, dz = w.z - m.z, d = Math.hypot(dx, dz), behind = Math.hypot(m.tx - m.x, m.tz - m.z) > Math.hypot(m.tx - P.x, m.tz - P.z) + 1, base = def.pace || 3.4,
          sp = wait ? (pd > 6 ? 4.4 : 2.6) : C.go ? (behind ? base * 1.25 : pd < 3 + m.i ? base * 1.06 : pd < 6 + m.i ? base * .82 : base * .45) : behind ? 4.6 : pd < 5 ? 3.4 : 2.3;   // 동행 중에는 내 속도에 맞춰 몇 걸음 앞에서 간다
        if (d < .2) m.path.shift(); else { const hh = Math.atan2(dx, dz); m.h += clamp(angDiff(hh, m.h), -dt * 7, dt * 7); const s = Math.min(d, sp * dt); m.x += dx / d * s; m.z += dz / d * s; spd = sp; m.phase += sp * dt * 3.6; m.gait = sp > 3 ? .6 : 0; }
      } else {
        m.h += clamp(angDiff(Math.atan2(P.x - m.x, P.z - m.z), m.h), -dt * 5, dt * 5);
        if (tooFar && m.i === 0 && m.time - m.said > 7) { m.said = m.time; m.wave = 1.4; say(m, def.lines.wait); }
      }
    } else {
      /* 모임 장소에서 몸을 푼다 */
      const dh = Math.hypot(m.x - m.hx, m.z - m.hz);
      if (dh > .3) {   // 집결지로 돌아간다: 완주 직후에는 잠깐 곁에 머물고, 길을 따라 걷고, 내가 멀어져 안 보이면 집결지에 가 있다
        if (dh > 12 && pd > 28) { m.x = m.hx; m.z = m.hz; m.home = null; }
        else if (C.stay > 0 && dh > 3) { m.h += clamp(angDiff(Math.atan2(P.x - m.x, P.z - m.z), m.h), -dt * 5, dt * 5); }
        else { if (!m.home) m.home = G.inWalk(m.x, m.z) && dh > 3 ? G.findPath(m.x, m.z, m.hx, m.hz) : []; while (m.home.length && Math.hypot(m.home[0].x - m.x, m.home[0].z - m.z) < .25) m.home.shift(); const w = m.home[0] || { x: m.hx, z: m.hz }, dx = w.x - m.x, dz = w.z - m.z, d = Math.hypot(dx, dz) || 1, s = Math.min(d, 3 * dt); m.x += dx / d * s; m.z += dz / d * s; m.h += clamp(angDiff(Math.atan2(dx, dz), m.h), -dt * 7, dt * 7); spd = 3; m.phase += 3 * dt * 3.6; }
      }
      else { m.home = null; m.h += clamp(angDiff(m.faceH !== undefined ? m.faceH : def.leader.h + m.i * 1.9, m.h), -dt * 4, dt * 4); const c = (m.time + m.i * 2.1) % 6; if (C.ext.idle) C.ext.idle(m, c); else if (c < 2.4) { const k = Math.sin(Math.PI * c / 2.4); reachL = reachR = .9 * k; bow = m.i === 1 ? .3 * k : 0; } headY = pd < 6 ? clamp(angDiff(Math.atan2(P.x - m.x, P.z - m.z), m.h), -1, 1) : Math.sin(m.time * .6) * .4; reachL = m.reachLt !== undefined ? m.reachLt : reachL; reachR = m.reachRt !== undefined ? m.reachRt : reachR; bow = m.bowT !== undefined ? m.bowT : bow; }
    }
    const k = Math.min(1, dt * 8); m.speed = spd; m.headY += (headY - m.headY) * k; m.reachL += (reachL - m.reachL) * k; m.reachR += (reachR - m.reachR) * k; m.bow += (bow - m.bow) * k;
    m.A.root.position.set(m.x, G.groundY(m.x, m.z), m.z); m.A.root.rotation.y = m.h; W.poseAvatar(m.A, m);
  });
}
let needTold = 0;
/* 동행: 크루가 가는 곳(출발점 또는 다음 경유지)으로 내 아바타도 같이 간다. 물건을 눌러 다른 일을 하는 동안에는 기다렸다가 이어 간다 */
function accompany(C, t) {
  if (P.mode !== 'free' || P.pending) return; const d = Math.hypot(P.x - t.x, P.z - t.z);
  if (d < Math.min(1.0, t.r * .45)) return;
  if (!P.path.length || C.goX !== t.x || C.goZ !== t.z) { C.goX = t.x; C.goZ = t.z; G.setDestination(t.x, t.z); }
  P.auto = true; P.pace = C.def.pace || 0; if (C.def.pace) P.pathRun = C.def.pace > 3;
}
/* 동행 중 카메라: 한 방향(북쪽), 조금 멀리·높이. 크루 몇 명과 앞뒤 길이 한 화면에 들어온다 */
hooks.steady = () => { for (const id in courses) { const C = courses[id]; if (C.go && C.st.on) return D.crewCam; } return null; };
hooks.manual.push(why => { for (const id in courses) { const C = courses[id]; if (C.go) { C.go = false; P.pace = 0; if (C.st.on && why !== 'route') G.hint('따로 걸어요. 크루는 기다려요. 리더를 누르면 다시 같이 가요', 4600); } } });
hooks.update.push(dt => {
  if (crewOpen && Math.hypot(P.x - courses[crewOpen].leaderThing.x, P.z - courses[crewOpen].leaderThing.z) > 4 && !courses[crewOpen].st.on) { crewOpen = null; G.renderCtx(); }
  let shown = false;
  for (const id in courses) {
    const C = courses[id], st = C.st, def = C.def; moveCrew(C, dt);
    if (C.st.on) { const l = C.crew[0]; C.leaderThing.x = l.x; C.leaderThing.z = l.z; C.leaderThing.ax = l.x + 1.0; C.leaderThing.az = l.z + .9; G.syncThing(C.leaderThing); }
    else if (C.leaderThing.x !== C.crew[0].x) { const l = C.crew[0]; C.leaderThing.x = l.x; C.leaderThing.z = l.z; C.leaderThing.ax = def.leader.ax === undefined ? def.leader.x + 1.1 : def.leader.ax; C.leaderThing.az = def.leader.az === undefined ? def.leader.z + 1.0 : def.leader.az; G.syncThing(C.leaderThing); }
    if (!st.on || G.indoor()) continue;
    if (st.lead) {   // 출발점까지 같이 가는 중: 아직 기록하지 않는다
      const sp = def.start; flag.visible = true; shown = true; flag.position.set(sp.x, G.groundY(sp.x, sp.z), sp.z); ring.scale.setScalar(sp.r / 1.1 * (1 + .05 * Math.sin(P.time * 4)));
      if (C.go) accompany(C, sp);
      if (Math.hypot(P.x - sp.x, P.z - sp.z) < sp.r && Math.hypot(C.crew[0].x - sp.x, C.crew[0].z - sp.z) < sp.r + 5) { G.tone(660, .08, 'sine', .07); G.tone(990, .14, 'sine', .06, .09); say(C.crew[0], def.lines.go); C.crew[0].wave = 1.4; begin(C); }
      continue;
    }
    if (st.next >= def.cps.length) continue;
    const cp = def.cps[st.next], d = Math.hypot(P.x - cp.x, P.z - cp.z);
    if (C.go && !(cp.need && !st[cp.need])) accompany(C, cp);   // 할 일(정상에서 먹기)이 남았으면 크루와 함께 그 자리에 머문다: 예전에는 내 아바타만 아래 모임 장소로 끌려 내려가 '먹고 내려와야' 안내만 되풀이됐다
    flag.visible = true; shown = true; flag.position.set(cp.x, G.groundY(cp.x, cp.z), cp.z); ring.scale.setScalar(cp.r / 1.1 * (1 + .05 * Math.sin(P.time * 4)));
    if (d < cp.r) {
      if (cp.need && !st[cp.need]) { if (P.time - needTold > 6) { needTold = P.time; G.hint(cp.needHint, 4600); } continue; }
      st.next++; G.tone(660, .08, 'sine', .07); G.tone(880, .12, 'sine', .06, .08);
      const last = st.next >= def.cps.length;
      if (!last) { G.hint('구간 도장 ' + st.next + '/' + def.cps.length + ' · ' + cp.name + (cp.summit ? '' : ' → 다음은 ' + cpName(C, st.next)), 4600); C.crew[0].wave = 1.3; say(C.crew[0], cp.summit ? def.lines.top : def.lines.pass); if (cp.summit) C.crew.forEach(m => { m.wave = 2; }); }
      if (C.ext.onPass) C.ext.onPass(C, st.next - 1, cp);
      if (last) { st.on = false; st.next = 0; flag.visible = false; C.stay = 14; if (C.go) { C.go = false; P.path = []; P.pending = null; P.auto = false; P.pace = 0; }   /* 끝 깃발 안에 들어서면 바로 선다: 깃발 한가운데까지 걷다가 둘러선 크루에 막혀 '막혀 있어요'가 뜨던 문제(2026-12-11) */ C.crew.forEach(m => { m.wave = 2; m.path = []; m.tx = null; m.home = null; }); say(C.crew[0], def.lines.end); if (C.ext.onFinish) C.ext.onFinish(C); }
      G.saveNow();
    }
  }
  if (!shown) flag.visible = false;
});
api.courses = courses; api.courseStart = start; api.courseQuit = quit; api.makeCourse = makeCourse; api.flag = flag;

/* ================= 인왕산 등산 ================= */
const PS = D.peakShop, HK = makeCourse('hike', D.courses.hike, {
  onPass(C, i, cp) { if (cp.summit) setTimeout(() => G.hint('정상이에요. 쉼터에서 먹고 전망 의자에 앉아 쉬었다가 내려가요. 서두르지 않아도 도장은 그대로예요', 6200), 2600); },
  onFinish(C) { C.st.ate = false; api.stamp(C.def.mission); },
  onQuit() {}
});
const hk = HK.st, GY = 26;
/* 산에 오를수록 멀리까지 보인다 */
/* 먼 길이 흐릿하지 않게(2026-12-10 대표): 안개 끝은 컬러표 palette.day.fogFar(380), 카메라 끝(460)보다 앞에서 다 덮이게 */
const FOG_FAR = (D.palette && D.palette.day && D.palette.day.fogFar) || 180;
hooks.update.push(() => { if (!G.indoor()) { const gy = G.groundY(P.x, P.z); G.scene.fog.far = FOG_FAR + gy * 10; G.camera.far = 460 + gy * 6; if (gy !== api._gy) { api._gy = gy; G.camera.updateProjectionMatrix(); } } else if (G.scene.fog.far !== 180) G.scene.fog.far = 180; });
let shopOpen = false;
const combo = id => PS.combos.find(c => c.id === id), priceOf = c => c.items.reduce((s, k) => s + D.prices[k], 0);
const shopT = G.addThing({ id: 'peakshop', label: '쉼터 편의점', aria: PS.name + ' 진열대 보기. ' + PS.note, x: PS.x, z: PS.z - .15, ringY: .03, ringR: .9, hitY: .9, hit: [3.0, 1.8, 1.4], labelY: 1.9, ax: PS.x, az: PS.z + 1.0, ah: Math.PI, enabled: () => true, act: () => { shopOpen = true; G.hideHint(); G.renderCtx(); } });
function buyFood(c) {
  if (hk.food) { G.hint('먼저 산 컵라면부터 드세요'); return; }
  const id = 'peak-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), pr = priceOf(c), r = G.charge(id, pr);
  if (r === 'short') { G.hint(G.shortMsg(pr, c.name), 4600); return; } if (r !== 'ok') return;
  G.coinDelta('-' + pr); G.sfx.coin(); hk.food = { id: id, combo: c.id, water: false, wait: PS.waitSec, noodle: PS.noodleBites, side: PS.sideBites }; shopOpen = false; P.pick = 1;
  G.hint('컵라면과 ' + c.side + '을 받았어요. 옆 온수기에서 뜨거운 물을 받아요', 5200); G.saveNow(); G.renderCtx(); syncFood();
}
hooks.ctx.push(ctx => {
  if (!shopOpen) return false;
  const w = el('span', 'what wide'); w.appendChild(el('b', '', PS.name + ' · ')); w.appendChild(document.createTextNode(PS.note)); ctx.appendChild(w);
  PS.combos.forEach(c => ctx.appendChild(btn('go', c.name.replace('육개장 ', '') + ' ' + priceOf(c) + '냥', () => buyFood(c)))); ctx.appendChild(btn('sub', '닫기', () => { shopOpen = false; G.renderCtx(); }));
  return true;
});
const waterT = G.addThing({ id: 'peakwater', label: '온수기', aria: '온수기에서 컵라면에 뜨거운 물 받기', x: PS.water.x, z: PS.water.z - .3, ringY: .03, ringR: .5, hitY: .8, hit: [.9, 1.5, .9], labelY: 1.6, ax: PS.water.x, az: PS.water.z + .7, ah: Math.PI, enabled: () => true, act: () => {
  const f = hk.food; if (!f) { G.hint('쉼터 편의점에서 컵라면을 먼저 사요'); return; } if (f.water) { G.hint(f.wait > 0 ? '면이 익는 중이에요' : '다 익었어요. 전망 의자에 앉아서 먹어요'); return; }
  f.water = true; f.wait = PS.waitSec; G.sfx.sizzle(); P.pick = 1; G.hint('뜨거운 물을 받았어요. ' + PS.waitSec + '초만 기다렸다가 전망 의자에 앉아 먹어요', 5200); G.saveNow(); syncFood();
} });
/* 쉼터 편의점 · 온수기 앞 시선(#54, 12-11 대표 제보): 정상 기본 시점(동쪽 전망)으로 보면 편의점 녹색 차양이 카메라와 온수기 앞 캐릭터 사이에 끼어 캐릭터를 덮었다.
   가게 문 가까이 시선을 돌리는 것(doorLean)과 같은 방식으로, 편의점 · 온수기 4m 안에서는 기본 방향을 가게 앞쪽으로 약 40도 돌린다.
   걸어서 다가올 때만 천천히 돌고(서 있을 때는 돌지 않는다), 손으로 돌려 둔 방향과 손을 떼면 정면으로 돌아오는 규칙은 그대로다. 차양 · 가게 모양은 바꾸지 않는다 */
const PEAK_LEAN = .7, leanPrev = hooks.lean;
api.peakLean = () => { const cx = (shopT.ax + waterT.ax) / 2, cz = (shopT.az + waterT.az) / 2, d = Math.hypot(P.x - cx, P.z - cz); return d > 5.5 || G.indoor() ? 0 : PEAK_LEAN * (d < 2.5 ? 1 : (5.5 - d) / 3); };
hooks.lean = () => (leanPrev ? leanPrev() : 0) + api.peakLean();
/* 손에 든 컵라면, 의자 옆에 놓인 컵라면과 김밥 */
const handCup = new THREE.Group(); handCup.position.set(0, -.3, .08); handCup.visible = false; G.avatar.armL.add(handCup); W.part(handCup, W.uCyl, 0xf4f1ea, 0, 0, 0, .06, .1, .06); W.part(handCup, W.uCyl, 0xc8322a, 0, .0, 0, .062, .04, .062);
api.leftCup = () => handCup.visible; G.hooks.leftHold.push(() => handCup.visible);
const cupG = new THREE.Group(), sideG = new THREE.Group(); [cupG, sideG].forEach(g => { g.visible = false; G.outG.add(g); });
cupG.scale.setScalar(1.7); sideG.scale.setScalar(1.6); handCup.scale.setScalar(1.4);   /* 정상 쉼터에서 폰 화면으로 잘 안 보여 컵라면·김밥을 키운다 */
W.part(cupG, W.uCyl, 0xf4f1ea, 0, .06, 0, .075, .12, .075); W.part(cupG, W.uCyl, 0xc8322a, 0, .06, 0, .077, .05, .077); const soup = W.part(cupG, W.uCyl, 0xd9742f, 0, .118, 0, .066, .008, .066), lid = W.part(cupG, W.uCyl, 0xe6dfcf, 0, .125, 0, .08, .008, .08);
const stm = new THREE.Mesh(W.uSphLo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .25, depthWrite: false })); cupG.add(stm);
const sidePcs = [0, 1].map(i => W.part(sideG, W.uCyl, 0x2b2b2b, (i - .5) * .1, .03, 0, .042, .06, .042)); sidePcs.forEach(m => { m.rotation.x = Math.PI / 2; W.part(m, W.uCyl, 0xf4f1ea, 0, 0, 0, .8, 1.02, .8); });
let foodSeat = null;
const cupT = G.addThing({ id: 'peakcup', label: '컵라면', aria: '컵라면 먹기', x: 0, z: 0, ringY: .4, ringR: .14, hitY: .5, hit: [.3, .34, .3], labelY: .95, local: true, enabled: () => !!foodSeat && !!hk.food && P.mode === 'sit', act: () => {
  const f = hk.food; if (!f || P.eat > 0) return; if (!f.water) { G.hint('온수기에서 뜨거운 물을 먼저 받아요'); return; } if (f.wait > 0) { G.hint('면이 익는 중이에요. ' + Math.ceil(f.wait) + '초'); return; } if (f.noodle <= 0) { G.hint('컵라면은 다 먹었어요'); return; }
  P.eat = 1; P.eatHit = false; P.eatKind = 'sticks'; P.eatLeft = false; P.eatFood = { col: 0xf2d88a }; G.sfx.slurp(); G.hideHint(); P.eatFn = () => { f.noodle--; ateCheck(); };
} });
const sideT = G.addThing({ id: 'peakside', label: '김밥', aria: '김밥 먹기', x: 0, z: 0, ringY: .4, ringR: .12, hitY: .46, hit: [.3, .26, .3], labelY: .36, below: true, local: true, enabled: () => !!foodSeat && !!hk.food && hk.food.side > 0 && P.mode === 'sit', act: () => {
  const f = hk.food; if (!f || P.eat > 0 || f.side <= 0) return; P.eat = 1; P.eatHit = false; P.eatKind = 'hand'; G.sfx.eat(); G.hideHint(); P.eatFn = () => { f.side--; ateCheck(); };
} });
function ateCheck() {
  const f = hk.food; syncFood();
  if (f.noodle <= 0 && f.side <= 0) {
    const counts = hk.on && HK.def.cps[hk.next] && HK.def.cps[hk.next].need === 'ate';
    if (counts) hk.ate = true;
    G.hint(counts ? '잘 먹었습니다. 풍경을 더 보다가 리더를 눌러 ‘같이 가기’로 함께 내려가요. 모임 장소로 돌아가면 미션이 끝나요' : '잘 먹었습니다', 6200);
  } else G.hint('컵라면 ' + f.noodle + '입, ' + combo(f.combo).side + ' ' + f.side + '입 남았어요', 2600);
  G.saveNow();
}
function syncFood() {
  const f = hk.food; handCup.visible = !!f && !foodSeat;
  cupG.visible = sideG.visible = !!f && !!foodSeat; if (!f) return;
  soup.visible = f.water && f.wait <= 0 && f.noodle > 0; lid.visible = !(f.water && f.wait <= 0); sidePcs.forEach((m, i) => { m.visible = i < f.side; });
  sideT.chip.textContent = combo(f.combo).side; sideT.chipW = 0;
}
hooks.sat.push(seat => {
  if (!/^peak/.test(seat.id || '')) return false;   // 인왕산 정상 전망 의자만(다른 custom 의자 · 교보문고 · 궁 벤치에 이 안내가 뜨지 않게)
  if (!hk.food) { G.hint('인왕산 정상이에요. 멀리 광화문까지 보여요. 바닥을 누르면 일어나요', 5200); return true; }
  foodSeat = seat; const y = G.groundY(seat.x, seat.z) + .34, s = seat.z > -86 ? 1 : -1;
  cupG.position.set(seat.x + .02, y, seat.z - s * .5); sideG.position.set(seat.x + .02, y, seat.z - s * .82);
  cupT.x = cupG.position.x; cupT.z = cupG.position.z; G.syncThing(cupT); sideT.x = sideG.position.x; sideT.z = sideG.position.z; G.syncThing(sideT); syncFood();
  const f = hk.food; G.hint(!f.water ? '온수기에서 뜨거운 물을 먼저 받아야 해요' : f.wait > 0 ? '면이 익는 중이에요. 풍경을 보며 잠깐 기다려요' : '컵라면과 ' + combo(f.combo).side + '을 눌러 먹어요', 5200); return true;
});
hooks.stand.push(() => { if (!foodSeat) return; foodSeat = null; const f = hk.food; if (f && f.noodle <= 0 && f.side <= 0) hk.food = null; syncFood(); G.saveNow(); });
hooks.update.push(dt => {
  const f = hk.food; if (shopOpen && Math.hypot(P.x - PS.x, P.z - PS.z - 1) > 2.6) { shopOpen = false; G.renderCtx(); }
  if (!f) return; if (f.water && f.wait > 0) { f.wait -= dt; if (f.wait <= 0) { f.wait = 0; syncFood(); if (!foodSeat) G.hint('컵라면이 다 익었어요. 전망 의자에 앉아서 먹어요', 4200); } }
  if (cupG.visible) { const hot = f.water && f.noodle > 0, ph = (P.time * .45) % 1; stm.visible = hot; stm.position.set(Math.sin(P.time * 1.3) * .012, .16 + ph * .24, 0); stm.scale.setScalar(.01 + .03 * Math.sin(Math.PI * ph)); }
});
syncFood();
api.hike = hk; api.buyFood = id => buyFood(combo(id));
api.dropFood = () => { if (!hk.food || foodSeat) return false; hk.food = null; syncFood(); G.saveNow(); return true; };   // 2026-12-12 대표: 손에 든 컵라면 버리기(drop.js)
});
})();
