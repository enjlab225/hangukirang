/* 한국이랑 · 서촌이랑 동네 기능 16: 조용사 — 경복궁역 출입구 옆 골목 끝의 작은 절(게임 속 가상의 절).
   골목과 일주문, "조용사" 표지, 마루의 책(오늘의 한 문장 따라 쓰기), 다 쓰면 목탁 한 번.
   시간 제한·순위·엽전 보상이 없다. 쓰던 글은 한국 시간으로 그날 동안 남는다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn, C = W.C;
const I = G.IN.joyongsa, room = G.rooms.joyongsa; if (!I || !room) return;
const ox = I.origin.x, oz = I.origin.z, AX = I.moved ? I.moved.old.x : I.street.x, GZ = I.moved ? I.moved.old.z : I.street.z, T = D.temple;   // 바깥 모형은 예전 자리 기준으로 짓고 묶음째 옮긴다
const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), qf = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), v3 = new THREE.Vector3(), sc = new THREE.Vector3();
const north = m => { m.rotation.y = Math.PI; return m; };   // 남쪽을 보는 화면(골목 안)에서 읽히게 북쪽을 향한다

/* ---------- 1) 바깥: 골목 바닥과 담, 연등 줄, 일주문, 표지 ---------- */
const ext = new THREE.Group(); G.outG.add(ext);   /* 바깥 모형 묶음: 실측 지도에서는 통째로 돌려 조계사 자리(우정국로 서쪽)로 옮긴다 */
const zn = 'jys', red = 0x9c3a2c, teal = 0x2f6f5e, cols = [0xf29ab5, 0xf6d76a, 0x8fd0a8, 0x8fbfe8, 0xf08a5a];
/* 골목 입구(M0)부터 일주문(GZ)까지. 실측 지도에서는 우정국로 보도에서 몇 걸음(lane)만 들어간다 */
const M0 = I.moved && I.moved.lane ? GZ - I.moved.lane : 7.8, LEN = GZ + .15 - M0, RW0 = Math.min(M0 + 3.6, GZ + .15 - .9);
W.box(zn, AX, 0, M0 + LEN / 2, 3.5, .014, LEN, 0xd3ccbc);
for (let z = M0 + .8, i = 0; z < GZ - 1.2; z += .95, i++) W.box(zn, AX + (i % 2 ? .14 : -.14), .014, z, .7, .012, .5, 0xc4bdac);
W.box(zn, AX - 1.78, 0, (M0 + 1.2 + GZ + .15) / 2, .26, 1.5, GZ + .15 - M0 - 1.2, C.wall); W.box(zn, AX - 1.78, 1.5, (M0 + 1.2 + GZ + .15) / 2, .44, .13, GZ + .35 - M0 - 1.2, C.tile);
W.box(zn, AX + 1.78, 0, (RW0 + GZ + .15) / 2, .26, 1.5, GZ + .15 - RW0, C.wall); W.box(zn, AX + 1.78, 1.5, (RW0 + GZ + .15) / 2, .44, .13, GZ + .35 - RW0, C.tile);
/* 일주문: 붉은 기둥 둘, 청록 들보, 단청 띠, 기와지붕. 문 뒤로 담과 법당 지붕이 보인다 */
[-1.25, 1.25].forEach(k => { W.cyl(zn, AX + k, 0, GZ, .17, 3.0, red, 10); W.cyl(zn, AX + k, 0, GZ, .26, .16, C.stoneD, 10); });
W.box(zn, AX, 2.86, GZ, 3.5, .2, .3, teal); W.box(zn, AX, 2.5, GZ, 2.9, .12, .16, teal);
for (let i = 0; i < 11; i++) W.box(zn, AX - 1.5 + i * .3, 2.72, GZ - .14, .16, .1, .04, [red, 0xe2b33c, 0x3f6aa8, 0xf1ead8][i % 4]);
W.ridge(zn, AX, 3.06, GZ, 4.6, 1.0, 2.2, .8, C.tile);
[-1, 1].forEach(k => { W.box(zn, AX + k * 4.0, 0, GZ + .5, 5.4, 2.0, .28, C.wall); W.box(zn, AX + k * 4.0, 2.0, GZ + .5, 5.6, .14, .46, C.tile); });
[-1, 1].forEach(k => W.box(zn, AX + k * .78, 0, GZ + .34 + .2, .1, 2.3, .9, 0x7a4f33, k * .5));   // 반쯤 열린 나무 문짝
W.box(zn, AX, 0, GZ + 5.2, 9.4, 2.5, 4.6, C.plaster); W.ridge(zn, AX, 2.5, GZ + 5.2, 10.6, 1.5, 5.8, .8, C.tile);
/* 골목 모퉁이 표지 기둥(사직로에서 서쪽을 보는 화면에 읽힌다) */
const PX = AX - 1.95, PZ = M0 + .55;
W.cyl(zn, PX, 0, PZ, .05, 2.5, 0x4a3a2c, 6); W.box(zn, PX, 2.44, PZ, .14, .08, .14, 0xe2b33c); W.box(zn, PX, 1.36, PZ, .012, .26, .012, 0x3a3230);
const out = W.flushZone(zn); if (out) ext.add(out);
north(W.sign(ext, I.name, AX, 2.5, GZ - .2, 'S', { w: 1.5, h: .42, bg: 0x2a2018, fg: 0xf1d9a0, border: true }));
W.sign(ext, '← ' + I.name, PX + .04, 2.08, PZ, 'E', { w: 1.3, h: .34, bg: 0x2a2018, fg: 0xf1d9a0 });
W.sign(ext, I.moved ? '우정국로 · 일주문' : '역 출입구 옆 골목 안', PX + .04, 1.72, PZ, 'E', { w: 1.3, h: .26, bg: 0xf1ead8, fg: 0x2a2018 });
if (!I.moved) { const K = D.kiosk; W.sign(G.outG, '↓ ' + I.name, K.x + .29, .9, K.z - 1.55, 'E', { w: 1.1, h: .36, bg: 0x2a2018, fg: 0xf1d9a0 }); }   // 안내소 옆 표지 기둥에도 한 줄
/* 연등: 골목 위 한 줄과 표지 기둥의 등 하나. 낮에도 색이 보이고 밤에는 빛 무리와 바닥의 빛이 더해진다 */
const LN = []; for (let z = M0 + 1.8, i = 0; z < GZ - 1.5; z += 1.25, i++) LN.push([AX + (i % 2 ? .95 : -.95), 2.25, z, cols[i % 5]]);
if (!LN.length) LN.push([AX + .95, 2.25, M0 + LEN / 2, cols[0]], [AX - .95, 2.25, M0 + LEN / 2, cols[1]]);
LN.push([PX, 1.16, PZ, cols[0]]);
const lanterns = new THREE.InstancedMesh(W.uSphLo, new THREE.MeshBasicMaterial({ color: 0xffffff }), LN.length), _c = new THREE.Color();
LN.forEach((p, i) => { m4.compose(v3.set(p[0], p[1], p[2]), q0, sc.set(.13, .12, .13)); lanterns.setMatrixAt(i, m4); lanterns.setColorAt(i, _c.setHex(p[3])); }); lanterns.frustumCulled = false; ext.add(lanterns);
const WL = GZ - .75 - M0 - 1.3; if (WL > .5) [-.95, .95].forEach(k => { const wire = new THREE.Mesh(W.uBox, W.lam(0x3a3230)); wire.scale.set(.012, .012, WL); wire.position.set(AX + k, 2.4, M0 + 1.3 + WL / 2); ext.add(wire); });
const outNight = new THREE.Group(); outNight.visible = false; ext.add(outNight);
const addHalo = (grp, list, r) => { const h = new THREE.InstancedMesh(W.uSphLo, new THREE.MeshBasicMaterial({ color: 0xffc56a, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending }), list.length); list.forEach((p, i) => { m4.compose(v3.set(p[0], p[1], p[2]), q0, sc.set(r, r, r)); h.setMatrixAt(i, m4); }); h.frustumCulled = false; h.renderOrder = 3; grp.add(h); return h; };
const addPool = (grp, x, z, rx, rz, op) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0xffc77a, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); m.quaternion.copy(qf); m.scale.set(rx, rz, 1); m.position.set(x, .05, z); m.renderOrder = 2; grp.add(m); return m; };
addHalo(outNight, LN, .3); addPool(outNight, AX, M0 + LEN / 2 - .1, 1.7, Math.max(1, LEN * .47), .13); addPool(outNight, AX, GZ - 1.0, 1.9, 1.5, .12);
if (I.moved) { ext.rotation.y = -Math.PI / 2; ext.position.set(I.moved.gate.x + I.moved.old.z, 0, I.moved.gate.z - I.moved.old.x); }

/* ---------- 2) 안: 목탁과 채(움직이므로 따로 만든다), 밤의 연등 빛 ---------- */
const dk = I.desk, MX = ox + dk.x + .2, MZ = oz + dk.z + .02;
W.part(room.g, W.uCyl, 0x9c3a2c, MX, .522, MZ, .075, .016, .075);                          // 목탁 받침(작은 방석)
const mok = new THREE.Group(); mok.position.set(MX, .585, MZ); room.g.add(mok);
W.part(mok, W.uSph, 0x8a5d3b, 0, 0, 0, .062, .056, .058); W.part(mok, W.uBox, 0x3a2a22, 0, -.006, .054, .07, .012, .012); W.part(mok, W.uCyl, 0x8a5d3b, 0, .06, -.02, .012, .03, .012);
const stick = new THREE.Group(); stick.position.set(MX + .11, .54, MZ + .04); room.g.add(stick);
{ const h = W.part(stick, W.uCyl, 0x6b4a33, 0, .07, 0, .008, .15, .008); const b = W.part(stick, W.uSphLo, 0xd9b98a, 0, .15, 0, .022, .026, .022); stick.rotation.z = -1.3; void h; void b; }
const inNight = new THREE.Group(); inNight.visible = false; room.g.add(inNight);
{ const L2 = []; [[-1.3, 3.2], [-2.6, 3.32]].forEach((r, k) => { for (let i = 0; i < 8; i++) L2.push([ox - 3.85 + i * 1.1 + k * .3, r[1] - .1 * Math.sin(Math.PI * (i + .5) / 8), oz + r[0]]); });
  addHalo(inNight, L2, .38); addPool(inNight, ox, oz - 2.3, 3.6, 1.9, .12); addPool(inNight, ox + I.lamp.x, oz + I.lamp.z, 1.3, 1.3, .16); }

/* ---------- 3) 오늘의 한 문장 ---------- */
const dayKey = () => X.kstNow().toISOString().slice(0, 10);
const todayLine = () => { const n = Math.floor(X.kstNow().getTime() / 864e5); return T.lines[((n % T.lines.length) + T.lines.length) % T.lines.length]; };
function state() {   // 날짜가 바뀌었거나 문장이 바뀌었으면 새로 시작한다(앞날의 기록은 지운다. 순위나 누적 기록은 두지 않는다)
  const d = dayKey(), ln = todayLine();
  if (!S.temple || S.temple.day !== d || S.temple.id !== ln.id) S.temple = { day: d, id: ln.id, draft: '', done: false };
  return S.temple;
}
/* 한글 조합: 마지막 글자가 아직 만들어지는 중이면 틀린 글자로 치지 않는다 */
const LJ = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', TJ = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const TSPLIT = { 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ' };
const DBL = { 'ㄱ': 'ㄲ', 'ㄷ': 'ㄸ', 'ㅂ': 'ㅃ', 'ㅅ': 'ㅆ', 'ㅈ': 'ㅉ' }, VPRE = { 9: 8, 10: 8, 11: 8, 14: 13, 15: 13, 16: 13, 19: 18 };
const VJ = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const dec = ch => { const c = ch ? ch.charCodeAt(0) - 0xAC00 : -1; return c >= 0 && c < 11172 ? [Math.floor(c / 588), Math.floor(c % 588 / 28), c % 28] : null; };
function pending(a, b, next) {   // a: 지금 친 마지막 글자, b: 그 자리에 와야 할 글자, next: 그다음 글자
  if (a === b) return true; const db = dec(b); if (!db) return false;
  if (LJ.indexOf(a) >= 0) return LJ[db[0]] === a || DBL[a] === LJ[db[0]];                 // 첫소리만 친 상태
  if (VJ.indexOf(a) >= 0) return true;                                                     // 모음만 떠 있는 자판(천지인 등)
  const da = dec(a); if (!da) return false;
  if (da[0] !== db[0] && DBL[LJ[da[0]]] !== LJ[db[0]]) return false;
  if (da[0] !== db[0]) return da[2] === 0;
  if (da[1] !== db[1]) return da[2] === 0 && (VPRE[db[1]] === da[1] || da[1] === 20 || da[1] === 18);   // 겹모음의 앞 모음, 천지인의 ㅣ·ㅡ
  if (da[2] === 0) return true;                                                            // 받침을 아직 안 침
  const ta = TJ[da[2]], tb = TJ[db[2]], dn = dec(next), nl = dn ? LJ[dn[0]] : '';
  if (tb) return (TSPLIT[tb] && TSPLIT[tb][0] === ta) || DBL[ta] === tb || (!!TSPLIT[ta] && TSPLIT[ta][0] === tb && TSPLIT[ta][1] === nl);
  return !!nl && (ta === nl || DBL[ta] === nl);                                            // 받침이 다음 글자의 첫소리로 넘어갈 차례
}
const norm = s => (s.normalize ? s.normalize('NFC') : s).replace(/\s+/g, ' ').replace(/^ /, '');
/* 판정: 글자마다 ok(맞음)·now(조합 중)·bad(다름)·'' (아직). 틀린 글자는 처음 한 곳만 알려 준다 */
function judge(raw, target, composing) {
  let v = norm(raw); while (v.length && v[v.length - 1] === ' ' && target[v.length - 1] !== ' ') v = v.slice(0, -1);
  const marks = [], n = v.length; let bad = -1;
  for (let i = 0; i < target.length; i++) {
    if (i >= n) { marks.push(''); continue; }
    if (v[i] === target[i]) marks.push('ok');
    else if (i === n - 1 && (composing || pending(v[i], target[i], target[i + 1]))) marks.push('now');
    else { marks.push('bad'); if (bad < 0) bad = i; }
  }
  if (bad < 0 && n > target.length) bad = target.length - 1;
  return { v, marks, bad, done: v === target };
}
api.temple = { judge, pending, today: todayLine, state: () => state(), lit: () => outNight.visible, inLit: () => inNight.visible, rings: 0 };

/* ---------- 4) 따라 쓰기 판 ---------- */
let ringT = 0, bowT = 0, kbFix = null;
function ring() {   // 목탁 한 번: 채가 내려와 치고, 속이 빈 나무 소리가 한 번 난다
  ringT = .5; api.temple.rings++;
  if (G.isSnd()) { G.tone(560, .2, 'triangle', .26, 0, 430); G.tone(1120, .06, 'sine', .08); G.noise(.03, 1400, 2, .14); }
}
/* 다 쓰면 목탁 열 번: 탁 탁 탁 … 고른 간격으로(채도 열 번 내려온다) */
let ringTimers = [];
function ring10() { ringTimers.forEach(clearTimeout); ringTimers = []; for (let i = 0; i < 10; i++) ringTimers.push(setTimeout(ring, i * 420)); }
/* 따라 쓰는 동안: 옹달샘에 물방울 떨어지듯 맑은 소리(자체 합성, 음원 파일 없음). 글자마다 한 번, 너무 잦으면 건너뛴다 */
const DROP = [659, 740, 880, 988, 1109, 1319]; let dropAt = 0, dropI = 0;
function drop() {
  const now = performance.now(); if (!G.isSnd() || now - dropAt < 70) return; dropAt = now;
  dropI = (dropI + 1 + Math.floor(Math.random() * 3)) % DROP.length; const f = DROP[dropI];
  G.tone(f, .16, 'sine', .075, 0, f * 1.9); G.tone(f * 2, .09, 'sine', .022, .012, f * 3.2); G.noise(.09, 2600, 4, .012, .02);
}
hooks.sheets = hooks.sheets || {};
hooks.sheets.pilsa = sheet => {
  const st = state(), ln = todayLine(), target = ln.line;
  const head = el('header'); const t = el('h2', '', '오늘의 한 문장'); t.id = 'sheet-t'; head.appendChild(t);
  const x = btn('x round', '×', G.closeSheet); x.setAttribute('aria-label', '마당으로 돌아가기'); x.title = '마당으로 돌아가기'; head.appendChild(x); sheet.appendChild(head);
  if (ln.src) { sheet.appendChild(el('p', 'src', ln.src)); const o = el('p', 'orig'); o.appendChild(el('span', 'han', ln.orig)); o.appendChild(el('span', 'rd', ln.read)); sheet.appendChild(o); sheet.appendChild(el('p', 'src', '아래 풀이는 한국이랑이 쓴 글이에요')); }
  else sheet.appendChild(el('p', 'src', '조용사의 한 문장 · 한국이랑이 쓴 글'));
  const tg = el('p', 'target'); tg.setAttribute('aria-label', '따라 쓸 문장: ' + target); const spans = Array.from(target).map(ch => { const s = el('span', '', ch === ' ' ? ' ' : ch); tg.appendChild(s); return s; }); sheet.appendChild(tg);
  const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'write'; inp.setAttribute('aria-label', '따라 쓰기'); inp.placeholder = '여기에 천천히 따라 써요'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('enterkeyhint', 'done'); inp.lang = 'ko'; inp.maxLength = target.length + 6; sheet.appendChild(inp);
  const note = el('p', 'note', ''); note.setAttribute('role', 'status'); sheet.appendChild(note);
  let composing = false;
  const show = () => {
    const r = judge(inp.value, target, composing); spans.forEach((s, i) => { s.className = r.marks[i]; });
    if (st.done) { note.textContent = '다 썼어요. 목탁이 열 번 울렸어요. 내일은 새 문장이 놓여요.'; note.className = 'note done'; inp.readOnly = true; return r; }
    if (r.bad >= 0) { note.textContent = '‘' + (target[r.bad] === ' ' ? '띄어쓰기' : target[r.bad]) + '’ 자리를 다시 봐 주세요. 지우고 고쳐 쓰면 돼요.'; note.className = 'note fix'; }
    else { note.textContent = r.v.length ? target.length - r.marks.filter(m => m === 'ok').length + '자 남았어요. 서두르지 않아도 돼요.' : '시간 제한은 없어요. 쓰다 닫아도 오늘 동안 남아 있어요.'; note.className = 'note'; }
    return r;
  };
  const onInput = () => {
    if (st.done) return; const was = st.draft || ''; const r = show(); st.draft = inp.value.slice(0, target.length + 6); if (inp.value.length > was.length || composing) drop();
    if (r.done) { st.done = true; st.draft = target; inp.value = target; composing = false; inp.blur(); show(); ring10(); bowT = 1.4; G.hint('오늘의 한 문장을 다 썼어요', 3600); }
    G.saveNow();
  };
  inp.addEventListener('compositionstart', () => { composing = true; });
  inp.addEventListener('compositionend', () => { composing = false; onInput(); });
  inp.addEventListener('input', e => { if (e.isComposing !== undefined) composing = !!e.isComposing; onInput(); });
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') inp.blur(); });
  inp.addEventListener('keyup', e => e.stopPropagation());
  inp.value = st.done ? target : (st.draft || ''); show();
  /* 자판이 올라오면 판을 자판 위로 올린다(보이는 화면 높이에 맞춘다) */
  const vv = window.visualViewport;
  if (vv) { kbFix = () => { const k = Math.max(0, window.innerHeight - vv.height - vv.offsetTop); sheet.style.transform = k > 40 ? 'translateY(' + (-k) + 'px)' : ''; }; vv.addEventListener('resize', kbFix); vv.addEventListener('scroll', kbFix); }
  api.temple.input = inp;
};
hooks.sheetClosed = kind => {
  if (kind !== 'pilsa') return; const vv = window.visualViewport; if (vv && kbFix) { vv.removeEventListener('resize', kbFix); vv.removeEventListener('scroll', kbFix); } kbFix = null;
  const sh = document.querySelector('#sheet'); if (sh) sh.style.transform = ''; api.temple.input = null; P.headY = 0;
};

/* ---------- 5) 누르는 것: 책, 목탁 ---------- */
const seated = () => P.mode === 'sit' && !!P.seat && P.seat.indoor === 'joyongsa';
G.addThing({ id: 'book', room: 'joyongsa', label: '책 · 오늘의 한 문장', aria: '경상 위의 책 펴고 오늘의 한 문장 따라 쓰기', x: ox + dk.x - .08, z: oz + dk.z, ringY: .54, ringR: .16, hitY: .6, hit: [.4, .24, .34], labelY: 1.02, local: true, enabled: seated,
  act: () => { G.hideHint(); P.headY = P.seat.x < ox ? .75 : -.75; G.openSheet('pilsa'); } });
G.addThing({ id: 'moktak', room: 'joyongsa', label: '목탁', aria: '목탁', x: MX, z: MZ, ringY: .54, ringR: .1, hitY: .6, hit: [.2, .2, .2], labelY: .5, below: true, local: true, enabled: seated,
  act: () => { if (state().done) { if (ringT <= 0) ring(); G.hint('목탁 한 번', 1800); } else G.hint('책을 눌러 오늘의 한 문장을 다 쓰면 목탁이 열 번 울려요', 4200); } });

let lit = null, inLit = null;
hooks.update.push(dt => {
  const ind = G.indoor(), night = X.isNight();
  const o = night && !ind; if (o !== lit) { lit = o; outNight.visible = o; }
  const n = night && ind === 'joyongsa'; if (n !== inLit) { inLit = n; inNight.visible = n; }
  if (ringT > 0) { ringT = Math.max(0, ringT - dt); const k = ringT > .36 ? (.5 - ringT) / .14 : ringT / .36; stick.rotation.z = -1.3 - .55 * Math.max(0, Math.min(1, k)); mok.scale.setScalar(1 + .08 * Math.max(0, Math.min(1, k))); }
  if (bowT > 0) { bowT = Math.max(0, bowT - dt); P.bow = .22 * Math.sin(Math.PI * Math.min(1, bowT / 1.4)); if (bowT === 0) P.bow = 0; }
  if (G.sheetOpen && G.sheetOpen() !== 'pilsa' && P.headY && ind === 'joyongsa') P.headY = 0;
});
hooks.stand.push(s => { if (s.indoor === 'joyongsa') { P.headY = 0; P.bow = 0; } });
});
})();
