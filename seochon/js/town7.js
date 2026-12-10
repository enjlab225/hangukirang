/* 한국이랑 · 서촌이랑 동네 기능 7: 경복궁 야간 산책(게임 속 연출) — 관람 입구에서 고르기, 불빛, 조용한 관람객, 안내원, 난간 야경과 사진 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn, clamp = G.clamp, angDiff = G.angDiff;
const NW = D.nightWalk, DIN = D.doors.find(d => d.id === 'palace-in'), DOUT = D.doors.find(d => d.id === 'palace-out');
if (!Array.isArray(S.photos)) S.photos = [];

/* ----- 관람 입구: 눌렀을 때만 낮 관람 / 야간 산책을 고른다 ----- */
let choice = false, active = false, pending = null, pendT = 0;
hooks.door = d => { if (d.id !== 'palace-in') return false; choice = true; G.hideHint(); G.renderCtx(); return true; };
function enter(mode) { choice = false; pending = mode; pendT = 0; S.palaceWalk = { mode: mode, sx: NW.safe[0].x, sz: NW.safe[0].z }; G.saveNow(); G.renderCtx(); G.warp(DIN.to); }   // 낮·밤은 화면이 가려진 사이, 궁 안에 들어선 순간에 바꾼다
hooks.ctx.push(ctx => {
  if (!choice) return false; const w = el('span', 'what wide'); w.appendChild(el('b', '', '경복궁 관람 입구 · ')); w.appendChild(document.createTextNode('야간 산책은 게임 속 연출이에요'));
  ctx.appendChild(w); ctx.appendChild(btn('go', '낮 관람', () => enter('day'))); ctx.appendChild(btn('go', '야간 산책', () => enter('night'))); ctx.appendChild(btn('sub', '닫기', () => { choice = false; G.renderCtx(); })); return true;
});
function leave() { active = false; pending = null; if (S.palaceWalk) { S.palaceWalk = null; G.saveNow(); } if (api.walkMode()) api.setWalkMode(null); viewing = false; }
/* 중간에 끊겼다 돌아오면 마지막으로 지난 안전한 자리(없으면 관람 입구)에서 잇는다 */
if (S.palaceWalk && (S.palaceWalk.mode === 'night' || S.palaceWalk.mode === 'day')) {
  const ok = G.inPalace(S.palaceWalk.sx, S.palaceWalk.sz) && G.inWalk(S.palaceWalk.sx, S.palaceWalk.sz), p = ok ? { x: S.palaceWalk.sx, z: S.palaceWalk.sz } : NW.safe[0];
  P.x = p.x; P.z = p.z; P.h = Math.PI; P.path = []; P.lastSafe = { x: p.x, z: p.z }; active = true; api.setWalkMode(S.palaceWalk.mode);
  if (S.palaceWalk.mode === 'night') setTimeout(() => G.hint('야간 산책을 이어가요 · 게임 속 연출이에요', 4600), 1400);
} else if (S.palaceWalk) S.palaceWalk = null;
const nightHere = () => api.walkMode() === 'night' && G.inPalace(P.x, P.z) && !G.indoor();

/* ----- 밤에만 보이는 것: 품계석 옆 낮은 불, 행각 기둥 사이의 빛, 연못에 비친 경회루 ----- */
const nwG = new THREE.Group(); nwG.visible = false; G.outG.add(nwG);
const add = THREE.AdditiveBlending, q90 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), qY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), q0 = new THREE.Quaternion(), m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
(function decor() {
  const z = 'nw'; const stones = []; [-1, 1].forEach(s => { for (let i = 0; i < 12; i += 2) { const zz = -54 - i * 1.5; W.box(z, s * 3.5, 0, zz, .1, .14, .1, 0xffd98a); stones.push([s * 3.25, zz]); } });   // 품계석 하나 건너 하나, 돌 바깥쪽 발치에 낮은 불
  const m = W.flushZone(z, true); if (m) nwG.add(m);
  const pool = new THREE.InstancedMesh(new THREE.CircleGeometry(.55, 12), new THREE.MeshBasicMaterial({ color: 0xffd98a, map: HG.world.poolMap, transparent: true, opacity: .26, depthWrite: false, blending: add }), stones.length);
  stones.forEach((p, i) => { m4.compose(v3.set(p[0], .035, p[1]), q90, one); pool.setMatrixAt(i, m4); }); pool.frustumCulled = false; pool.renderOrder = 2; nwG.add(pool);
  const gaps = []; for (let zz = -56.2; zz <= -49.6; zz += 1.65) gaps.push([-16.46, zz]); for (let zz = -74.3; zz <= -69; zz += 1.65) gaps.push([-16.46, zz]);
  for (let zz = -56.2; zz <= -49.6; zz += 1.65) gaps.push([-18.94, zz]); for (let zz = -74.3; zz <= -69; zz += 1.65) gaps.push([-18.94, zz]);   // 서쪽 길에서 보이는 바깥벽
  const south = []; [-1, 1].forEach(s => { for (let xx = 6.3; xx <= 16.4; xx += 1.65) south.push([s * xx, -45.96]); });   // 근정문 양옆 행각(남쪽 벽) for (let zz = -74.3; zz <= -49.6; zz += 1.65) gaps.push([16.46, zz]);
  [-1, 1].forEach(s => { for (let zz = -43.7; zz <= -22.6; zz += 1.65) gaps.push([s * 12.46, zz]); });   // 행각 안쪽 벽: 기둥 사이마다 새어 나오는 빛
  const glow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.0, 1.7), new THREE.MeshBasicMaterial({ color: 0xffc66b, transparent: true, opacity: .22, depthWrite: false, blending: add, side: THREE.DoubleSide }), gaps.length + south.length);
  gaps.forEach((p, i) => { m4.compose(v3.set(p[0], 1.42, p[1]), qY, one); glow.setMatrixAt(i, m4); }); south.forEach((p, i) => { m4.compose(v3.set(p[0], 1.42, p[1]), q0, one); glow.setMatrixAt(gaps.length + i, m4); }); glow.frustumCulled = false; glow.renderOrder = 3; nwG.add(glow);
  /* 물에 거꾸로 비친 경회루: 기둥 불빛은 길게, 지붕은 어둡게 */
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d');
  for (let i = 0; i < 7; i++) { const g = x.createLinearGradient(0, 0, 0, 110); g.addColorStop(0, 'rgba(255,205,120,.4)'); g.addColorStop(1, 'rgba(255,205,120,0)'); x.fillStyle = g; x.fillRect(22 + i * 33, 0, 14, 110); }
  x.fillStyle = 'rgba(60,44,38,.8)'; x.beginPath(); x.moveTo(0, 96); x.lineTo(256, 96); x.lineTo(232, 138); x.quadraticCurveTo(128, 160, 24, 138); x.fill(); x.fillStyle = 'rgba(170,70,50,.5)'; x.fillRect(14, 84, 228, 12);
  const ref = new THREE.Mesh(new THREE.PlaneGeometry(22, 12.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .6, depthWrite: false })); ref.rotation.x = -Math.PI / 2; ref.position.set(-40.5, -.006, -79.4); ref.renderOrder = 3; nwG.add(ref); api.pavRef = ref;
})();
/* 연못가 난간과 나가는 곳(낮에도 있다) */
(function rail() {
  const z = 'ghrail'; for (let x = -50; x <= -31; x += 1.9) W.cyl(z, x, 0, -71.0, .05, .8, 0x8a2f25, 6); W.box(z, -40.5, .74, -71.0, 19.2, .07, .09, 0x8a2f25); W.box(z, -40.5, .4, -71.0, 19.2, .04, .06, 0x8a2f25);
  W.cyl(z, NW.exit.x, 0, NW.exit.z, .04, 1.9, 0x4a4f57, 6); const m = W.flushZone(z); if (m) G.outG.add(m);
  W.sign(G.outG, '출구 · 광화문으로', NW.exit.x, 1.72, NW.exit.z + .03, 'S', { w: 1.7, h: .34, bg: 0x2f4b6e, fg: 0xfff3d6 });
})();
G.addThing({ id: 'nightexit', label: '출구', aria: '출구 · 광화문 앞으로 나가기', x: NW.exit.x, z: NW.exit.z, ringY: .03, ringR: .5, hitY: 1.0, hit: [1.1, 2.0, .8], labelY: 2.1, ax: NW.exit.x, az: NW.exit.z + .85, ah: Math.PI, enabled: () => G.inPalace(P.x, P.z), act: () => G.warp(DOUT.to) });

/* ----- 난간에서 야경 보기, 원할 때만 사진 ----- */
let viewing = false, viewCam = 0, shotMsg = '';
G.addThing({ id: 'ghrail', label: '난간', aria: '난간에서 경회루 바라보기', x: NW.rail.x, z: NW.rail.z - .25, ringY: .03, ringR: .8, hitY: .6, hit: [2.8, 1.3, .9], labelY: 1.25, ax: NW.rail.x, az: NW.rail.z + .78, ah: Math.PI, enabled: () => G.inPalace(P.x, P.z), act: () => { viewing = true; shotMsg = ''; G.hideHint(); G.renderCtx(); } });
function snap() {
  let url = ''; try { G.renderer.render(G.scene, G.camera); const src = G.renderer.domElement, c = document.createElement('canvas'); c.width = 120; c.height = 160; const cw = Math.min(src.width, src.height * .75), ch = cw / .75; c.getContext('2d').drawImage(src, (src.width - cw) / 2, (src.height - ch) * .3, cw, ch, 0, 0, 120, 160); url = c.toDataURL('image/jpeg', .72); } catch (e) { url = ''; }
  S.photos.unshift({ place: api.walkMode() === 'night' ? '경회루 야경' : '경회루', t: Date.now(), img: url }); if (S.photos.length > 3) S.photos.length = 3;
  const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:.85;pointer-events:none;transition:opacity .35s;z-index:9'; document.body.appendChild(f); requestAnimationFrame(() => { f.style.opacity = '0'; }); setTimeout(() => f.remove(), 500);
  G.tone(1900, .03, 'square', .05); G.tone(1200, .05, 'square', .04, .05); shotMsg = '사진을 저장했어요. 지갑에서 볼 수 있어요'; G.saveNow(); G.renderCtx();
}
hooks.ctx.push(ctx => {
  if (!viewing) return false; const night = api.walkMode() === 'night';
  const w = el('span', 'what wide'); w.appendChild(el('b', '', '경회루 연못가 · ')); w.appendChild(document.createTextNode(shotMsg || (night ? '물에 비친 누각이 일렁여요. 사진은 원할 때만 찍어요' : '연못 건너 경회루가 보여요'))); ctx.appendChild(w);
  ctx.appendChild(btn('go', '사진 찍기', snap)); ctx.appendChild(btn('sub', '그만 보기', () => { viewing = false; G.renderCtx(); G.hint('나갈 때는 난간 왼쪽 "출구" 표지를 눌러요', 4200); })); return true;
});
const prevCam = hooks.camX; hooks.camX = () => (prevCam ? prevCam() : 0) + viewCam;
const prevWallet = hooks.wallet;
hooks.wallet = sheet => { if (prevWallet) prevWallet(sheet); if (!S.photos.length) return; const p = el('p', 'small photolog', '찍은 사진 ' + S.photos.length + '장 · ' + S.photos[0].place); sheet.appendChild(p); const row = el('div', 'row');
  S.photos.forEach(ph => { if (!ph.img) return; const im = new Image(); im.alt = ph.place; im.width = 54; im.height = 72; im.style.cssText = 'border-radius:6px;border:1px solid var(--line)'; im.onerror = () => im.remove(); im.src = ph.img; row.appendChild(im); }); sheet.appendChild(row); };

/* ----- 조용한 관람객과 안내원(밤 산책에서만) ----- */
const folkG = new THREE.Group(); folkG.visible = false; G.outG.add(folkG);
const mk = (c, lamp) => { const A = W.buildAvatar({ top: c.top || 0x2f4b6e, pants: c.pants || 0x23262b, shoe: 0x2a2320, hair: c.hair || 0x2a2320, lite: true, bun: !!c.bun, hat: lamp ? 0x23262b : 0 }); folkG.add(A.root); return A; };
const visitors = NW.visitors.map((c, i) => { const A = mk(c), p = c.route ? c.route[0] : c.at, n = { c, A, x: p[0], z: p[1], h: c.route ? 0 : p[2], speed: 0, phase: 0, gait: 0, time: i * 2.3, reachL: 0, reachR: 0, headY: 0, look: 0, bow: 0, i: 1, wait: i * 1.5 };
  if (c.photo) W.part(A.armR, W.uBox, 0x23262b, 0, -.28, .06, .07, .12, .015); return n; });
const guides = NW.guides.map((c, i) => { const A = mk({ top: 0x3b2a55, pants: 0x23262b }, true), lamp = W.part(A.armL, W.uSphLo, 0xffd98a, 0, -.36, .04, .08, .1, .08); lamp.material = new THREE.MeshBasicMaterial({ color: 0xffd98a });
  return { c, A, x: c.x, z: c.z, h: c.h, speed: 0, phase: 0, gait: 0, time: i, reachL: .55, reachR: 0, headY: 0, bow: 0, bowT: 0, still: 0, said: false, count: 0 }; });
function folk(dt) {
  const k = Math.min(1, dt * 6);
  visitors.forEach(n => { const c = n.c; n.time += dt; let spd = 0, rl = 0, rr = 0, hy = 0;
    if (c.route) { if (n.wait > 0) { n.wait -= dt; hy = Math.sin(n.time * .5) * .6; } else { const t = c.route[n.i], dx = t[0] - n.x, dz = t[1] - n.z, d = Math.hypot(dx, dz); if (d < .15) { n.wait = t[2] || 0; n.i = (n.i + 1) % c.route.length; } else { const hh = Math.atan2(dx, dz); n.h += clamp(angDiff(hh, n.h), -dt * 3, dt * 3); if (Math.abs(angDiff(hh, n.h)) < .9) { const s = Math.min(d, c.speed * dt); n.x += dx / d * s; n.z += dz / d * s; spd = c.speed; n.phase += c.speed * dt * 3.9; } } } }
    else if (c.photo) { rr = .8; rl = .5; hy = Math.sin(n.time * .4) * .1; } else { hy = Math.sin(n.time * .3) * .35; }
    n.speed = spd; n.reachL += (rl - n.reachL) * k; n.reachR += (rr - n.reachR) * k; n.headY += (hy - n.headY) * k; n.A.root.position.set(n.x, 0, n.z); n.A.root.rotation.y = n.h; W.poseAvatar(n.A, n); });
  guides.forEach(g => { g.time += dt; if (g.bowT > 0) g.bowT = Math.max(0, g.bowT - dt); g.bow = .22 * Math.sin(Math.PI * Math.min(1, g.bowT / 1.2)); const d = Math.hypot(P.x - g.x, P.z - g.z), near = d < 3.4;
    if (near && P.speed < .05 && P.mode === 'free') g.still += dt; else g.still = 0;
    if (g.still > .55 && !g.said) { g.said = true; g.count++; g.bowT = 1.2; G.say(() => G.headPos(g.A), g.c.line, 3600); }   // 가까이 멈춰 섰을 때만 한마디
    if (d > 6.5) g.said = false;
    g.headY += ((near ? clamp(angDiff(Math.atan2(P.x - g.x, P.z - g.z), g.h), -1, 1) : Math.sin(g.time * .5) * .4) - g.headY) * k; g.A.root.position.set(g.x, 0, g.z); g.A.root.rotation.y = g.h; W.poseAvatar(g.A, g); });
}
api.nightWalk = { guides, visitors, active: () => active, viewing: () => viewing, snap, photos: () => S.photos, enter, state: () => S.palaceWalk };

hooks.update.push(dt => {
  const inP = G.inPalace(P.x, P.z) && !G.indoor();
  if (pending && inP) { const m = pending; api.setWalkMode(m); pending = null; active = true; if (m === 'night') G.hint('한국이랑 야간 산책 · 게임 속 연출이에요(실제 행사 일정이 아니에요)', 5600); }
  else if (pending && (pendT += dt) > 2 && P.mode !== 'warp') leave();   // 들어가지 못했으면 없던 일로
  if (active && !inP && P.mode !== 'warp') leave();
  if (choice && Math.hypot(P.x - DIN.ax, P.z - DIN.az) > 3) { choice = false; G.renderCtx(); }
  const night = nightHere(); nwG.visible = night; folkG.visible = night;
  if (viewing && (Math.hypot(P.x - NW.rail.x, P.z - NW.rail.z - .78) > 1.4 || !inP)) { viewing = false; G.renderCtx(); }
  viewCam += ((viewing ? -2.6 : 0) - viewCam) * Math.min(1, dt * 3);
  if (!inP) return;
  if (active && S.palaceWalk) for (let i = NW.safe.length - 1; i >= 0; i--) { const s = NW.safe[i]; if (Math.hypot(P.x - s.x, P.z - s.z) < 3.2) { if (S.palaceWalk.sx !== s.x || S.palaceWalk.sz !== s.z) { S.palaceWalk.sx = s.x; S.palaceWalk.sz = s.z; G.saveNow(); } break; } }
  if (night) { folk(dt); api.pavRef.material.opacity = .52 + .1 * Math.sin(P.time * 1.1); api.pavRef.scale.x = 1 + .02 * Math.sin(P.time * 1.6); }
});
});
})();
