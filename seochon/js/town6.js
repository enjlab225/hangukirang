/* 한국이랑 · 서촌이랑 동네 기능 6: 링크 자동 피겨 공연, 작은 블럭월드 체험대, 청사초롱·엽전깃발, 복주머니, 블럭월드 본행사 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn, clamp = G.clamp, lerp = G.lerp, angDiff = G.angDiff, ease = G.ease;
const RK = D.rink, SH = D.rinkShow, A = G.avatar;

/* ================= 1. 링크 자동 피겨: 스케이트를 신고 링크에 들어서면 시작, 나가기를 누르면 가장자리로 ================= */
const cx = (RK.x1 + RK.x2) / 2, cz = (RK.z1 + RK.z2) / 2, orx = (RK.x2 - RK.x1) / 2 - 1.0, orz = (RK.z2 - RK.z1) / 2 - 1.7;
const show = { on: false, a: 0, blend: 1, sx: 0, sz: 0, ph: 'glide', t: 0, rot: 0, y: 0, v: 0, lapA: 0, laps: 0, shows: 0, leaving: false, ex: 0, ez: 0, cool: 0, cam: 0, pose: 0 };
const oval = a => ({ x: cx + orx * Math.sin(a), z: cz + orz * Math.cos(a) });
/* 머리 위 남은 시간 막대(2026-12-10 대표): 스케이트 · 노천탕이 같이 쓴다. set(주인, 0~1) / clear(주인) */
const TB = (() => { const d = document.createElement('div'); d.className = 'hgtimebar'; d.setAttribute('aria-hidden', 'true');
  d.style.cssText = 'position:fixed;left:0;top:0;width:64px;height:9px;border-radius:5px;background:rgba(53,58,56,.72);border:1.5px solid #f8f2e7;box-shadow:0 1px 3px rgba(0,0,0,.25);pointer-events:none;z-index:5;display:none;transform:translate(-50%,-50%)';
  const f = document.createElement('div'); f.style.cssText = 'height:100%;width:100%;border-radius:4px;background:#dba85f;transform-origin:left center'; d.appendChild(f); document.body.appendChild(d);
  const v = new THREE.Vector3(); let owner = null, frac = 0;
  hooks.update.push(() => { if (!owner || G.sheetOpen() || document.querySelector('.modal.open, [role=dialog][aria-modal=true]:not([hidden])')) { d.style.display = 'none'; return; }   /* 창이 열려 있으면 숨김(12-10 대표: 쿠폰 창 위에 겹쳐 보였음) */
    G.avatar.head.getWorldPosition(v); v.y += .45; v.project(G.camera);   /* 12-11 대표: 머리 바로 위에. (이전에는 이 줄이 주석 안에 들어가 막대가 화면 한가운데 떠 있었음) */
    if (v.z > 1) { d.style.display = 'none'; return; } d.style.display = 'block'; d.style.left = ((v.x + 1) / 2 * innerWidth).toFixed(1) + 'px'; d.style.top = ((1 - v.y) / 2 * innerHeight).toFixed(1) + 'px';
    f.style.transform = 'scaleX(' + Math.max(0, Math.min(1, frac)).toFixed(3) + ')'; f.style.background = frac < .25 ? '#9d5144' : '#dba85f'; });
  return { set(o, k) { owner = o; frac = k; }, clear(o) { if (owner === o) owner = null; }, get owner() { return owner; } }; })();
api.timeBar = TB;
function begin() {
  show.on = true; show.a = Math.atan2((P.x - cx) / orx, (P.z - cz) / orz); show.blend = 0; show.sx = P.x; show.sz = P.z; show.ph = 'glide'; show.t = 0; show.rot = 0; show.y = 0; show.v = Math.min(P.speed, SH.speed); show.lapA = 0; show.leaving = false; show.ride = 0;
  P.path = []; P.pending = null; show.want = null; G.hint(SH.tricks ? '자동으로 ' + (SH.maxSec || 20) + '초 타요. 내 아바타를 누르면 묘기, 입구 쪽 나가기를 누르면 내려와요' : '자동으로 타요. 나가기를 누르면 가장자리로 내려와요', 5600);
}
function requestExit() { if (!show.on || show.leaving) return; show.leaving = true; show.want = null; G.hideHint(); }
/* 묘기는 내 아바타를 눌렀을 때만. 짧은 회전과 트리플 악셀을 번갈아 한다. 다음 긴 직선에 들어설 때 시작하고, 하는 중이거나 이미 하나를 기다리는 중이면 더 쌓지 않는다 */
let nextTrick = 'spin';
function askTrick() {
  if (!SH.tricks || !show.on || show.leaving || show.ph !== 'glide' || show.want) return false;
  show.want = nextTrick; nextTrick = nextTrick === 'spin' ? 'axel' : 'spin'; G.sfx.pop(); G.hint(show.want === 'spin' ? '다음 직선에서 한 바퀴 돌아요' : '다음 직선에서 트리플 악셀!', 2600); return true;
}
const straight = a => { const c = Math.cos(a), sn = Math.sin(a); return (c < -.2 && c > -.75 && sn > 0) || (c > .2 && c < .75 && sn < 0); };
function toExit() { show.ph = 'exit'; show.t = 0; show.ex = D.rinkZone.entrance.x; show.ez = RK.z2 - .6; }   // 입구 쪽(남쪽 가운데)으로 가서 대여 구역(데스크 앞)으로 나온다
function finish() { TB.clear('skate'); show.on = false; show.cool = 1.2; show.rot = 0; show.y = 0; P.speed = 0; P.path = []; P.pending = null; P.lastSafe = { x: P.x, z: P.z }; G.hint('링크에서 나왔어요. 반납은 데스크에서 해요', 4200); G.saveNow(); }
const next = (ph) => { show.ph = ph; show.t = 0; };
hooks.drive = dt => {
  if (!show.on) return false;
  P.path = []; P.pending = null; show.t += dt;
  show.ride = (show.ride || 0) + dt; TB.set('skate', 1 - show.ride / (SH.maxSec || 20)); if (show.ride > (SH.maxSec || 20) && !show.leaving) { requestExit(); G.hint((SH.maxSec || 20) + '초를 다 탔어요. 입구로 나가요', 3600); }   // 12-10 대표: 한 번에 최대 20초
  let vT = SH.speed, onOval = true; const ph = show.ph;
  if (ph === 'glide') {
    show.y = 0; show.rot += (0 - show.rot) * Math.min(1, dt * 5);
    if (show.leaving) toExit();
    else { if (window.__hg && window.__hgAutoTrick && !show.want) askTrick();   /* 자동 검사용: 화면에서는 켤 수 없다 */
      if (show.want && show.blend >= 1 && straight(show.a)) { const w = show.want; show.want = null; next(w === 'axel' ? 'prep' : 'spin'); } }   // 눌러서 청한 묘기만, 긴 변에 들어설 때 시작
  } else if (ph === 'prep') { if (show.t > .45) next('jump'); }
  else if (ph === 'jump') { const u = clamp(show.t / SH.jumpSec, 0, 1); show.y = 4 * SH.jumpHeight * u * (1 - u); show.rot = 7 * Math.PI * (u * u * (3 - 2 * u)); if (u >= 1) { show.y = 0; next('land'); } }
  else if (ph === 'land') { const u = clamp(show.t / SH.landSec, 0, 1); show.rot = 7 * Math.PI + Math.PI * ease(u); vT = lerp(SH.speed, 1.6, u); if (u >= 1) { show.rot = 0; show.shows++; next('glide'); } }
  else if (ph === 'spin') { const u = clamp(show.t / (SH.twirlSec || 1.2), 0, 1); vT = 1.5; show.rot = 4 * Math.PI * ease(u); if (u >= 1) { show.rot = 0; show.shows++; next('glide'); } }   /* 짧은 회전: 천천히 미끄러지며 두 바퀴 */
  else if (ph === 'bow') { const u = clamp(show.t / SH.bowSec, 0, 1), k = Math.sin(Math.PI * u); vT = 0; show.rot = angDiff(0, P.h) * k; if (u >= 1 || (show.leaving && u > .3)) { if (u >= 1) show.shows++; show.lapA = 0; next('glide'); } }
  else if (ph === 'exit') {
    onOval = false; const stepOut = show.t > 0 && Math.hypot(P.x - show.ex, P.z - show.ez) < .25 || show.out; if (stepOut && !show.out) { show.out = true; show.ez = RK.z2 + .75; }
    const dx = show.ex - P.x, dz = show.ez - P.z, d = Math.hypot(dx, dz); vT = show.out ? 1.5 : 2.4; show.rot += (0 - show.rot) * Math.min(1, dt * 6);
    if (d < .12) { if (show.out) { show.out = false; finish(); return true; } }
    else { P.h += clamp(angDiff(Math.atan2(dx, dz), P.h), -dt * 7, dt * 7); const s = Math.min(d, show.v * dt); P.x += dx / d * s; P.z += dz / d * s; }
  }
  if (onOval && (W.people || []).some(r => { if (r === G.avatar.root || !r.visible || !r.parent) return false; const dx = r.position.x - P.x, dz = r.position.z - P.z, d = Math.hypot(dx, dz); const al = dx * Math.sin(P.h) + dz * Math.cos(P.h), lat = Math.abs(dx * Math.cos(P.h) - dz * Math.sin(P.h)); return d > .01 && al > .2 && al < 1.3 && lat < .5 && api.onIce(r.position.x, r.position.z); })) vT = Math.min(vT, .9);   // 앞에 다른 손님이 있으면 천천히(뚫고 지나가지 않게)
  show.v += (vT - show.v) * Math.min(1, dt * (vT < show.v ? 3.2 : 2.2));
  if (onOval) {
    const sa = Math.sin(show.a), ca = Math.cos(show.a), da = show.v * dt / Math.hypot(orx * ca, orz * sa); show.a += da; show.lapA += da; if (show.lapA > Math.PI * 2) { show.lapA -= Math.PI * 2; show.laps++; }
    const o = oval(show.a); if (show.blend < 1) show.blend = Math.min(1, show.blend + dt / 2.1); const b = ease(show.blend);
    P.x = lerp(show.sx, o.x, b); P.z = lerp(show.sz, o.z, b); if (show.blend < 1) { show.sx += (o.x - show.sx) * 0; }
    P.h += clamp(angDiff(Math.atan2(orx * Math.cos(show.a), -orz * Math.sin(show.a)), P.h), -dt * 6, dt * 6);
  }
  P.speed = show.v; P.phase += show.v * dt * 1.5; P.gait = 0; G.stats.dist += show.v * dt;
  return true;
};
hooks.camX = () => 0;   /* 공연 중에도 카메라는 물러나거나 다가가지 않는다(멀미 줄이기) */
hooks.tap.push((x, z) => { if (!show.on) return false; if (!api.onIce(x, z)) requestExit(); return true; });
const exitT = G.addThing({ id: 'rinkexit', reach: 18, pin: true, label: '나가기', aria: '링크에서 나가기', x: D.rinkZone.entrance.x, z: RK.z2 - .45, ringY: .03, ringR: .001, hitY: .9, hit: [2.0, 1.8, 1.2], labelY: 1.5, local: true, enabled: () => show.on && !show.leaving && Math.hypot(P.x - D.rinkZone.entrance.x, P.z - (RK.z2 - .45)) < 3.4, act: requestExit });   // 12-10 대표: 나가기는 입구 쪽에 다시 왔을 때만(나를 따라다니지 않게)
/* ----- 스케이트장(2026-12-10 대표: 문은 '스케이트장 입구' 하나만). 걸어와서 오른쪽 데스크에서 빌리고 가운데 입구로 링크에 들어간다.
   빌리기 전에는 링크에 못 들어가고, 신은 채 링크 앞을 떠나면 데스크에 돌려준 것으로 한다 ----- */
const RZ = D.rinkZone, EX = RZ.entrance.x, zE = RK.z2, TX = G.TX, zoneOn = () => api.plazaMode() === 'rink';
const region = (x, z) => (x > RK.x1 - .05 && x < RK.x2 + .05 && z > RK.z1 - .05 && z < zE) ? 'rink' : 'out';
(function fences() {
  const z = 'rinkfence', post = (x, zz) => W.cyl(z, x, 0, zz, .045, .95, 0x4a4f57, 6), rail = (x1, z1, x2, z2) => { W.box(z, (x1 + x2) / 2, .86, (z1 + z2) / 2, Math.abs(x2 - x1) + .05, .05, Math.abs(z2 - z1) + .05, 0xf7f3ea); W.box(z, (x1 + x2) / 2, .45, (z1 + z2) / 2, Math.abs(x2 - x1) + .03, .03, Math.abs(z2 - z1) + .03, 0xf7f3ea); };
  rail(RK.x1, RK.z1, RK.x1, zE); rail(RK.x1, RK.z1, RK.x2, RK.z1); rail(RK.x2, RK.z1, RK.x2, zE); rail(RK.x1, zE, EX - .85, zE); rail(EX + .85, zE, RK.x2, zE);
  for (let zz = RK.z1; zz <= zE + .01; zz += 2.83) { post(RK.x1, zz); post(RK.x2, zz); } [RK.x1 + 2.9, RK.x2 - 2.9].forEach(x => post(x, RK.z1));
  [EX - .85, EX + .85].forEach(x => W.cyl(z, x, 0, zE, .06, 2.3, 0x2f7d6b, 8)); W.box(z, EX, 2.3, zE, 1.9, .1, .1, 0x2f7d6b);
  const m = W.flushZone(z); if (m) api.rinkG.add(m);
  W.sign(api.rinkG, '스케이트장 입구', EX, 2.62, zE + .02, 'S', { w: 1.7, h: .36, bg: 0x2f7d6b, fg: 0xffffff }); W.sign(api.rinkG, '나가기 · 반납은 데스크', EX, 2.62, zE - .04, 'N', { w: 1.9, h: .3, bg: 0xf7f3ea, fg: 0x2f7d6b });
})();
const arrow = W.part(api.rinkG, W.uCyl, 0xf08a24, RK.stand.x, 3.0, RK.stand.z, .22, .5, .22); arrow.rotation.x = Math.PI; arrow.geometry = new THREE.ConeGeometry(1, 1, 10); arrow.material = new THREE.MeshBasicMaterial({ color: 0xf08a24 }); arrow.visible = false;
let arrowT = 0, toldT = -9; const tell = (msg, desk) => { if (P.time - toldT < 1.6) return; toldT = P.time; G.hint(msg, 2800); if (desk) arrowT = 4; };
const needSkate = () => tell(TX.needSkate, true);
/* 하나뿐인 입구: 누르면 빌렸는지에 따라 들어가거나 데스크를 알려 준다 */
G.addThing({ id: 'rinkgate', label: '스케이트장 입구', aria: '스케이트장 입구로 들어가기', x: EX, z: zE, ringY: .03, ringR: .7, hitY: 1.1, hit: [1.7, 2.2, .9], labelY: 2.2, ax: EX, az: zE + .55, ah: Math.PI, enabled: () => zoneOn() && !show.on, act: () => { if (!api.skate()) { needSkate(); return; } G.setDestination(EX, zE - 1.6); } });
/* 입구를 거쳐 가는 길과, 링크를 가로지르는 길은 옆으로 돌아간다 */
const cuts = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .35); for (let i = 1; i < n; i++) { const t = i / n; if (region(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t) !== 'out') return true; } return false; };
const En = () => ({ x: EX, z: zE + .45 }), Ei = () => ({ x: EX, z: zE - .55 }), side = p => ({ x: RK.x1 - .7, z: clamp(p.z, RK.z1 - .7, zE + .7) });
hooks.route = path => {
  if (!zoneOn() || !path.length) return null; const out = []; let a = { x: P.x, z: P.z };
  const around = (p, q) => { if (!cuts(p, q)) return; const sp = side(p), sq = side(q); if (cuts(p, sp)) out.push({ x: p.x, z: p.z < RK.z1 ? RK.z1 - .7 : zE + .7 }); out.push(sp); out.push(sq); if (cuts(sq, q)) out.push({ x: q.x, z: q.z < RK.z1 ? RK.z1 - .7 : zE + .7 }); };
  path.forEach(b => {
    const ra = region(a.x, a.z), rb = region(b.x, b.z);
    if (ra === 'out' && rb === 'out') around(a, b);
    else if (ra === 'out') { around(a, En()); out.push(En()); out.push(Ei()); }
    else if (rb === 'out') { out.push(Ei()); out.push(En()); around(En(), b); }
    out.push(b); a = b;
  });
  return out;
};
/* 링크 앞을 떠나면(지도 이동 포함) 신은 스케이트는 데스크에 돌려준 것으로 한다 */
const returnSkate = () => { if (!api.skate()) return; api.takeOffSkate(); G.hint('스케이트는 데스크에 반납했어요', 3200); };
const nearRink = (x, z) => x > RK.x1 - 2.5 && x < RK.x2 + 2.5 && z > RK.z1 - 2.5 && z < RK.stand.z + 2.2;
hooks.guard = () => { if (!zoneOn() || !api.skate()) return false; if (show.on) { show.on = false; show.leaving = false; } if (G.sheetOpen()) G.closeSheet(); returnSkate(); return false; };
/* 대여 상태 저장과 복구: 빌린 채 접속이 끊겼으면 데스크 앞에서 다시 시작한다 */
if (S.rental && zoneOn()) { api.wearSkate(S.rental, true); P.x = RZ.home.x; P.z = RZ.home.z; P.h = 0; P.path = []; P.lastSafe = { x: P.x, z: P.z }; setTimeout(() => G.hint('빌린 스케이트를 신고 있어요. 스케이트장 입구로 들어가요', 5200), 1400); }
else if (S.rental) { S.rental = null; } else if (zoneOn() && region(P.x, P.z) === 'rink') { P.x = RZ.home.x; P.z = RZ.home.z; }
let prev = { x: P.x, z: P.z };
function zoneRules() {
  const sk = api.skate() || null; if ((S.rental || null) !== sk) { S.rental = sk; G.saveNow(); }
  if (!zoneOn() || G.indoor()) { prev.x = P.x; prev.z = P.z; return; }
  const ra = region(prev.x, prev.z), rb = region(P.x, P.z), jump = Math.hypot(P.x - prev.x, P.z - prev.z) > 1.2;
  if (rb === 'rink' && !sk && !show.on) {   // 빌리지 않고는 링크에 들어가지 못한다(순간 이동 포함)
    if (jump) { P.x = RZ.home.x; P.z = RZ.home.z; } else { P.x = prev.x; P.z = prev.z; } P.path = []; P.pending = null; P.speed = 0; needSkate();
  } else if (ra !== rb && !jump && !show.on) {   // 링크 울타리는 입구로만 드나든다
    const atDoor = Math.abs(P.x - EX) < .85 && Math.abs(prev.x - EX) < .85; if (!atDoor) { P.x = prev.x; P.z = prev.z; P.path = []; P.pending = null; P.speed = 0; }
  }
  if (sk && !show.on && region(P.x, P.z) === 'out' && !nearRink(P.x, P.z)) returnSkate();
  prev.x = P.x; prev.z = P.z;
  if (arrowT > 0) { arrowT -= 1 / 60; arrow.visible = true; arrow.position.y = 3.0 + Math.sin(P.time * 6) * .14; } else arrow.visible = false;
}
api.zone = { region, rules: zoneRules };
api.showOn = () => show.on; api.show = show; api.rinkExit = requestExit; api.trick = askTrick;
/* 내 아바타를 누르는 자리: 링크에서 타는 동안에만 눌린다. 이름표는 띄우지 않는다 */
const meT = G.addThing({ id: 'skateme', label: '', aria: '내 아바타 · 누르면 묘기', x: P.x, z: P.z, ringY: .03, ringR: .001, hitY: .7, hit: [.9, 1.5, .9], labelY: 1.5, local: true, enabled: () => show.on && !show.leaving, act: askTrick });
meT.chip.style.display = 'none';
hooks.update.push(dt => {
  if (!show.on) TB.clear('skate');
  zoneRules();
  if (show.cool > 0) show.cool -= dt;
  if (!show.on) {
    show.cam += (0 - show.cam) * Math.min(1, dt * 3);
    if (api.skate() && show.cool <= 0 && P.mode === 'free' && !G.indoor() && P.x > RK.x1 + .35 && P.x < RK.x2 - .35 && P.z > RK.z1 + .35 && P.z < RK.z2 - .35 && api.onIce(P.x, P.z)) begin();
    return;
  }
  meT.x = P.x; meT.z = P.z; G.syncThing(meT);
  const ph = show.ph, camT = ph === 'prep' || ph === 'jump' || ph === 'land' ? 2.2 : .9;   /* 도약 때만 조금 물러난다. 짧은 회전에서는 카메라를 움직이지 않는다 */ show.cam += (camT - show.cam) * Math.min(1, dt * 2.2);
  /* 자세: 활주(양팔을 벌리고 번갈아 밀기) → 도약 준비 → 공중(팔을 모으고) → 착지(한 다리 뒤로) → 스핀 → 인사 */
  const sw = Math.sin(P.phase * .5), mv = clamp(show.v / 2, 0, 1), k = Math.min(1, dt * 9), T = show.T || (show.T = { ll: 0, lr: 0, lz: .12, ax: 0, az: .8, bx: .1, by: .045 });
  let ll = -sw * .3 * mv, lr = sw * .3 * mv, lz = .12, ax = sw * .12 * mv, az = .36, bx = .08 * mv, by = .045;   /* 편안한 활주: 팔을 크게 벌리지 않고 몸 옆에서 가볍게 흔든다 */
  if (ph === 'prep') { ll = .25; lr = -.5; bx = .34; az = .45; ax = .5; by = -.02; }
  else if (ph === 'jump') { ll = .06; lr = -.06; lz = .02; ax = -1.25; az = .12; bx = 0; by = .05; }
  else if (ph === 'land') { ll = -.15; lr = 1.15; bx = .3; az = 1.25; by = .02; }
  else if (ph === 'spin') { ll = 0; lr = -.9; lz = .03; ax = -2.6; az = .25; bx = 0; by = .05; }
  else if (ph === 'bow') { const u = Math.sin(Math.PI * clamp(show.t / SH.bowSec, 0, 1)); ll = 0; lr = 0; bx = .55 * u; az = .5 + .6 * u; ax = .2 * u; }
  T.ll += (ll - T.ll) * k; T.lr += (lr - T.lr) * k; T.lz += (lz - T.lz) * k; T.ax += (ax - T.ax) * k; T.az += (az - T.az) * k; T.bx += (bx - T.bx) * k; T.by += (by - T.by) * k;
  A.legL.rotation.x = T.ll; A.legR.rotation.x = T.lr; A.legL.rotation.z = T.lz; A.legR.rotation.z = -T.lz;
  A.armL.rotation.set(T.ax, 0, T.az); A.armR.rotation.set(T.ax, 0, -T.az); A.body.rotation.x = T.bx; A.body.rotation.z = ph === 'glide' ? sw * .05 * mv : 0; A.body.position.y = Math.max(0, T.by);
  A.root.position.y += Math.max(0, show.y); A.root.rotation.y = P.h + show.rot;
});
/* ----- 링크의 피겨 손님 넷(2026-12-10 대표: 서너 명 더, 트리플 악셀·회전). 바깥 줄 둘·안쪽 줄 둘이 서로 반대편에서 같은 방향으로 돈다.
   앞에 사람(나·초보 손님·다른 피겨 손님)이 가까우면 속도를 줄여 뚫고 지나가지 않는다. 직선에 들어설 때 가끔 트리플 악셀(3바퀴 반) 또는 제자리 회전 */
const FIG = [
  { top: 0x2f4b6e, pants: 0x23262b, hair: 0x2a2320, lane: 1, a: 0, trick: 'axel' },
  { top: 0xd9667e, pants: 0xf4f1ea, hair: 0x3a2a22, bun: true, lane: 1, a: Math.PI, trick: 'spin' },
  { top: 0x4f8f5b, pants: 0x2d3340, hair: 0x5a4a42, lane: 0, a: Math.PI / 2, trick: 'spin' },
  { top: 0xe2b33c, pants: 0x3a3f47, hair: 0x23201e, bun: true, lane: 0, a: -Math.PI / 2, trick: 'axel' } ];
const LANE = [[Math.max(.9, orx - .75), Math.max(2.4, orz - 2.0)], [Math.min(orx + .55, (RK.x2 - RK.x1) / 2 - .45), Math.min(orz + 1.0, (RK.z2 - RK.z1) / 2 - .5)]];
const figs = FIG.map((f, i) => {
  const A = W.buildAvatar({ top: f.top, pants: f.pants, shoe: 0xf4f1ea, hair: f.hair, lite: true, bun: !!f.bun });
  [A.legL, A.legR].forEach(g => W.part(g, W.uBox, 0xc9ced4, 0, -.345, .04, .02, .03, .2));   // 스케이트 날
  G.outG.add(A.root); return { f, A, a: f.a, v: 1.6, ph: 'glide', t: 0, y: 0, rot: 0, x: 0, z: 0, h: 0, phase: i, next: 6 + i * 3.1, speed: 0, gait: 0, time: i * 1.3, wave: 0, look: 0, headY: 0, sweep: 0, reachL: 0, reachR: 0, bow: 0 };
});
const figPos = (n, a) => { const [rx, rz] = LANE[n.f.lane]; return { x: cx + rx * Math.sin(a), z: cz + rz * Math.cos(a) }; };
api.rinkFigures = () => figs.filter(n => n.A.root.visible).map(n => ({ x: n.x, z: n.z }));
hooks.update.push(dt => {
  const on = api.plazaMode() === 'rink' && !G.indoor(); figs.forEach(n => { n.A.root.visible = on; }); if (!on) return;
  const others = [{ x: P.x, z: P.z, me: true }]; (G.W.people || []).forEach(r => { if (r !== G.avatar.root && r.visible && r.parent && api.onIce(r.position.x, r.position.z)) others.push({ x: r.position.x, z: r.position.z, r }); });
  figs.forEach(n => {
    n.t += dt; n.time += dt; n.next -= dt; const [rx, rz] = LANE[n.f.lane];
    let vT = 1.7;
    if (n.ph === 'glide') { n.y = 0; n.rot *= Math.max(0, 1 - dt * 6); if (n.next <= 0 && straight(n.a)) { n.ph = n.f.trick === 'axel' ? 'prep' : 'spin'; n.t = 0; n.next = 9 + Math.random() * 6; } }
    else if (n.ph === 'prep') { if (n.t > .45) { n.ph = 'jump'; n.t = 0; } }
    else if (n.ph === 'jump') { const u = clamp(n.t / SH.jumpSec, 0, 1); n.y = 4 * SH.jumpHeight * u * (1 - u); n.rot = 7 * Math.PI * (u * u * (3 - 2 * u)); if (u >= 1) { n.y = 0; n.ph = 'land'; n.t = 0; } }
    else if (n.ph === 'land') { const u = clamp(n.t / SH.landSec, 0, 1); n.rot = 7 * Math.PI + Math.PI * ease(u); vT = lerp(1.7, 1.2, u); if (u >= 1) { n.rot = 0; n.ph = 'glide'; n.t = 0; } }
    else if (n.ph === 'spin') { const u = clamp(n.t / SH.spinSec, 0, 1); vT = .15; n.rot = 6 * Math.PI * ease(u); if (u >= 1) { n.rot = 0; n.ph = 'glide'; n.t = 0; } }
    /* 앞에 누가 있으면 천천히(점프 중엔 이미 떠 있어 그대로) */
    const fx = rx * Math.cos(n.a), fz = -rz * Math.sin(n.a), fl = Math.hypot(fx, fz) || 1;
    if (n.ph !== 'jump') { const blocked = others.some(o => { const dx = o.x - n.x, dz = o.z - n.z, d = Math.hypot(dx, dz); const al = (dx * fx + dz * fz) / fl, lat = Math.abs(dx * fz - dz * fx) / fl; return d > .01 && al > .2 && al < 1.4 && lat < .55; }) || figs.some(o => { if (o === n) return false; const dx = o.x - n.x, dz = o.z - n.z, al = (dx * fx + dz * fz) / fl, lat = Math.abs(dx * fz - dz * fx) / fl; return al > .2 && al < 1.3 && lat < .55; }); if (blocked) vT = Math.min(vT, .35); }
    n.v += (vT - n.v) * Math.min(1, dt * (vT < n.v ? 4 : 2.2));
    n.a += n.v * dt / Math.hypot(rx * Math.cos(n.a), rz * Math.sin(n.a));
    const o = figPos(n, n.a); n.x = o.x; n.z = o.z; n.h = Math.atan2(fx, fz);
    n.speed = n.v; n.phase += n.v * dt * 1.5;
    n.A.root.position.set(n.x, G.groundY(n.x, n.z) + Math.max(0, n.y), n.z); n.A.root.rotation.y = n.h; W.poseAvatar(n.A, n);
    const A = n.A, sw = Math.sin(n.phase * .5), mv = clamp(n.v / 2, 0, 1);
    let ll = -sw * .3 * mv, lr = sw * .3 * mv, ax = sw * .12 * mv, az = .5, bx = .08 * mv;
    if (n.ph === 'prep') { ll = .25; lr = -.5; bx = .34; az = .45; ax = .5; } else if (n.ph === 'jump') { ll = .06; lr = -.06; ax = -1.25; az = .12; bx = 0; } else if (n.ph === 'land') { ll = -.15; lr = 1.15; bx = .3; az = 1.25; } else if (n.ph === 'spin') { ll = 0; lr = -.9; ax = -2.6; az = .25; bx = 0; }
    A.legL.rotation.x = ll; A.legR.rotation.x = lr; A.armL.rotation.set(ax, 0, az); A.armR.rotation.set(ax, 0, -az); A.body.rotation.x = bx;
    A.root.rotation.y = n.h + n.rot;
  });
});
api.onPlazaMode(m => { if (m !== 'rink' && show.on) { show.on = false; show.cool = 1; show.rot = 0; show.y = 0; } if (m !== 'rink' && S.rental) { S.rental = null; G.saveNow(); } });

/* ================= 2. 링크 옆 작은 블럭월드 체험대: 해치 밑그림에 한 조각씩 "딸깍" ================= */
const BLK = !(D.features && D.features.blocks === false);   /* 블럭놀이(체험대·본행사)는 data.js features.blocks로 켜고 끈다 */
const BB = D.blockBooth, boothG = new THREE.Group(); api.plazaG.add(boothG);
const click = () => { G.tone(1500, .03, 'square', .05); G.tone(820, .05, 'square', .06, .045); };
(function booth() {
  const z = 'booth'; W.box(z, BB.x, 0, BB.z, 1.7, .5, 1.1, 0x3f6aa8); W.box(z, BB.x, .5, BB.z, 1.8, .05, 1.2, 0xf4ecd8); W.box(z, BB.x, .551, BB.z, 1.1, .006, .8, 0xe9e2cf);
  [[-.72, 0xc8553d], [-.72, 0xe2b33c], [.72, 0x8fd0f0], [.72, 0x4f8f5b]].forEach((b, i) => W.box(z, BB.x + b[0], .55, BB.z - .3 + (i % 2) * .5, .16, .12, .16, b[1]));
  W.cyl(z, BB.x - .98, 0, BB.z - .5, .03, 1.5, 0x4a4f57, 6); const m = W.flushZone(z); if (m) boothG.add(m);
  W.sign(boothG, '작은 블럭월드', BB.x - .98, 1.62, BB.z - .48, 'S', { w: 1.3, h: .32, bg: 0x3f6aa8, fg: 0xffffff });
})();
const miniCells = [[-.18, -.18, 0xc79a4b], [.18, -.18, 0xc79a4b], [-.18, .0, 0xf4ecd8], [.18, .0, 0x8fd0f0], [-.18, .18, 0xc79a4b], [.18, .18, 0xf4ecd8]];
const mini = miniCells.map(c => { W.part(boothG, W.uBox, 0xd6cdb8, BB.x + c[0] * 1.4, .557, BB.z + c[1] * 1.4, .22, .004, .22); const m = W.part(boothG, W.uBox, c[2], BB.x + c[0] * 1.4, .62, BB.z + c[1] * 1.4, .22, .12, .22); m.visible = false; return m; });
let miniN = 0, miniDrop = null;
if (BLK) G.addThing({ id: 'blockbooth', label: '작은 블럭월드', aria: '해치 밑그림에 블록 한 조각 끼우기', x: BB.x, z: BB.z, ringY: .03, ringR: 1.0, hitY: .6, hit: [2.0, 1.3, 1.4], labelY: 1.25, ax: BB.x, az: BB.z + 1.25, ah: Math.PI, enabled: () => api.plazaMode() === 'rink', act: () => {
  if (miniN >= mini.length) { mini.forEach(m => { m.visible = false; }); miniN = 0; G.hint('밑그림을 비웠어요. 다시 한 조각씩 끼워 봐요', 3200); return; }
  const m = mini[miniN++]; m.visible = true; m.position.y = .95; miniDrop = m; P.pick = 1;
  G.hint(miniN >= mini.length ? '딸깍! 작은 해치 완성. 시즌이 끝나면 이 자리에서 큰 해치를 쌓아요' : '딸깍! 해치 밑그림에 블록 한 조각을 끼웠어요 (' + miniN + '/' + mini.length + ')', 3600);
} });
if (BLK) api.solids.push([BB.x, BB.z, 1.05, () => api.plazaMode() === 'rink']);
api.mini = () => miniN;

/* ================= 3. 두 골목의 장식 ================= */
/* 세종마을 음식문화거리: 가게 앞 양옆에 줄지어 켜진 청사초롱(풍경 장식) */
(function lanterns() {
  const z = 'cheongsa';
  [-.75, 7.75].forEach((lz, side) => {
    W.box(z, -92.2, 3.42, lz, 38.4, .025, .025, 0x3a2a22);
    for (let x = -73.4, i = 0; x >= -111.2; x -= 2.5, i++) {
      const red = (i + side) % 2 === 0, top = red ? 0xd9362b : 0x2f5fb5, bot = red ? 0x2f5fb5 : 0xd9362b;
      W.box(z, x, 3.3, lz, .02, .12, .02, 0x3a2a22); W.cyl(z, x, 3.25, lz, .15, .05, 0x2b2320, 8); W.cyl(z, x, 2.97, lz, .2, .28, top, 10); W.cyl(z, x, 2.69, lz, .2, .28, bot, 10); W.cyl(z, x, 2.64, lz, .15, .05, 0x2b2320, 8);
      W.box(z, x, 2.75, lz, .25, .44, .25, 0xffd98a); W.box(z, x, 2.4, lz, .04, .24, .04, 0xe2b33c);
    }
  });
  const m = W.flushZone(z, true); if (m) G.outG.add(m); api.lanterns = m;
})();
/* 통인시장: 통로 양옆에 줄지어 펄럭이는 엽전 문양 천 깃발 */
const flagTex = (bg, fg) => { const c = document.createElement('canvas'); c.width = 128; c.height = 192; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 128, 192); x.strokeStyle = fg; x.lineWidth = 3; x.strokeRect(6, 6, 116, 180);
  x.fillStyle = fg; x.beginPath(); x.arc(64, 88, 40, 0, 7); x.fill(); x.fillStyle = bg; x.fillRect(50, 74, 28, 28); x.strokeStyle = bg; x.lineWidth = 3; x.beginPath(); x.arc(64, 88, 32, 0, 7); x.stroke();
  x.fillStyle = fg; x.fillRect(40, 150, 48, 5); x.fillRect(52, 162, 24, 5); return new THREE.CanvasTexture(c); };
const FN = 12, flagGeo = new THREE.PlaneGeometry(.6, .9); flagGeo.translate(0, -.45, 0);
const flags = [['#f4ecd8', '#a9803e'], ['#c79a4b', '#f7f3ea']].map(c => { const m = new THREE.InstancedMesh(flagGeo, new THREE.MeshBasicMaterial({ map: flagTex(c[0], c[1]), side: THREE.DoubleSide }), FN); m.frustumCulled = false; G.outG.add(m); return m; });
const fm = new THREE.Matrix4(), fq = new THREE.Quaternion(), fe = new THREE.Euler(), fv = new THREE.Vector3(), fs = new THREE.Vector3(1, 1, 1), flagAt = [];
for (let i = 0; i < FN * 2; i++) { const col = Math.floor(i / 2), side = i % 2; flagAt.push({ x: -72.6 - col * 2.45, z: G.MKZ + (side ? 2.42 : -2.42), mesh: flags[(col + side) % 2], idx: 0, ph: i * 1.7 }); }
flags.forEach(m => { let n = 0; flagAt.forEach(f => { if (f.mesh === m) f.idx = n++; }); m.count = n; });
(function poles() { const z = 'flagrope'; [-2.42, 2.42].forEach(o => W.box(z, -86.1, 5.78, G.MKZ + o, 29.6, .025, .025, 0x5f3f2b)); const m = W.flushZone(z); if (m) G.outG.add(m); })();
function waveFlags(t) { flagAt.forEach(f => { fe.set(Math.sin(t * 2.3 + f.ph) * .16, Math.PI / 2 + Math.sin(t * 1.7 + f.ph * .7) * .22, 0); fq.setFromEuler(fe); fm.compose(fv.set(f.x, 5.76, f.z), fq, fs); f.mesh.setMatrixAt(f.idx, fm); }); flags.forEach(m => { m.instanceMatrix.needsUpdate = true; }); }
waveFlags(0); api.flagCount = flagAt.length;

/* ================= 4. 복주머니: 가까이서 누르면 매듭이 풀리고 엽전 한 닢. 첫 발견에만 1냥 ================= */
if (!S.pouches) S.pouches = {};
const pouches = D.pouches.map(p => {
  const g = new THREE.Group(); g.position.set(p.x, p.y, p.z); G.outG.add(g);
  W.part(g, W.uSphLo, p.hex, 0, .11, 0, .13, .11, .12); W.part(g, W.uCyl, p.hex, 0, .2, 0, .07, .07, .07); const knot = W.part(g, W.uSphLo, 0xe2b33c, 0, .25, 0, .04, .03, .04);
  const strs = [-1, 1].map(k => { const m = W.part(g, W.uBox, 0xe2b33c, k * .05, .3, 0, .014, .13, .014); m.rotation.z = -k * .5; return m; }); W.part(g, W.uBox, 0xf6d98a, 0, .11, .12, .05, .05, .01);
  const coin = W.part(g, W.uCyl, 0xe2b33c, 0, .3, 0, .07, .014, .07); coin.rotation.x = Math.PI / 2; coin.visible = false;
  const o = { p, g, knot, strs, coin, t: -1 };
  o.thing = G.addThing({ id: 'pouch:' + p.id, label: '복주머니', aria: p.name + ' 복주머니 열어 보기', x: p.x, z: p.z, ringY: p.y + .02, ringR: .001, hitY: p.y + .3, hit: [.8, .9, .8], labelY: p.y + .78, ax: p.ax, az: p.az, ah: p.ah, enabled: () => !G.indoor() && Math.hypot(P.x - p.x, P.z - p.z) < 3.4, act: () => openPouch(o) });
  return o;
});
function openPouch(o) {
  if (o.t >= 0) return; o.t = 0; P.pick = 1; G.emit('pouch', o.p.id); G.sfx.coin(); G.tone(2100, .08, 'triangle', .06, .05); G.tone(2650, .14, 'triangle', .05, .13);
  if (!S.pouches[o.p.id]) { S.pouches[o.p.id] = Date.now(); if (G.grant('pouch-' + o.p.id, D.pouchReward)) G.coinDelta('+' + D.pouchReward); G.hint('복주머니를 찾았어요 · +' + D.pouchReward + '냥', 2600); G.saveNow(); }
}
const prevWallet = hooks.wallet;
hooks.wallet = sheet => { if (prevWallet) prevWallet(sheet); const n = D.pouches.filter(p => S.pouches[p.id]).length; sheet.appendChild(el('p', 'small pouchlog', '찾은 복주머니 ' + n + '/' + D.pouches.length + (n ? ' · ' + D.pouches.filter(p => S.pouches[p.id]).map(p => p.name).join(', ') : ''))); };
api.pouches = pouches; api.pouchFound = () => Object.keys(S.pouches).length;

/* ================= 5. 블럭월드 본행사 ‘우리 동네 해치’(스케이트 시즌이 끝난 뒤 링크 자리에) ================= */
const BE = D.blockEvent, blockG = new THREE.Group(); api.plazaG.add(blockG);
if (!S.blocks) S.blocks = {};
const cells = []; BE.rows.forEach((row, r) => row.split('').forEach((ch, c) => { if (ch === '.') return; cells.push({ i: r * 10 + c, want: BE.colors.findIndex(k => k.id === ch), x: BE.x + (c - (row.length - 1) / 2) * BE.cell, z: BE.z + (r - (BE.rows.length - 1) / 2) * BE.cell, mesh: null }); }));
(function board() {
  const z = 'blockbase', w = BE.rows[0].length * BE.cell + 1.2, d = BE.rows.length * BE.cell + 1.2;
  W.box(z, BE.x, 0, BE.z, w, .03, d, 0xe9e2cf); [[0, -d / 2], [0, d / 2]].forEach(a => W.box(z, BE.x, 0, BE.z + a[1], w + .2, .12, .14, 0x3f6aa8)); [-w / 2, w / 2].forEach(a => W.box(z, BE.x + a, 0, BE.z, .14, .12, d, 0x3f6aa8));
  cells.forEach(c => W.box(z, c.x, .03, c.z, BE.cell - .08, .012, BE.cell - .08, [0xe6dfcf, 0xd9c08a, 0xc4dfea][c.want]));
  W.box(z, BE.tray.x, 0, BE.tray.z, 1.6, .45, .8, 0x3f6aa8); BE.colors.forEach((k, i) => W.box(z, BE.tray.x - .48 + i * .48, .45, BE.tray.z, .36, .2, .54, k.hex));
  [-.3, .3].forEach(k => W.box(z, BE.photo.x + k, .005, BE.photo.z, .2, .012, .42, 0xf08a24)); W.cyl(z, BE.photo.x + .9, 0, BE.photo.z, .03, 1.3, 0x4a4f57, 6);
  const m = W.flushZone(z); if (m) blockG.add(m);
  W.sign(blockG, '광화문 블럭월드 · ' + BE.name, BE.x, 1.5, BE.z - d / 2 - .1, 'S', { w: 3.4, h: .44, bg: 0x3f6aa8, fg: 0xffffff }); W.cyl(blockG ? 'bp' : 'bp', BE.x - 1.6, 0, BE.z - d / 2 - .12, .04, 1.5, 0x4a4f57, 6); W.cyl('bp', BE.x + 1.6, 0, BE.z - d / 2 - .12, .04, 1.5, 0x4a4f57, 6); const mp = W.flushZone('bp'); if (mp) blockG.add(mp);
  W.sign(blockG, '사진 자리', BE.photo.x + .9, 1.42, BE.photo.z + .02, 'S', { w: .9, h: .3, bg: 0xf08a24, fg: 0xffffff });
})();
function drawBlocks() { cells.forEach(c => { const v = S.blocks[c.i]; if (v === undefined) { if (c.mesh) c.mesh.visible = false; return; } if (!c.mesh) c.mesh = W.part(blockG, W.uBox, BE.colors[v].hex, c.x, .2, c.z, BE.cell - .1, .3, BE.cell - .1); c.mesh.visible = true; c.mesh.material = W.lam(BE.colors[v].hex); }); }
const filled = () => cells.filter(c => S.blocks[c.i] !== undefined).length;
let pick = -1;
if (BLK) G.addThing({ id: 'blocktray', label: '블록 상자', aria: BE.name + ' 블록 색 고르기', x: BE.tray.x, z: BE.tray.z, ringY: .03, ringR: .9, hitY: .5, hit: [1.9, 1.1, 1.1], labelY: 1.1, ax: BE.tray.x, az: BE.tray.z + 1.15, ah: Math.PI, enabled: () => api.plazaMode() === 'blocks', act: () => { if (pick < 0) pick = 1; G.hideHint(); G.renderCtx(); } });
hooks.ctx.push(ctx => {
  if (pick < 0 || api.plazaMode() !== 'blocks') return false; const n = filled(), done = n >= cells.length;
  const w = el('span', 'what wide'); w.appendChild(el('b', '', BE.name + ' · ')); w.appendChild(document.createTextNode(done ? '완성! 곁의 사진 자리에 서 보세요' : n + '/' + cells.length + '조각 · 색을 고르고 밑그림의 빈자리를 눌러요')); ctx.appendChild(w);
  if (!done) BE.colors.forEach((k, i) => ctx.appendChild(btn(i === pick ? 'go' : 'sub', k.name, () => { pick = i; G.renderCtx(); })));
  else ctx.appendChild(btn('sub', '다시 쌓기', () => { S.blocks = {}; S.blocksDone = 0; drawBlocks(); G.saveNow(); G.renderCtx(); }));
  ctx.appendChild(btn('sub', '닫기', () => { pick = -1; G.renderCtx(); })); return true;
});
hooks.tap.push((x, z) => {
  if (pick < 0 || api.plazaMode() !== 'blocks') return false;
  const c = cells.find(k => Math.abs(k.x - x) < BE.cell / 2 && Math.abs(k.z - z) < BE.cell / 2); if (!c) return false;
  if (Math.hypot(P.x - c.x, P.z - c.z) > 7.5) { G.hint('조금 더 가까이 가서 눌러요'); return true; }
  if (S.blocks[c.i] !== undefined) return true;
  S.blocks[c.i] = pick; click(); P.pick = 1; drawBlocks(); const n = filled();
  if (n >= cells.length) { S.blocksDone = Date.now(); G.tone(660, .1, 'sine', .07, .1); G.tone(880, .16, 'sine', .07, .22); G.hint('‘' + BE.name + '’ 완성! 곁의 사진 자리에 서 보세요', 5200); }
  G.saveNow(); G.renderCtx(); return true;
});
api.blocks = { cells, filled, place: (i, col) => { const c = cells[i]; pick = col; return hooks.tap.some(f => f(c.x, c.z)); }, pick: () => pick };
function modeNow(m) { blockG.visible = BLK && m === 'blocks'; boothG.visible = BLK && m === 'rink'; if (m !== 'blocks' && pick >= 0) { pick = -1; G.renderCtx(); } }
api.onPlazaMode(modeNow); modeNow(api.plazaMode()); drawBlocks();

/* ================= 매 프레임(가벼운 것만) ================= */
hooks.update.push(dt => {
  if (miniDrop) { miniDrop.position.y = Math.max(.62, miniDrop.position.y - dt * 2.4); if (miniDrop.position.y <= .62) { click(); miniDrop = null; } }
  if (!G.indoor() && P.z < -24 && P.x < -58 && P.x > -113) waveFlags(P.time);
  if (pick >= 0 && Math.hypot(P.x - BE.x, P.z - BE.z) > 9) { pick = -1; G.renderCtx(); }
  pouches.forEach(o => {
    if (o.t < 0) return; o.t += dt; const u = Math.min(1, o.t / 1.5), k = Math.sin(Math.PI * Math.min(1, o.t / .5) * .5);
    o.knot.scale.setScalar(.04 * (1 - .6 * k)); o.strs.forEach((m, i) => { m.rotation.z = (i ? -1 : 1) * (.5 + 1.0 * k); });
    o.coin.visible = u < 1; o.coin.position.y = .3 + Math.sin(Math.PI * u) * .55; o.coin.rotation.y = u * 14;
    if (o.t > 2.2) { o.t = -1; o.knot.scale.setScalar(.04); o.strs.forEach((m, i) => { m.rotation.z = (i ? -1 : 1) * .5; }); o.coin.visible = false; }
  });
});
});
})();
