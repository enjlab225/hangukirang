/* 한국이랑 · 오늘의 미션용 새 체험(2026-12-10 대표 요청 · town23.js가 신호를 듣는다)
   1) 서울공예박물관 안 공방 탁자: 반지 만들기(재료 · 무늬 고르기 → 망치로 두드리기 → 완성)            신호 ringMade
   2) 송현공원(열린송현녹지광장) 감고당길 쪽 벤치: 낮잠 12초                                             신호 napDone
   3) 덕수궁 돌담길 들머리 즉석 사진관: 네 컷 찍기(게임 화면을 아바타 앞 카메라로 네 번 찍어 한 장으로)   신호 photoDone
   4) 덕수궁 석조전 앞 전시 안내: 대한제국 이야기 네 쪽(한국이랑이 쓴 글)                                신호 exhibitDone
   5) 교보문고 안 핫트랙스 문구 매대: 노트 한 권 사기                                                     신호 notebook
   모두 게임 속 그림 · 체험이다. 실제 매장 · 기관의 로고 · 사진 · 인테리어를 본뜨지 않고, 상호는 글자만 쓴다. 제휴 아님. 결제는 게임 엽전(냥)만.
   값은 임시값(아래 PRICE). 실측 지도(realMap)가 꺼져 있으면 해당 체험은 만들지 않는다.
   game.js보다 먼저 읽는다(낮잠 벤치를 D.seats에 넣어야 game.js가 벤치와 앉기를 만든다) */
(function () {
'use strict';
if (!window.HG || !HG.data || !HG.town) return;
const D = HG.data, R = D.realMap, PI = Math.PI;
if (!R || !R.on) return;
const PRICE = { ring: 20, photo: 20, note: 15 };

/* ---------- 낮잠 벤치(게임이 그리는 보통 벤치). 감고당길 서쪽 가장자리, 공원(서쪽)을 보고 앉는다 ---------- */
const GM = (D.walk || []).find(w => w.id === 'gmg'), PK = R.east && R.east.park;
const NAP = GM && PK ? { id: 'msn-nap', kind: 'bench', nap: true, label: '송현공원 벤치 · 낮잠', x: GM.x1 - .45, z: -9, h: -PI / 2, ax: GM.x1 + .5, az: -9 } : null;
if (NAP) D.seats.push(NAP);

HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, W = G.W, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn;
const OUT = G.outG;
const kday = () => X.kstNow().toISOString().slice(0, 10);
const payId = k => k + '-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36);
function pay(k, what) {
  const pr = PRICE[k], r = G.charge(payId(k), pr);
  if (r === 'short') { G.hint(G.shortMsg(pr, what), 5200); return false; }
  if (r !== 'ok') return false; G.coinDelta('-' + pr); G.sfx.coin(); G.saveNow(); return true;
}
const part = (g, col, x, y, z, sx, sy, sz) => W.part(g, W.uBox, col, x, y + sy / 2, z, sx, sy, sz);   // 바닥(y)부터 쌓는 상자
const sheets = hooks.sheets = hooks.sheets || {};
function head(sheet, title) { sheet.appendChild(G.sheetHead(title)); }
function row(sheet) { const r = el('div', 'row'); sheet.appendChild(r); return r; }

/* ================= 1) 서울공예박물관 반지 공방 ================= */
const CI = G.IN['rs-craft'], CR = G.rooms['rs-craft'];
if (CI && CR) {
  const ox = CI.origin.x, oz = CI.origin.z, g = new THREE.Group(); CR.g.add(g);
  part(g, 0x8a6a45, ox + .2, .72, oz - 2.6, 1.1, .05, .62);   // 공방 탁자
  [[-.48, -.24], [.48, -.24], [-.48, .24], [.48, .24]].forEach(q => part(g, 0x6b4a33, ox + .2 + q[0], 0, oz - 2.6 + q[1], .05, .72, .05));
  part(g, 0x3a3f47, ox - .1, .77, oz - 2.62, .16, .12, .16);   // 모루
  part(g, 0x6b4a33, ox + .35, .77, oz - 2.55, .3, .03, .04); part(g, 0x9aa0a6, ox + .2, .77, oz - 2.55, .06, .05, .08);   // 망치
  [0xd9d9d9, 0xd9b15b, 0xc77b4f].forEach((c, i) => W.part(g, W.uCyl, c, ox + .5 + i * .1, .8, oz - 2.75, .035, .02, .035));   // 은 · 놋쇠 · 구리 고리
  W.sign(g, '반지 공방 · 게임 속 체험', ox + .2, 1.55, oz - 2.95, 'S', { w: 1.5, h: .26, bg: 0x526454, fg: 0xf8f2e7 });
  const MAT = [['silver', '은빛', '#cfd3d6'], ['brass', '놋쇠빛', '#d9b15b'], ['copper', '구리빛', '#c77b4f']];
  const PAT = [['plum', '매화'], ['wave', '물결'], ['plain', '민무늬']];
  const rs = { mat: 'silver', pat: 'plum', step: 0, hits: 0 };
  function ringSvg(mat, pat, size) {
    const c = MAT.find(m => m[0] === mat)[2], NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 120 120'); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('aria-hidden', 'true');
    const add = (t, a) => { const e = document.createElementNS(NS, t); Object.keys(a).forEach(k => e.setAttribute(k, a[k])); s.appendChild(e); return e; };
    add('ellipse', { cx: 60, cy: 64, rx: 40, ry: 36, fill: 'none', stroke: c, 'stroke-width': 13 });
    add('ellipse', { cx: 60, cy: 64, rx: 40, ry: 36, fill: 'none', stroke: 'rgba(255,255,255,.45)', 'stroke-width': 2, transform: 'translate(-3,-4)' });
    if (pat === 'plum') [0, 72, 144, 216, 288].forEach(a => add('circle', { cx: 60 + Math.cos(a * PI / 180) * 5, cy: 28 + Math.sin(a * PI / 180) * 5, r: 4, fill: '#F8F2E7', stroke: '#9D5144', 'stroke-width': 1.4 }));
    if (pat === 'wave') add('path', { d: 'M24 64 q9 -8 18 0 t18 0 t18 0 t18 0', fill: 'none', stroke: '#353A38', 'stroke-width': 2.2, opacity: .7 });
    return s;
  }
  function choice(sheet, title, list, key) {
    sheet.appendChild(el('p', 'small', title)); const r = row(sheet);
    list.forEach(o => { const b = btn(rs[key] === o[0] ? 'go' : '', o[1], () => { rs[key] = o[0]; redrawRing(); }); b.setAttribute('aria-pressed', rs[key] === o[0] ? 'true' : 'false'); r.appendChild(b); });
  }
  let ringRef = null;
  function redrawRing() { if (G.sheetOpen() === 'ring' && ringRef) { ringRef.textContent = ''; sheets.ring(ringRef); } }
  sheets.ring = sheet => {
    ringRef = sheet; head(sheet, '반지 공방 · 서울공예박물관');
    const pic = el('div'); pic.style.cssText = 'display:flex;justify-content:center;margin:4px 0'; pic.appendChild(ringSvg(rs.mat, rs.pat, 96)); sheet.appendChild(pic);
    if (rs.step === 0) {
      choice(sheet, '재료', MAT, 'mat'); choice(sheet, '무늬', PAT, 'pat');
      row(sheet).appendChild(btn('go', '만들기 · ' + PRICE.ring + '냥', () => { if (!pay('ring', '반지 만들기')) return; rs.step = 1; rs.hits = 0; redrawRing(); }));
    } else if (rs.step === 1) {
      sheet.appendChild(el('p', '', '모루에 올린 고리를 망치로 두드려 둥글게 잡아요 · ' + rs.hits + '/6'));
      const r = row(sheet), h = btn('go', '망치로 두드리기', () => {
        rs.hits++; G.tone(1500 + rs.hits * 60, .05, 'square', .05); G.tone(900, .09, 'triangle', .04, .03); P.pick = 1;
        if (rs.hits >= 6) { rs.step = 2; finishRing(); } redrawRing();
      }); r.appendChild(h); setTimeout(() => h.focus({ preventScroll: true }), 0);
    } else {
      const n = (S.rings || []).length;
      sheet.appendChild(el('p', '', '반지를 다 만들었어요! ' + MAT.find(m => m[0] === rs.mat)[1] + ' · ' + PAT.find(m => m[0] === rs.pat)[1] + (n > 1 ? ' · 지금까지 ' + n + '개' : '')));
      row(sheet).appendChild(btn('', '하나 더 만들기', () => { rs.step = 0; redrawRing(); }));
    }
    sheet.appendChild(el('p', 'small', '게임 속 공방 체험이에요. 서울공예박물관의 실제 교육 · 체험 프로그램과 다르니 실제 일정은 박물관 공식 안내를 확인하세요.'));
  };
  function finishRing() {
    if (!Array.isArray(S.rings)) S.rings = []; S.rings.push({ mat: rs.mat, pat: rs.pat, day: kday() }); if (S.rings.length > 30) S.rings.shift();
    G.tone(1760, .12, 'sine', .06); G.tone(2350, .2, 'sine', .05, .12); G.saveNow(); G.emit('ringMade', rs.mat);
  }
  hooks.on.push(n => { if (n === 'sheetClosed' && rs.step === 2) rs.step = 0; });
  G.addThing({ id: 'msn:ring', room: 'rs-craft', label: '반지 공방 탁자', aria: '반지 만들기 공방 탁자', x: ox + .2, z: oz - 2.6, ringY: .03, ringR: .5, hitY: .9, hit: [1.2, 1.8, .8], labelY: 1.9,
    ax: ox + .2, az: oz - 1.75, ah: PI, enabled: () => true, act: () => { if (rs.step === 2) rs.step = 0; G.openSheet('ring'); } });
}

/* ================= 2) 송현공원 낮잠 ================= */
const nap = { on: false, t: 0, dur: 12, last: 0 };   // t: 실제로 흐른 초(느린 기기에서 프레임이 적어도 12초)
let dim = null;
function dimEl() {
  if (dim) return dim; dim = document.createElement('div'); dim.setAttribute('aria-live', 'polite');
  dim.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:rgba(20,24,30,.0);transition:background 1.2s;display:grid;place-items:center;z-index:5;font:600 22px/1.4 var(--f-ui,sans-serif);color:#F8F2E7;text-shadow:0 1px 3px rgba(0,0,0,.6);opacity:0';
  document.body.appendChild(dim); return dim;
}
function napStart() {
  nap.on = true; nap.t = 0; nap.last = 0; const d = dimEl(); d.style.opacity = '1'; d.style.background = 'rgba(20,24,30,.45)'; d.textContent = 'Zzz…';
  G.hint('벤치에 기대 낮잠을 자요. 바람 소리 · 새소리 · 12초. 바닥을 누르면 깨어나요', 5200);
}
function napEnd(ok) {
  if (!nap.on) return; nap.on = false; const d = dimEl(); d.style.background = 'rgba(20,24,30,0)'; d.style.opacity = '0';
  if (G.avatar.eyes) G.avatar.eyes.forEach(e => { e.scale.y = e.userData.sy || e.scale.y; });
  if (ok) { G.tone(1320, .1, 'sine', .05); G.tone(1760, .14, 'sine', .05, .12); G.hint('개운하게 한숨 잤어요. 송현공원의 겨울 햇살이 따뜻해요', 5200); S.napDay = kday(); G.saveNow(); G.emit('napDone'); }
}
if (NAP) {
  hooks.sat.unshift(seat => { if (!seat || !seat.nap) return false; napStart(); return true; });
  hooks.stand.push(seat => { if (seat && seat.nap) napEnd(false); });
  const lean0 = hooks.lean; hooks.lean = () => (lean0 ? lean0() : 0) + (nap.on ? -.28 * Math.min(1, nap.t) : 0);
  hooks.update.push(() => {
    if (!nap.on) return;
    if (!(P.mode === 'sit' && P.seat && P.seat.nap)) { napEnd(false); return; }
    const now = performance.now(), dt = nap.last ? Math.min(.5, (now - nap.last) / 1000) : 0; nap.last = now; nap.t += dt; const left = Math.max(0, Math.ceil(nap.dur - nap.t));
    if (dim) dim.textContent = 'Zzz… ' + left;
    if (G.avatar.eyes) G.avatar.eyes.forEach(e => { if (!e.userData.sy) e.userData.sy = e.scale.y; e.scale.y = e.userData.sy * .08; });
    if (Math.floor(nap.t * 2) !== Math.floor((nap.t - dt) * 2) && Math.random() < .35) G.tone(2600 + Math.random() * 900, .05, 'sine', .015);   // 작은 새소리
    if (nap.t >= nap.dur) napEnd(true);
  });
  /* 벤치 옆 작은 안내판 */
  W.sign(OUT, '열린송현녹지광장 · 낮잠 벤치', NAP.x - .1, 1.25, NAP.z - 1.25, 'E', { w: 1.6, h: .26, bg: 0x526454, fg: 0xf8f2e7 });
}

/* ================= 3) 덕수궁 돌담길 즉석 사진관 ================= */
const DG = (D.walk || []).find(w => w.id === 'ddg');
const booth = { g: null, busy: false, frame: '#F8F2E7', last: null };
if (DG) {
  const bx = DG.x2 - 4.2, bz = DG.z2 + 1.05, g = booth.g = new THREE.Group(); OUT.add(g);
  part(g, 0x353a38, bx, 0, bz + .15, 1.7, 2.3, 1.4);   // 몸통(먹빛)
  part(g, 0xf8f2e7, bx, 2.3, bz + .15, 1.8, .12, 1.5);   // 지붕 테
  part(g, 0x9d5144, bx - .45, .1, bz - .56, .62, 1.95, .02);   // 커튼(단청빛)
  part(g, 0xf8f2e7, bx + .4, .9, bz - .56, .5, .7, .02);   // 견본 사진판
  [0, 1, 2, 3].forEach(i => part(g, [0xdba85f, 0x526454, 0xd8cbb7, 0x9d5144][i], bx + .4, 1.48 - i * .16, bz - .575, .36, .12, .01));
  W.sign(g, '즉석 사진관', bx, 1.95, bz - .58, 'N', { w: 1.5, h: .32, bg: 0xf8f2e7, fg: 0x353a38 });
  const solid = { id: 'msn-booth', x1: bx - .85, x2: bx + .85, z1: bz - .55, z2: bz + .85 };
  if (D.blocks && G.P) D.blocks.push(solid);
  G.addThing({ id: 'msn:photo', keep: true, label: '즉석 사진관 · 네 컷', aria: '즉석 사진관에서 네 컷 찍기', x: bx, z: bz, ringY: .03, ringR: .6, hitY: 1.1, hit: [1.8, 2.3, 1.4], labelY: 2.7, solid: true,
    ax: bx, az: DG.z2 - 1.1, ah: 0, enabled: () => !booth.busy, act: () => G.openSheet('photo') });
}
const FRAMES = [['#F8F2E7', '한지'], ['#353A38', '먹빛'], ['#526454', '소나무'], ['#9D5144', '단청']];
sheets.photo = sheet => {
  head(sheet, '즉석 사진관 · 네 컷');
  sheet.appendChild(el('p', '', '덕수궁 돌담길 앞에서 네 컷을 찍어요. 3초마다 한 장씩, 포즈는 자동이에요.'));
  sheet.appendChild(el('p', 'small', '테두리 색'));
  const r = row(sheet);
  FRAMES.forEach(f => { const b = btn(booth.frame === f[0] ? 'go' : '', f[1], () => { booth.frame = f[0]; sheet.textContent = ''; sheets.photo(sheet); }); b.setAttribute('aria-pressed', booth.frame === f[0] ? 'true' : 'false'); r.appendChild(b); });
  row(sheet).appendChild(btn('go', '찍기 · ' + PRICE.photo + '냥', () => { if (!pay('photo', '네 컷 사진')) return; G.closeSheet(); shoot(); }));
  if (booth.last) { const im = el('img'); im.src = booth.last; im.alt = '방금 찍은 네 컷 사진'; im.style.cssText = 'display:block;width:120px;margin:8px auto;border-radius:6px'; sheet.appendChild(im); }
  sheet.appendChild(el('p', 'small', '게임 속 사진관이에요(실제 사진관 상호 · 로고 · 기계 모습이 아니고, 제휴도 아니에요). 사진은 이 기기에만 저장돼요.'));
};
let cd = null;
function cdEl() {
  if (cd) return cd; cd = document.createElement('div');
  cd.style.cssText = 'position:fixed;inset:0;pointer-events:none;display:grid;place-items:center;z-index:6;font:800 96px/1 var(--f-ui,sans-serif);color:#F8F2E7;text-shadow:0 2px 8px rgba(0,0,0,.55);background:rgba(255,255,255,0);transition:background .25s';
  document.body.appendChild(cd); return cd;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
function snap(i) {
  const A = G.avatar.root, cam = new THREE.PerspectiveCamera(34, 5 / 4, .05, 120), h = P.h + [0, .3, -.3, 0][i], d = [3.6, 3.3, 3.3, 2.7][i];
  const fx = Math.sin(h), fz = Math.cos(h);
  cam.position.set(A.position.x + fx * d, A.position.y + [.8, .9, .75, .7][i], A.position.z + fz * d);
  cam.lookAt(A.position.x, A.position.y + .62, A.position.z); cam.updateMatrixWorld();
  const cv = G.renderer.domElement, w = cv.width, hh = cv.height; cam.aspect = w / hh;
  /* 잘라 낼 5:4 칸이 세로 26도를 담도록 화면 전체 화각을 정한다(세로로 긴 폰 화면에서도 머리부터 발까지) */
  const band = 26 * PI / 180, wide = Math.min(w, hh * 1.25) / w, hf = 2 * Math.atan(Math.tan(band / 2) * 1.25 / wide);
  cam.fov = Math.min(100, 2 * Math.atan(Math.tan(hf / 2) / cam.aspect) * 180 / PI); cam.updateProjectionMatrix();
  if (booth.g) booth.g.visible = false;
  G.renderer.render(G.scene, cam);
  const tw = 300, th = 240, c = document.createElement('canvas'); c.width = tw; c.height = th;
  const sw = Math.min(w, hh * 1.25), sh = sw / 1.25; c.getContext('2d').drawImage(cv, (w - sw) / 2, (hh - sh) / 2, sw, sh, 0, 0, tw, th);
  if (booth.g) booth.g.visible = true;
  G.renderer.render(G.scene, G.camera);
  return c;
}
async function shoot() {
  if (booth.busy) return; booth.busy = true;
  const h0 = P.h;   /* 아바타는 사진관(카메라) 쪽을 보고 서 있다. 사진은 사진관 안 자리에서 아바타 얼굴 쪽으로 찍는다 */
  const shots = [], c = cdEl();
  try {
    for (let i = 0; i < 4; i++) {
      for (let k = 3; k >= 1; k--) { c.textContent = k; G.tone(880, .06, 'sine', .04); await wait(700); }
      c.textContent = ''; if (i === 1 || i === 3) P.pick = 1;
      shots.push(snap(i)); c.style.background = 'rgba(255,255,255,.85)'; G.tone(2200, .05, 'square', .04); await wait(180); c.style.background = 'rgba(255,255,255,0)'; await wait(420);
    }
  } finally { P.h = h0; booth.busy = false; }
  const S4 = document.createElement('canvas'); S4.width = 340; S4.height = 1110; const x = S4.getContext('2d');
  x.fillStyle = booth.frame; x.fillRect(0, 0, 340, 1110);
  shots.forEach((s, i) => x.drawImage(s, 20, 20 + i * 255, 300, 240));
  const dark = booth.frame === '#F8F2E7'; x.fillStyle = dark ? '#353A38' : '#F8F2E7'; x.textAlign = 'center';
  x.font = '700 22px sans-serif'; x.fillText('덕수궁 돌담길', 170, 1056); x.font = '500 15px sans-serif'; x.fillText('서촌이랑 · ' + kday().replace(/-/g, '.'), 170, 1084);
  booth.last = S4.toDataURL('image/jpeg', .85);
  S.photoDay = kday(); G.saveNow(); G.emit('photoDone');
  G.openSheet('photoOut');
}
sheets.photoOut = sheet => {
  head(sheet, '네 컷이 나왔어요');
  const im = el('img'); im.src = booth.last; im.alt = '덕수궁 돌담길 앞에서 찍은 네 컷 사진'; im.style.cssText = 'display:block;max-height:44vh;margin:4px auto;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,.3)'; sheet.appendChild(im);
  const r = row(sheet), a = el('a', 'btn go', '사진 저장'); a.href = booth.last; a.download = 'seochon-4cut-' + kday() + '.jpg'; a.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:999px;background:#526454;color:#F8F2E7;text-decoration:none'; r.appendChild(a);
  r.appendChild(btn('', '닫기', G.closeSheet));
};

/* ================= 4) 덕수궁 석조전 전시 ================= */
const SJ = G.things.find(t => t.id === 'ds:seokjojeon');
const EX = [
  ['1897 · 대한제국', '고종은 1897년 나라 이름을 대한제국으로 바꾸고 황제 자리에 올랐어요. 스스로 선 나라임을 세계에 알리려는 뜻이었어요.'],
  ['경운궁에서 덕수궁으로', '지금의 덕수궁은 그때 경운궁이라 불렸고, 대한제국의 중심 궁궐이었어요. 1907년 고종이 자리에서 물러난 뒤 덕수궁이라는 이름이 붙었어요.'],
  ['돌로 지은 궁전, 석조전', '석조전은 1900년에 짓기 시작해 1910년에 마친 서양식 돌 건물이에요. 황제가 손님을 맞고 머무르던 곳이에요.'],
  ['지금의 석조전', '오늘날 석조전은 대한제국역사관으로 쓰여, 옛 방들을 되살려 보여 줘요. 실제 관람 방법 · 시간은 덕수궁 공식 안내를 확인하세요.']
];
const ex = { i: 0 };
if (SJ) {
  const ex0 = SJ.x + 7.5, ez = SJ.az - 1.6, g = new THREE.Group(); OUT.add(g);
  [-.75, .75].forEach(d => part(g, 0x353a38, ex0 + d, 0, ez, .06, 1.9, .06));
  part(g, 0xf8f2e7, ex0, .7, ez, 1.6, 1.1, .04); part(g, 0x9d5144, ex0, 1.65, ez, 1.6, .22, .05);
  W.sign(g, '석조전 전시 · 대한제국 이야기', ex0, 1.66, ez + .04, 'S', { w: 1.56, h: .2, bg: 0x9d5144, fg: 0xf8f2e7 });
  [['1897 · 대한제국 선포', 1.42], ['1907 · 덕수궁으로', 1.14], ['1910 · 석조전 완공', .86]].forEach(a => W.sign(g, a[0], ex0, a[1], ez + .035, 'S', { w: 1.3, h: .2, bg: 0xf8f2e7, fg: 0x353a38 }));
  G.addThing({ id: 'msn:exhibit', label: '석조전 전시 · 대한제국 이야기', aria: '석조전 전시 보기', x: ex0, z: ez, ringY: .03, ringR: .5, hitY: 1.0, hit: [1.8, 2.0, .6], labelY: 2.3, reach: 10, solid: true,
    ax: ex0, az: ez + 1.3, ah: PI, enabled: () => true, act: () => { ex.i = 0; G.openSheet('exhibit'); } });
}
sheets.exhibit = sheet => {
  head(sheet, '석조전 전시 · ' + (ex.i + 1) + '/' + EX.length);
  const p = EX[ex.i]; sheet.appendChild(el('h3', '', p[0])); sheet.appendChild(el('p', '', p[1]));
  const r = row(sheet), go = i => { ex.i = i; sheet.textContent = ''; sheets.exhibit(sheet); };
  if (ex.i > 0) r.appendChild(btn('', '앞 쪽', () => go(ex.i - 1)));
  if (ex.i < EX.length - 1) r.appendChild(btn('go', '다음 쪽', () => go(ex.i + 1)));
  else r.appendChild(btn('go', '다 봤어요', () => { G.closeSheet(); S.exhibitDay = kday(); G.saveNow(); G.hint('석조전 전시를 다 봤어요. 대한제국의 13년을 지나왔어요', 4800); G.emit('exhibitDone'); }));
  sheet.appendChild(el('p', 'small', '한국이랑이 쓴 게임 속 안내판이에요. 실제 전시 내용 · 사진과 달라요.'));
};

/* ================= 5) 교보문고 핫트랙스 문구 매대 ================= */
const KB = R.links && R.links.kyobo;
const NOTES = [['line', '줄 노트', 0x526454], ['grid', '모눈 노트', 0xdba85f], ['blank', '무지 노트', 0x9d5144]];
if (KB && KB.in && G.things.some(t => t.id === 'kb:in')) {
  const O = KB.in, kx = O.x + 26.2, kz = O.z + 9.5, g = new THREE.Group(); OUT.add(g);
  part(g, 0xd8cbb7, kx, 0, kz, .9, .95, 3.0);   // 매대
  part(g, 0x353a38, kx + .3, .95, kz, .3, 1.2, 3.0);   // 뒷판
  NOTES.forEach((n, i) => [0, 1, 2].forEach(k => part(g, n[2], kx - .15, .95 + k * .025, kz - .9 + i * .9, .5, .022, .36)));
  [0x353a38, 0xf8f2e7, 0x526454, 0x9d5144, 0xdba85f].forEach((c, i) => W.part(g, W.uCyl, c, kx + .1, 1.45, kz - 1.2 + i * .6, .03, .5, .03));   // 펜 꽂이
  W.sign(g, '핫트랙스 · 문구', kx + .14, 2.35, kz, 'W', { w: 2.4, h: .42, bg: 0x353a38, fg: 0xf8f2e7 });
  if (D.blocks) D.blocks.push({ id: 'msn-hottracks', x1: kx - .5, x2: kx + .5, z1: kz - 1.55, z2: kz + 1.55 });
  G.addThing({ id: 'msn:note', label: '핫트랙스 문구 매대', aria: '핫트랙스 문구 매대에서 노트 고르기', x: kx, z: kz, ringY: .03, ringR: .7, hitY: 1.0, hit: [1.0, 2.0, 3.0], labelY: 2.7, reach: 12, solid: true,
    ax: kx - 1.4, az: kz, ah: PI / 2, enabled: () => true, act: () => G.openSheet('note') });
}
sheets.note = sheet => {
  head(sheet, '핫트랙스 · 문구 매대');
  sheet.appendChild(el('p', '', '서촌 산책 기록을 적을 노트를 골라요 · 한 권 ' + PRICE.note + '냥'));
  NOTES.forEach(n => { const r = row(sheet); r.appendChild(btn('go', n[1] + ' 사기', () => {
    if (!pay('note', n[1])) return; if (!Array.isArray(S.notebooks)) S.notebooks = []; S.notebooks.push({ k: n[0], day: kday() }); if (S.notebooks.length > 30) S.notebooks.shift();
    G.saveNow(); G.closeSheet(); P.pick = 1; G.hint(n[1] + '를 샀어요. 종이봉투에 담아 줬어요', 4200); G.emit('notebook', n[0]); })); });
  sheet.appendChild(el('p', 'small', '교보문고 광화문점 안 핫트랙스(문구 · 음반 매장)를 게임 속 매대로 옮겨 놓았어요. 실제 매장 모습 · 상품 · 값과 다르고, 제휴가 아니에요. 결제는 게임 엽전(냥)만.'));
};

api.missionPlay = { nap, booth, ex, price: PRICE, napSeat: NAP };
});
})();
