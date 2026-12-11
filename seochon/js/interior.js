/* 한국이랑 · 가게 실내 만들기
   shell(): 어느 가게나 쓰는 기본 틀(바닥, 세 면의 벽, 남쪽 문틀). 남쪽 벽은 그리지 않아 안이 들여다보인다.
   furnish[이름](): 가게마다 다른 가구와 장식. 다음 가게(카라멜커피, 효녀빵집)는 여기에 함수 하나를 더한다.
   dish[이름](): 식탁에 놓이는 음식 모양과, 비빈 정도·남은 양에 따라 바뀌는 모습.
   모두 코드로 만든 프로토타입 자산이다. */
(function () {
'use strict';
if (!window.THREE || !HG.world) return;
const D = HG.data, W = HG.world, C = W.C;
const box = W.box, cyl = W.cyl, ball = W.ball, put = W.put, part = W.part;
const lerp = (a, b, t) => a + (b - a) * t;

const taper = new THREE.CylinderGeometry(1, .62, 1, 20), ringG = new THREE.TorusGeometry(1, .14, 5, 14);
const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false });

/* ---------- 기본 틀 ---------- */
function shell(zn, I, o) {
  const ox = I.origin.x, oz = I.origin.z, w = I.size.w, d = I.size.d, hw = w / 2, dx = ox + I.doorX;
  box(zn, ox, -.2, oz - d / 2, w, .2, d, o.floor);
  for (let i = 1; i < w; i++) box(zn, ox - hw + i, 0, oz - d / 2, .03, .008, d, o.floorLine);
  for (let i = 1; i < d; i++) box(zn, ox, 0, oz - i, w, .008, .03, o.floorLine);
  box(zn, ox, 0, oz - d - .1, w + .4, 3.2, .2, o.wall); box(zn, ox - hw - .1, 0, oz - d / 2, .2, 3.2, d + .2, o.wallSide); box(zn, ox + hw + .1, 0, oz - d / 2, .2, 3.2, d + .2, o.wallSide);
  box(zn, ox, 0, oz - d + .03, w, 1.0, .06, o.wainscot); box(zn, ox - hw + .03, 0, oz - d / 2, .06, 1.0, d, o.wainscot); box(zn, ox + hw - .03, 0, oz - d / 2, .06, 1.0, d, o.wainscot);
  /* 남쪽: 낮은 턱과 문틀만 */
  const l = (dx - .55) - (ox - hw), r = (ox + hw) - (dx + .55);
  if (l > .05) box(zn, ox - hw + l / 2, 0, oz + .04, l, .32, .1, o.wainscot);
  if (r > .05) box(zn, dx + .55 + r / 2, 0, oz + .04, r, .32, .1, o.wainscot);
  [-.55, .55].forEach(k => box(zn, dx + k, 0, oz + .04, .09, 2.1, .09, o.frame)); box(zn, dx, 2.05, oz + .04, 1.19, .1, .09, o.frame);
  box(zn, dx, 0, oz - .55, .9, .014, .5, o.mat);
}

/* ---------- 서촌 중국집(간판 이름은 설정에서) ---------- */
const furnish = {};
furnish.chinese = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, red = 0x9c2b22, wood = 0x7b3b2a;
  /* 식탁과 의자 */
  I.seats.forEach(s => {
    const f = s.table.x > s.x ? 1 : -1, tx = ox + s.table.x, tz = oz + s.table.z, sx = ox + s.x, sz = oz + s.z;
    box(zn, tx, .57, tz, .95, .05, .8, 0x8a3b2a); box(zn, tx, .555, tz, .99, .02, .84, C.steel);
    cyl(zn, tx, 0, tz, .06, .56, 0x3a3230, 8); cyl(zn, tx, 0, tz, .26, .03, 0x3a3230, 12);
    box(zn, sx, .32, sz, .36, .05, .36, 0xb5382c); box(zn, sx - f * .17, .37, sz, .04, .4, .36, 0xb5382c);
    [[-.15, -.15], [.15, -.15], [-.15, .15], [.15, .15]].forEach(p => cyl(zn, sx + p[0], 0, sz + p[1], .016, .32, C.steel, 6));
    /* 벽 쪽 붙박이 의자 */
    box(zn, ox + f * 2.72, 0, tz, .46, .36, 1.3, wood); box(zn, ox + f * 2.9, .36, tz, .1, .5, 1.3, 0xb5382c);
    /* 벽 쪽 자리의 물컵 */
    cyl(zn, tx + f * .3, .62, tz + .25, .034, .085, C.steel, 10, .85);
  });
  /* 계산대와 물컵 선반, 주전자 */
  box(zn, ox + 2.5, 0, oz - 4.6, .8, .82, 1.7, wood); box(zn, ox + 2.5, .82, oz - 4.6, .86, .05, 1.76, 0xd9b98a);
  ball(zn, ox + 2.62, 1.02, oz - 5.25, .13, .14, .13, 0xd9a441); cyl(zn, ox + 2.62, .87, oz - 5.25, .1, .05, 0xd9a441, 10); put(zn, W.gCyl(8, .6), 0xd9a441, ox + 2.46, 1.05, oz - 5.25, .025, .16, .025, 0, 0, 1.0);
  box(zn, ox + 2.62, .87, oz - 3.95, .3, .2, .3, 0x4a4f57); box(zn, ox + 2.62, 1.07, oz - 3.99, .3, .12, .1, 0x2a2d31);
  box(zn, ox + 2.42, .87, oz - 4.27, .36, .012, .34, 0xb9bcc0); box(zn, ox + 2.42, .87, oz - 4.92, .36, .012, .34, 0xb9bcc0);
  /* 주방 문과 발 */
  box(zn, ox + 1.75, 0, oz - 5.99, 1.1, 2.0, .08, 0x2a1d17);
  for (let i = 0; i < 5; i++) box(zn, ox + 1.31 + i * .22, 1.5, oz - 5.93, .2, .5, .02, i % 2 ? 0xc8322a : red);
  W.sign(g, '주방', ox + 1.75, 2.22, oz - 5.94, 'S', { w: .6, h: .26, bg: 0xefe3c8, fg: 0x3b2a20, border: true });
  /* 손글씨 차림표(이름만. 가격은 눌렀을 때 화면 아래에) */
  const P = D.partners[I.partner];
  box(zn, ox + I.board.x, 1.42, oz - 5.97, 2.12, 1.2, .05, 0x5f3f2b);
  const board = W.sign(g, '차림표', ox + I.board.x, 2.02, oz - 5.93, 'S', { w: 2.0, h: 1.08, bg: 0xf6efdc, fg: 0x2a2018, titleFg: 0xa3261d, lines: ['차림표'].concat(P.menu.map(m => m.name)), font: 'Gaegu,"Nanum Pen Script"' });
  W.sign(g, name, ox + I.board.x, 2.88, oz - 5.94, 'S', { w: 2.0, h: .4, bg: 0xa3261d, fg: 0xf6d98a, border: true });
  /* 벽 장식: 복(福), 달력, 시계 */
  W.sign(g, '福', ox - 2.96, 2.2, oz - 1.5, 'E', { w: .52, h: .52, bg: 0xc8322a, fg: 0xf6d98a, border: true });
  box(zn, ox + .95, 1.5, oz - 5.96, .42, .58, .03, 0xf4f1ea); box(zn, ox + .95, 1.96, oz - 5.95, .42, .12, .03, 0xc8322a);
  put(zn, W.gCyl(20, 1), 0xf4f1ea, ox - 2.2, 2.55, oz - 5.96, .22, .04, .22, 0, Math.PI / 2); put(zn, W.gCyl(20, 1), 0x3a2a22, ox - 2.2, 2.55, oz - 5.97, .245, .03, .245, 0, Math.PI / 2);
  box(zn, ox - 2.2, 2.55, oz - 5.93, .02, .15, .01, 0x2a2018); box(zn, ox - 2.15, 2.55, oz - 5.93, .1, .02, .01, 0x2a2018);
  /* 식탁 위 등 */
  I.seats.forEach(s => { const tx = ox + s.table.x, tz = oz + s.table.z; box(zn, tx, 2.75, tz, .012, .45, .012, 0x3a3230); cyl(zn, tx, 2.52, tz, .2, .2, 0xc8322a, 12, .55); ball(gz, tx, 2.5, tz, .1, .1, .1, 0xffe7a8); });
  return { board };
};

/* ---------- 음식 ---------- */
function bowl(g) {
  part(g, taper, 0xf4f1ea, 0, .045, 0, .17, .09, .17);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, .05, 6, 24), W.lam(0xf4f1ea)); rim.rotation.x = Math.PI / 2; rim.scale.setScalar(.168); rim.position.y = .09; g.add(rim);
  return part(g, W.uCyl, 0xe6dfcf, 0, .08, 0, .15, .012, .15);
}
function steamPuffs(g) {
  const a = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(W.uSphLo, steamMat); m.scale.setScalar(.03); m.position.set((i - 1) * .05, .2, 0); m.renderOrder = 4; g.add(m); a.push(m); } return a;
}
function sticks(g) {
  const s = new THREE.Group(); g.add(s);
  [-1, 1].forEach(k => { const m = part(s, W.uCyl, 0x7a5236, .11, .14, k * .012, .0045, .3, .0045); m.rotation.z = -1.0; });
  return s;
}
const dish = {};
dish.jjajang = function () {
  const g = new THREE.Group(), inner = bowl(g), c0 = new THREE.Color(0xf3e6c4), c1 = new THREE.Color(0x6b3f22);
  const nm = new THREE.MeshLambertMaterial({ color: 0xf3e6c4 }), noodles = new THREE.Group(); noodles.position.y = .085; g.add(noodles);
  const mound = new THREE.Mesh(W.uSph, nm); mound.scale.set(.135, .045, .135); mound.position.y = .012; noodles.add(mound);
  [[0, .04, 0, .07, .2], [.045, .035, .03, .05, -.5], [-.05, .035, -.02, .055, .7], [.01, .045, -.05, .045, 1.3], [-.02, .05, .045, .04, -1.1], [.05, .04, -.04, .035, .4], [-.06, .03, .04, .04, 2.0]].forEach(a => {
    const m = new THREE.Mesh(ringG, nm); m.position.set(a[0], a[1], a[2]); m.scale.setScalar(a[3]); m.rotation.set(Math.PI / 2 + Math.sin(a[4]) * .35, 0, a[4]); noodles.add(m);
  });
  /* 따로 얹혀 나오는 짜장 소스 */
  const sauce = new THREE.Group(); sauce.position.y = .135; g.add(sauce);
  part(sauce, W.uSph, 0x2b1810, 0, 0, 0, .088, .03, .088);
  const bitsAt = [[.03, .02, .02, 0x4a2a18], [-.035, .018, .01, 0xcfa56a], [.0, .024, -.04, 0x4a2a18], [-.01, .02, .045, 0xcfa56a], [.045, .016, -.03, 0x3a2012]];
  const bits = bitsAt.map(a => part(g, W.uBox, a[3], a[0], .155 + a[1], a[2], .02, .016, .02));
  const cuke = [-.5, -.2, .1, .4, .8].map((r, i) => { const m = part(g, W.uBox, 0x7fb35a, (i - 2) * .012, .178, -.01 + i * .004, .075, .005, .008); m.rotation.y = r; return m; });
  const st = sticks(g), steam = steamPuffs(g);
  return {
    g, steam, sticks: st, noodles,
    set(mix, left, max) {
      nm.color.copy(c0).lerp(c1, mix);
      sauce.scale.set(Math.max(.001, 1 - mix), Math.max(.001, 1 - mix * .8), Math.max(.001, 1 - mix)); sauce.position.y = .135 - .03 * mix; sauce.visible = mix < .98 && left > 0;
      const f = left / max;
      bits.forEach((b, i) => { const a = i * 1.26 + 1; b.position.set(lerp(bitsAt[i][0], Math.cos(a) * .085, mix), lerp(.155 + bitsAt[i][1], .13, mix), lerp(bitsAt[i][2], Math.sin(a) * .085, mix)); b.visible = left > 0 && i < Math.ceil(5 * f); });
      cuke.forEach((c, i) => { c.rotation.y = [-.5, -.2, .1, .4, .8][i] + mix * (i - 2) * 1.4; c.position.y = lerp(.178, .14, mix); c.visible = left > 0 && i < Math.ceil(5 * f); });
      noodles.visible = left > 0; noodles.scale.set(.4 + .6 * f, .35 + .65 * f, .4 + .6 * f);
      inner.material = W.lam(left > 0 ? 0xe6dfcf : (mix >= 1 ? 0x8a5a3a : 0xe6dfcf));
    }
  };
};
dish.jjamppong = function () {
  const g = new THREE.Group(); bowl(g);
  const soup = part(g, W.uCyl, 0xc9412b, 0, .086, 0, .15, .012, .15), top = new THREE.Group(); g.add(top);
  [[0, .05], [.05, .04], [-.04, .045]].forEach((a, i) => { const m = new THREE.Mesh(ringG, W.lam(0xf0dca8)); m.position.set(a[0], .094, (i - 1) * .04); m.scale.setScalar(a[1]); m.rotation.set(Math.PI / 2, 0, i); top.add(m); });
  const tp = [part(top, W.uSphLo, 0x2a2a30, .07, .1, .03, .03, .014, .02), part(top, W.uSphLo, 0x2a2a30, -.06, .1, -.05, .03, .014, .02), part(top, W.uBox, 0x5c9a47, .0, .1, .07, .04, .006, .012), part(top, W.uBox, 0x5c9a47, -.07, .1, .04, .04, .006, .012), part(top, W.uSphLo, 0xf4ecd8, .03, .1, -.07, .025, .01, .025), part(top, W.uBox, 0xe07b39, .06, .1, -.03, .03, .006, .012)];
  const st = sticks(g), steam = steamPuffs(g);
  return { g, steam, sticks: st, set(mix, left, max) { const f = left / max; soup.position.y = .06 + .026 * f; soup.scale.set(.11 + .04 * f, .012, .11 + .04 * f); top.visible = left > 0; top.position.y = -.026 * (1 - f); tp.forEach((m, i) => { m.visible = i < Math.ceil(6 * f); }); } };
};
dish.tangsuyuk = function () {
  const g = new THREE.Group(); part(g, W.uCyl, 0xf4f1ea, 0, .008, 0, .18, .016, .18); part(g, W.uCyl, 0xe6dfcf, 0, .017, 0, .15, .004, .15);
  const nug = [[0, 0], [.06, .03], [-.06, .02], [.02, -.06], [-.03, .065], [.075, -.04], [-.075, -.045], [0, .02]].map((a, i) => { const m = part(g, W.uSphLo, i % 2 ? 0xdba04c : 0xcf9440, a[0], i === 7 ? .062 : .036, a[1], .036, .024, .046); m.rotation.y = i * .9; return m; });
  const sc = [part(g, W.uSphLo, 0xd9742f, .02, .05, .0, .07, .012, .06), part(g, W.uBox, 0xe58a2a, -.04, .058, .04, .03, .008, .014), part(g, W.uBox, 0x7fb35a, .05, .058, -.02, .03, .008, .014)];
  const st = sticks(g), steam = steamPuffs(g);
  return { g, steam, sticks: st, set(mix, left, max) { const n = Math.ceil(8 * left / max); nug.forEach((m, i) => { m.visible = i < n; }); sc.forEach(m => { m.visible = left > 0; }); } };
};
/* 단무지 접시(노란 반달 세 쪽)와 스테인리스 물컵 */
function sideSet(g, x, z, f) {
  const a = { slices: [] };
  /* 단무지는 그릇 앞쪽(화면에서 아래), 물컵은 뒤쪽: 서로 가리지 않아 따로 누르기 쉽다 */
  part(g, W.uCyl, 0xf4f1ea, x + f * .07, .626, z + .3, .075, .012, .075);
  for (let i = 0; i < 3; i++) { const m = part(g, W.uCyl, 0xf2d24b, x + f * .07 + (i - 1) * .034, .64 + i * .004, z + .3 + (i - 1) * .012, .036, .012, .02); m.rotation.y = .5 + i * .35; a.slices.push(m); }
  const cup = new THREE.Mesh(taperCup, W.lam(C.steel)); cup.position.set(x - f * .02, .662, z - .3); cup.scale.set(.036, .085, .036); g.add(cup);
  a.side = { x: x + f * .07, z: z + .3 }; return a;
}
const taperCup = new THREE.CylinderGeometry(1, .82, 1, 12);

/* ---------- 통의동 전시관: 직접 그린 전시 '서촌의 네 가지 빛' ---------- */
const paint = {
  a1(x, w, h) {   // 광화문 아침빛
    let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fc3dc'); g.addColorStop(.45, '#f6d9b8'); g.addColorStop(.62, '#f7c28e'); g.addColorStop(1, '#e9d9bd'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    g = x.createRadialGradient(w * .7, h * .5, 4, w * .7, h * .5, w * .5); g.addColorStop(0, 'rgba(255,244,214,.95)'); g.addColorStop(1, 'rgba(255,244,214,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#6f7f95'; x.beginPath(); x.moveTo(0, h * .6); x.lineTo(w * .2, h * .44); x.lineTo(w * .42, h * .56); x.lineTo(w * .6, h * .4); x.lineTo(w, h * .58); x.lineTo(w, h * .66); x.lineTo(0, h * .66); x.fill();
    x.fillStyle = '#cbbfa8'; x.fillRect(w * .1, h * .6, w * .8, h * .16);
    x.fillStyle = '#4b3a34'; [[.14, .5, .72, .05], [.2, .44, .6, .05]].forEach(r => { x.beginPath(); x.moveTo(w * r[0] - 10, h * (r[1] + r[3])); x.quadraticCurveTo(w * .5, h * (r[1] - .03), w * (r[0] + r[2]) + 10, h * (r[1] + r[3])); x.lineTo(w * (r[0] + r[2]) - 6, h * (r[1] + r[3] + .02)); x.lineTo(w * r[0] + 6, h * (r[1] + r[3] + .02)); x.fill(); });
    x.fillStyle = '#a5432f'; x.fillRect(w * .22, h * .51, w * .56, h * .035);
    x.fillStyle = '#3b2f2a'; [.36, .5, .64].forEach(c => { x.beginPath(); x.arc(w * c, h * .76, w * .05, Math.PI, 0); x.lineTo(w * c + w * .05, h * .76); x.fill(); });
    g = x.createLinearGradient(0, h * .76, 0, h); g.addColorStop(0, '#f3dfbf'); g.addColorStop(1, '#d9c7a8'); x.fillStyle = g; x.fillRect(0, h * .76, w, h * .24);
    x.fillStyle = 'rgba(255,236,190,.55)'; x.beginPath(); x.moveTo(w * .44, h * .76); x.lineTo(w * .56, h * .76); x.lineTo(w * .78, h); x.lineTo(w * .22, h); x.fill();
  },
  a2(x, w, h) {   // 시장 천막의 붉은빛
    x.fillStyle = '#3a211c'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? '#d9482f' : '#f2a03d'; x.beginPath(); x.moveTo(w * (i / 7), 0); x.lineTo(w * ((i + 1) / 7), 0); x.lineTo(w * (.5 + (i + 1 - 3.5) / 5.2), h * .42); x.lineTo(w * (.5 + (i - 3.5) / 5.2), h * .42); x.fill(); }
    let g = x.createLinearGradient(0, h * .3, 0, h); g.addColorStop(0, 'rgba(255,120,70,.55)'); g.addColorStop(1, 'rgba(120,40,30,.2)'); x.fillStyle = g; x.fillRect(0, h * .3, w, h * .7);
    x.fillStyle = '#6b3a2a'; x.fillRect(0, h * .62, w * .36, h * .2); x.fillRect(w * .64, h * .62, w * .36, h * .2);
    ['#c8452b', '#f2c94c', '#5c9a47', '#a9744a', '#e8862e', '#f4ecd8'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.ellipse(w * (i < 3 ? .07 + i * .11 : .71 + (i - 3) * .11), h * .62, w * .045, h * .02, 0, 0, 7); x.fill(); });
    x.fillStyle = '#8a5a44'; x.beginPath(); x.moveTo(w * .36, h); x.lineTo(w * .46, h * .5); x.lineTo(w * .54, h * .5); x.lineTo(w * .64, h); x.fill();
    for (let i = 0; i < 5; i++) { const bx = w * (.18 + i * .16), by = h * (.36 + Math.abs(i - 2) * .02); g = x.createRadialGradient(bx, by, 1, bx, by, w * .09); g.addColorStop(0, 'rgba(255,240,190,1)'); g.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = g; x.fillRect(bx - w * .1, by - w * .1, w * .2, w * .2); }
  },
  a3(x, w, h) {   // 비 온 골목
    let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7f93a3'); g.addColorStop(1, '#4c5a68'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#39434e'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w * .36, h * .2); x.lineTo(w * .36, h * .68); x.lineTo(0, h); x.fill();
    x.fillStyle = '#2f3842'; x.beginPath(); x.moveTo(w, 0); x.lineTo(w * .64, h * .2); x.lineTo(w * .64, h * .68); x.lineTo(w, h); x.fill();
    x.fillStyle = '#56636f'; x.beginPath(); x.moveTo(0, h); x.lineTo(w * .36, h * .68); x.lineTo(w * .64, h * .68); x.lineTo(w, h); x.fill();
    x.fillStyle = '#f2c56a'; x.fillRect(w * .12, h * .38, w * .12, h * .1); x.fillStyle = 'rgba(242,197,106,.5)'; x.beginPath(); x.ellipse(w * .26, h * .82, w * .1, h * .04, .2, 0, 7); x.fill();
    x.fillStyle = 'rgba(190,210,225,.35)'; x.beginPath(); x.ellipse(w * .55, h * .86, w * .16, h * .03, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(w * .44, h * .74, w * .07, h * .012, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(225,235,245,.4)'; x.lineWidth = 1.5; for (let i = 0; i < 46; i++) { const rx = (i * 53) % w, ry = (i * 97) % h; x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - 5, ry + 18); x.stroke(); }
    x.fillStyle = '#c8553d'; x.beginPath(); x.arc(w * .5, h * .58, w * .06, Math.PI, 0); x.fill(); x.fillStyle = '#2b2320'; x.fillRect(w * .495, h * .58, w * .012, h * .09);
  },
  a4(x, w, h) {   // 온탕 창의 저녁빛
    x.fillStyle = '#2c3350'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 1; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8, h); x.stroke(); } for (let i = 0; i <= 10; i++) { x.beginPath(); x.moveTo(0, i * h / 10); x.lineTo(w, i * h / 10); x.stroke(); }
    let g = x.createLinearGradient(0, h * .14, 0, h * .56); g.addColorStop(0, '#f6a560'); g.addColorStop(.6, '#f7cf8c'); g.addColorStop(1, '#fbe9c2'); x.fillStyle = g; x.fillRect(w * .2, h * .14, w * .6, h * .42);
    x.strokeStyle = '#3a2a22'; x.lineWidth = 6; x.strokeRect(w * .2, h * .14, w * .6, h * .42); x.beginPath(); x.moveTo(w * .5, h * .14); x.lineTo(w * .5, h * .56); x.moveTo(w * .2, h * .35); x.lineTo(w * .8, h * .35); x.stroke();
    g = x.createLinearGradient(0, h * .7, 0, h); g.addColorStop(0, '#5f8fa0'); g.addColorStop(1, '#3d6474'); x.fillStyle = g; x.fillRect(0, h * .72, w, h * .28);
    x.fillStyle = 'rgba(250,215,150,.45)'; x.beginPath(); x.ellipse(w * .5, h * .84, w * .26, h * .035, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 5; x.lineCap = 'round'; [.3, .5, .7].forEach((c, i) => { x.beginPath(); x.moveTo(w * c, h * .7); x.bezierCurveTo(w * (c - .06), h * .62, w * (c + .06), h * .6, w * c, h * (.52 - i * .02)); x.stroke(); });
  }
};
function artTexture(id) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d'); paint[id](x, 256, 320);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
furnish.gallery = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, d = I.size.d;
  D.artworks.forEach(a => {
    const x = ox + a.x, z = oz - d + .04;
    box(zn, x, 1.06, z, 1.12, 1.38, .05, 0x3a2f28);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), new THREE.MeshBasicMaterial({ map: artTexture(a.id) })); m.position.set(x, 1.75, z + .03); g.add(m);
    box(zn, x, .84, z, .3, .1, .02, 0xf7f3ea); cyl(zn, x, 3.0, z + .5, .05, .16, 0x3a3f47, 8); ball(gz, x, 2.98, z + .5, .06, .04, .06, 0xfff0c4);
  });
  /* 가운데 관람 벤치 */
  box(zn, ox, .34, oz - 2.25, 1.9, .09, .52, 0x8a6a45); [-.8, .8].forEach(k => box(zn, ox + k, 0, oz - 2.25, .08, .34, .44, 0x3a3f47));
  cyl(zn, ox + 3.05, 0, oz - .9, .2, .36, 0x9c6b4a, 10, 1.15); ball(zn, ox + 3.05, .7, oz - .9, .3, .42, .3, C.leafD);
  box(zn, ox + 1.9, 0, oz - .5, .7, .9, .4, 0xf7f3ea); box(zn, ox + 1.9, .9, oz - .5, .5, .02, .3, 0xe9e2cf);
  W.sign(g, D.partners.gallery.show + ' · 게임 속 가상 전시', ox, 2.82, oz - d + .03, 'S', { w: 3.0, h: .34, bg: 0xf4f1ea, fg: 0x2a2018 });
  W.sign(g, name, ox - I.size.w / 2 + .02, 2.2, oz - 2.4, 'E', { w: 2.2, h: .36, bg: 0xebe7de, fg: 0x6b5a4a });
  return { board: null };
};
/* ---------- 카라멜커피: 영화루와 같은 자리 배치, 가구만 카페로 ---------- */
furnish.caramel = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, wood = 0x8a6a45, green = 0x3f5a4a;
  I.seats.forEach(s => {
    const f = s.table.x > s.x ? 1 : -1, tx = ox + s.table.x, tz = oz + s.table.z, sx = ox + s.x, sz = oz + s.z;
    cyl(zn, tx, .57, tz, .44, .04, 0xd9b98a, 16); cyl(zn, tx, 0, tz, .05, .57, 0x3a3230, 8); cyl(zn, tx, 0, tz, .24, .03, 0x3a3230, 12);
    cyl(zn, sx, .3, sz, .19, .05, 0xc98a3a, 12); box(zn, sx - f * .17, .35, sz, .04, .38, .34, wood);
    [[-.13, -.13], [.13, -.13], [-.13, .13], [.13, .13]].forEach(p => cyl(zn, sx + p[0], 0, sz + p[1], .018, .3, wood, 6));
    box(zn, ox + f * 2.72, 0, tz, .46, .36, 1.3, green); box(zn, ox + f * 2.9, .36, tz, .1, .5, 1.3, 0xc98a3a);
    box(zn, tx, 2.75, tz, .012, .5, .012, 0x3a3230); ball(gz, tx, 2.42, tz, .13, .13, .13, 0xffe7a8);
  });
  /* 카운터: 커피 기계와 컵 선반 */
  box(zn, ox + 2.5, 0, oz - 4.6, .8, .82, 1.7, green); box(zn, ox + 2.5, .82, oz - 4.6, .86, .05, 1.76, 0xd9b98a);
  box(zn, ox + 2.62, .87, oz - 5.25, .34, .34, .36, 0xb9bcc0); box(zn, ox + 2.46, .93, oz - 5.25, .06, .1, .2, 0x3a3230);
  box(zn, ox + 2.62, .87, oz - 3.95, .3, .2, .3, 0x4a4f57);
  box(zn, ox + 2.42, .87, oz - 4.27, .36, .012, .34, 0xb9bcc0); box(zn, ox + 2.42, .87, oz - 4.92, .36, .012, .34, 0xb9bcc0);
  box(zn, ox + 1.75, 0, oz - 5.99, 1.1, 2.0, .08, 0x2a3b31);
  const P = D.partners[I.partner];
  box(zn, ox + I.board.x, 1.42, oz - 5.97, 2.12, 1.2, .05, 0x2a3b31);
  const board = W.sign(g, '차림표', ox + I.board.x, 2.02, oz - 5.93, 'S', { w: 2.0, h: 1.08, bg: 0x2f3f36, fg: 0xf6efdc, titleFg: 0xe9b45a, lines: ['오늘의 한 잔'].concat(P.menu.map(m => m.name)).concat(['크림 듬뿍']), font: 'Gaegu,"Nanum Pen Script"' });
  W.sign(g, name, ox + I.board.x, 2.88, oz - 5.94, 'S', { w: 2.0, h: .4, bg: 0xc98a3a, fg: 0x2a2018, border: true });
  /* 이달의 사은품: 에코백이 걸려 있다 */
  box(zn, ox - 2.93, 1.5, oz - 1.6, .04, .5, .44, 0xf1ead8); box(zn, ox - 2.93, 2.0, oz - 1.6, .03, .3, .03, 0xf1ead8); box(zn, ox - 2.9, 1.62, oz - 1.6, .03, .16, .2, 0xc98a3a);
  cyl(zn, ox - 2.6, 0, oz - 5.5, .2, .36, 0x9c6b4a, 10, 1.15); ball(zn, ox - 2.6, .75, oz - 5.5, .32, .46, .32, C.leafD);
  return { board };
};
dish.latte = function () {
  const g = new THREE.Group(); part(g, W.uCyl, 0xf4f1ea, 0, .006, 0, .11, .012, .11);
  const cup = new THREE.Mesh(taper, W.lam(0xf4f1ea)); cup.scale.set(.07, .1, .07); cup.position.y = .062; g.add(cup);
  const coffee = part(g, W.uCyl, 0xb98250, 0, .1, 0, .062, .01, .062);
  const cream = [part(g, W.uSphLo, 0xfff6e6, 0, .125, 0, .06, .04, .06), part(g, W.uSphLo, 0xfff6e6, 0, .155, 0, .042, .034, .042), part(g, W.uSphLo, 0xfff6e6, 0, .182, 0, .022, .026, .022)];
  const drz = part(g, W.uBox, 0xc98a3a, 0, .168, .02, .07, .006, .012); drz.rotation.y = .6;
  const st = new THREE.Group(), steam = steamPuffs(g); g.add(st);
  const d = { g, steam, sticks: st, up: false, f: 1, left: 1, set(mix, left, max) { d.f = left / max; d.left = left; d.show(); },
    show() { const f = d.f, u = d.up; cup.visible = !u; cream.forEach((m, i) => { m.visible = !u && f > [0, .4, .7][i]; }); drz.visible = !u && f > .7; coffee.visible = !u && d.left > 0; coffee.position.y = .05 + .05 * f; },
    lift(on) { if (on === d.up) return; d.up = on; d.show(); } };   /* lift: 한 모금 마시는 동안 잔은 손에 있다(받침만 남는다) */
  return d;
};
/* ---------- 오늘도 한복: 전신 거울, 한복 옷걸이, 계산대(반납 데스크) ---------- */
furnish.hanbok = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, wood = 0x7a5236, woodD = 0x5f3f2b, mr = I.mirror;
  /* 전신 거울(서 있는 틀)과 발판 */
  box(zn, ox + mr.x - .12, 0, oz + mr.z, .1, 1.9, 1.0, woodD); box(zn, ox + mr.x - .06, .12, oz + mr.z, .03, 1.66, .84, 0xcfe3ea); box(gz, ox + mr.x - .04, .2, oz + mr.z - .2, .012, 1.3, .1, 0xf4fbff);
  box(zn, ox + mr.x + .55, 0, oz + mr.z, 1.0, .03, 1.2, 0xb5546a); [-.5, .5].forEach(dz => box(zn, ox + mr.x - .12, 0, oz + mr.z + dz, .5, .06, .08, woodD));
  /* 뒷벽 옷걸이: 세 벌이 걸려 있다(저고리와 치마·바지) */
  box(zn, ox - .6, 1.75, oz - 5.8, 3.6, .05, .05, woodD); [-2.3, 1.1].forEach(x => box(zn, ox + x, 0, oz - 5.8, .06, 1.78, .06, woodD));
  (D.hanbokShop.items || []).forEach((id, i) => { const o = D.outfits[id], x = ox - 1.7 + i * 1.1, z = oz - 5.74;
    box(zn, x, 1.28, z, .5, .36, .1, o.top); box(zn, x - .3, 1.3, z, .16, .3, .09, o.top); box(zn, x + .3, 1.3, z, .16, .3, .09, o.top); box(zn, x, 1.56, z + .03, .16, .1, .04, o.collar);
    if (o.skirt) W.hip(zn, x, .5, z, .7, .8, .2, .55, o.skirt); else { box(zn, x - .11, .5, z, .18, .78, .09, o.pants); box(zn, x + .11, .5, z, .18, .78, .09, o.pants); }
    if (o.gat) { cyl(zn, x, 1.86, z, .26, .012, 0x1f1f24, 12); cyl(zn, x, 1.87, z, .1, .12, 0x1f1f24, 10); } });
  /* 계산대(반납 데스크)와 소품 */
  box(zn, ox + 2.5, 0, oz - 4.6, .8, .82, 1.7, wood); box(zn, ox + 2.5, .82, oz - 4.6, .86, .05, 1.76, 0xd9b98a); box(zn, ox + 2.42, .87, oz - 4.2, .3, .1, .3, 0xb5546a); box(zn, ox + 2.42, .87, oz - 5.0, .34, .04, .26, 0xf6efdc);
  W.sign(g, '반납', ox + 2.08, .55, oz - 4.6, 'E', { w: .6, h: .22, bg: 0x2f4b6e, fg: 0xfff3d6 }); g.children[g.children.length - 1].rotation.y = -Math.PI / 2;
  [[-2.72, -1.4], [2.72, -2.3]].forEach(q => { box(zn, ox + q[0], 0, oz + q[1], .46, .4, 1.1, wood); box(zn, ox + q[0], .4, oz + q[1], .4, .06, 1.0, 0xb5546a); });
  [-1.2, .8].forEach(x => { box(zn, ox + x, 2.75, oz - 2.6, .012, .45, .012, 0x3a3230); box(gz, ox + x, 2.3, oz - 2.6, .24, .26, .24, 0xffe2a8); box(zn, ox + x, 2.56, oz - 2.6, .28, .03, .28, woodD); });
  box(zn, ox + 1.75, 1.3, oz - 5.97, 1.2, .9, .05, woodD);
  const board = W.sign(g, '안내', ox + 1.75, 1.75, oz - 5.93, 'S', { w: 1.1, h: .8, bg: 0xf6efdc, fg: 0x2a2018, titleFg: 0x2f4b6e, lines: ['입어 보기 무료', '빌리기 ' + D.hanbokShop.rent + '냥', '사기 ' + D.hanbokShop.buy + '냥'], font: 'Gaegu,"Nanum Pen Script"' });
  W.sign(g, name, ox - .6, 2.5, oz - 5.94, 'S', { w: 2.2, h: .42, bg: 0x2f4b6e, fg: 0xfff3d6, border: true });
  return { board };
};
/* ---------- 보글이네: 분식집(빨간 의자, 스테인리스 식탁, 벽의 손글씨). 식탁 위 버너의 냄비를 저어 끓인다 ---------- */
furnish.bogeul = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, red = 0xd9482f, steel = 0xb9bcc0, dark = 0x3a3f47;
  I.seats.forEach(s => {
    const f = s.table.x > s.x ? 1 : -1, tx = ox + s.table.x, tz = oz + s.table.z, sx = ox + s.x, sz = oz + s.z;
    box(zn, tx, .56, tz, .86, .04, .86, steel); box(zn, tx, .52, tz, .8, .04, .8, dark); [[-.36, -.36], [.36, -.36], [-.36, .36], [.36, .36]].forEach(p => cyl(zn, tx + p[0], 0, tz + p[1], .022, .52, dark, 6));
    cyl(zn, sx, .28, sz, .2, .07, red, 12); cyl(zn, sx, 0, sz, .03, .28, steel, 6); cyl(zn, sx, 0, sz, .16, .02, steel, 10); box(zn, sx - f * .18, .34, sz, .04, .32, .32, red);
    box(zn, ox + f * 2.72, 0, tz, .46, .36, 1.3, 0xf4ecd8); box(zn, ox + f * 2.9, .36, tz, .1, .5, 1.3, red);
    box(zn, tx, 2.75, tz, .012, .5, .012, dark); ball(gz, tx, 2.42, tz, .13, .13, .13, 0xfff0c4);
    cyl(zn, tx - f * .3, .6, tz - .3, .035, .1, steel, 8); box(zn, tx - f * .3, .6, tz + .3, .1, .08, .1, 0xf4ecd8);   // 수저통과 휴지
  });
  /* 주방: 육수 통, 재료 통, 떡 봉지 */
  box(zn, ox + 2.5, 0, oz - 4.6, .8, .82, 1.7, steel); box(zn, ox + 2.5, .82, oz - 4.6, .86, .05, 1.76, dark);
  cyl(zn, ox + 2.5, .87, oz - 5.05, .2, .3, steel, 12); cyl(zn, ox + 2.5, 1.17, oz - 5.05, .21, .02, dark, 12);
  [[-4.2, 0xf4ecd8], [-4.5, 0xd9a441], [-4.0, 0x5c9a47]].forEach((b, i) => box(zn, ox + 2.42 + (i % 2) * .16, .87, oz + b[0], .14, .1, .2, b[1]));
  box(zn, ox + 1.75, 0, oz - 5.99, 1.1, 2.0, .08, red);
  [1.25, 1.62].forEach(y => { box(zn, ox + 1.75, y, oz - 5.86, 1.0, .03, .22, steel); [-.34, -.1, .14, .36].forEach(dx => cyl(zn, ox + 1.75 + dx, y + .03, oz - 5.86, .09, .06, 0x3a3f47, 10)); });
  const P = D.partners[I.partner];
  box(zn, ox + I.board.x, 1.42, oz - 5.97, 2.12, 1.2, .05, red);
  const board = W.sign(g, '차림표', ox + I.board.x, 2.02, oz - 5.93, 'S', { w: 2.0, h: 1.08, bg: 0xfff3d6, fg: 0x2a2018, titleFg: 0xd9482f, lines: ['보글보글'].concat(P.menu.map(m => m.name)).concat(['직접 저어 끓여요']), font: 'Gaegu,"Nanum Pen Script"' });
  W.sign(g, name, ox + I.board.x, 2.88, oz - 5.94, 'S', { w: 2.0, h: .4, bg: 0xd9482f, fg: 0xfff3d6, border: true });
  box(zn, ox - 2.93, 1.3, oz - 1.6, .03, .5, .7, 0xfff3d6); box(zn, ox - 2.93, 1.9, oz - 1.6, .03, .36, .5, 0xf6d76a);   // 벽의 손글씨 쪽지
  cyl(zn, ox - 2.6, 0, oz - 5.5, .2, .36, 0x9c6b4a, 10, 1.15); ball(zn, ox - 2.6, .75, oz - 5.5, .3, .44, .3, C.leafD);
  return { board };
};
dish.tteokbokki = function () {   // 휴대용 버너 위의 넓은 냄비: 떡·어묵·라면사리·달걀. 저을수록 국물이 붉어지고, 다 끓으면 방울이 올라온다
  const g = new THREE.Group(); part(g, W.uBox, 0x4a4f57, 0, .02, 0, .34, .04, .28); part(g, W.uCyl, 0x2b2f36, 0, .045, 0, .1, .012, .1);
  const pot = new THREE.Mesh(taper, W.lam(0x8f9499)); pot.scale.set(.18, .07, .18); pot.position.y = .087; g.add(pot); part(g, W.uCyl, 0x6b7076, 0, .124, 0, .186, .008, .186);
  [-1, 1].forEach(k => part(g, W.uBox, 0x2b2f36, k * .205, .118, 0, .05, .012, .06));
  const c0 = new THREE.Color(0xeeb27a), c1 = new THREE.Color(0xc23a22), sm = new THREE.MeshLambertMaterial({ color: 0xeeb27a }), soup = new THREE.Mesh(W.uCyl, sm); soup.scale.set(.165, .01, .165); soup.position.y = .116; g.add(soup);
  const noodles = new THREE.Group(); noodles.position.y = .122; g.add(noodles);
  const tm = new THREE.MeshLambertMaterial({ color: 0xfbf6ea }), t0 = new THREE.Color(0xfbf6ea), t1 = new THREE.Color(0xe8946a);
  const tt = [[-.07, .04, .4], [-.02, .07, 1.2], [.05, .05, -.3], [.08, -.02, .9], [.0, -.06, 0], [-.08, -.04, 2.0], [.03, 0, 1.6], [-.03, .01, -.9]].map(a => { const m = new THREE.Mesh(W.uCyl, tm); m.scale.set(.014, .06, .014); m.rotation.set(Math.PI / 2, 0, a[2]); m.position.set(a[0], .006, a[1]); noodles.add(m); return m; });
  const fish = [[.09, .06, .5], [-.1, .02, -.7], [.02, -.09, 1.9]].map(a => { const m = part(noodles, W.uBox, 0xd9a86a, a[0], .004, a[1], .06, .008, .04); m.rotation.y = a[2]; return m; });
  const ram = [[.04, -.04, .05], [-.05, .06, .045]].map(a => { const m = new THREE.Mesh(ringG, W.lam(0xf2d68c)); m.position.set(a[0], .01, a[1]); m.scale.setScalar(a[2]); m.rotation.x = Math.PI / 2; noodles.add(m); return m; });
  const egg = part(noodles, W.uSphLo, 0xfbf6ea, -.1, .014, -.08, .03, .024, .036), green = [part(noodles, W.uBox, 0x5c9a47, .1, .008, -.07, .04, .006, .012), part(noodles, W.uBox, 0x7fb35a, -.01, .008, .1, .04, .006, .012)];
  const bub = [[.06, .1], [-.11, -.03], [0, -.02], [.12, .0]].map(a => part(g, W.uSphLo, 0xf6c9a8, a[0], .14, a[1], .014, .01, .014));
  const st = sticks(g), steam = steamPuffs(g);
  return { g, steam, sticks: st, noodles, set(mix, left, max) { const f = left / max; sm.color.copy(c0).lerp(c1, mix); tm.color.copy(t0).lerp(t1, mix * .8); tt.forEach((m, i) => { m.visible = i < Math.ceil(8 * f); }); fish.forEach((m, i) => { m.visible = i < Math.ceil(3 * f); }); ram.forEach((m, i) => { m.visible = i < Math.ceil(2 * f); }); egg.visible = f > .5; green.forEach(m => { m.visible = left > 0; }); bub.forEach(m => { m.visible = mix >= 1 && left > 0; }); soup.visible = left > 0; soup.position.y = .127 + .005 * f; soup.scale.set(.15 + .016 * f, .008, .15 + .016 * f); noodles.position.y = .131 + .005 * f; } };
};
/* ---------- 삼계촌: 한옥풍 실내(창호 벽, 나무 상, 가마솥 주방). 뚝배기 삼계탕 ---------- */
furnish.samgye = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, wood = 0x7a5236, woodD = 0x5f3f2b, green = 0x3f5a4a;
  I.seats.forEach(s => {
    const f = s.table.x > s.x ? 1 : -1, tx = ox + s.table.x, tz = oz + s.table.z, sx = ox + s.x, sz = oz + s.z;
    box(zn, tx, .54, tz, .86, .06, .86, wood); [[-.36, -.36], [.36, -.36], [-.36, .36], [.36, .36]].forEach(p => box(zn, tx + p[0], 0, tz + p[1], .06, .54, .06, woodD));
    box(zn, sx, .28, sz, .4, .06, .4, woodD); box(zn, sx, .34, sz, .34, .03, .34, 0xb5546a); box(zn, sx - f * .19, .34, sz, .04, .4, .38, woodD);
    [[-.16, -.16], [.16, -.16], [-.16, .16], [.16, .16]].forEach(p => box(zn, sx + p[0], 0, sz + p[1], .04, .28, .04, woodD));
    box(zn, ox + f * 2.86, .5, tz, .06, 1.5, 1.5, woodD); box(zn, ox + f * 2.84, .56, tz, .03, 1.38, 1.38, 0xf6efdc); for (let k = -2; k <= 2; k++) box(zn, ox + f * 2.82, .56, tz + k * .23, .02, 1.38, .02, woodD); [1.0, 1.5].forEach(y => box(zn, ox + f * 2.82, y, tz, .02, .02, 1.38, woodD));   // 벽의 창호
    box(zn, tx, 2.75, tz, .012, .45, .012, 0x3a3230); box(gz, tx, 2.3, tz, .24, .26, .24, 0xffe2a8); box(zn, tx, 2.56, tz, .28, .03, .28, woodD); box(zn, tx, 2.28, tz, .28, .03, .28, woodD);   // 한지 등
  });
  /* 주방: 가마솥 둘과 김, 뚝배기 선반 */
  box(zn, ox + 2.5, 0, oz - 4.6, .8, .82, 1.7, woodD); box(zn, ox + 2.5, .82, oz - 4.6, .86, .05, 1.76, 0x9a8a72);
  [-4.2, -5.0].forEach(z => { cyl(zn, ox + 2.5, .87, oz + z, .2, .14, 0x2b2622, 12, .8); cyl(zn, ox + 2.5, 1.01, oz + z, .21, .03, 0x3a3230, 12); ball(zn, ox + 2.5, 1.06, oz + z, .04, .03, .04, 0x3a3230); });
  box(gz, ox + 2.2, .3, oz - 4.6, .02, .2, .5, 0xff9a4a);
  box(zn, ox + 1.75, 0, oz - 5.99, 1.1, 2.0, .08, woodD);
  [1.25, 1.62].forEach(y => { box(zn, ox + 1.75, y, oz - 5.86, 1.0, .03, .22, wood); [-.34, -.1, .14, .36].forEach(dx => { cyl(zn, ox + 1.75 + dx, y + .03, oz - 5.86, .08, .08, 0x2b2622, 10, .8); }); });
  const P = D.partners[I.partner];
  box(zn, ox + I.board.x, 1.42, oz - 5.97, 2.12, 1.2, .05, woodD);
  const board = W.sign(g, '차림표', ox + I.board.x, 2.02, oz - 5.93, 'S', { w: 2.0, h: 1.08, bg: 0xf6efdc, fg: 0x2a2018, titleFg: 0x9c2b22, lines: ['오늘의 보양'].concat(P.menu.map(m => m.name)).concat(['푹 고았어요']), font: 'Gaegu,"Nanum Pen Script"' });
  W.sign(g, name, ox + I.board.x, 2.88, oz - 5.94, 'S', { w: 2.0, h: .4, bg: 0x3b2a20, fg: 0xf1d9a0, border: true });
  /* 인삼주 병과 장독 */
  [[-2.7, -1.3, .22], [-2.72, -1.75, .17]].forEach(j => { cyl(zn, ox + j[0], 0, oz + j[1], j[2], j[2] * 1.7, 0x4a342a, 10, 1.2); cyl(zn, ox + j[0], j[2] * 1.7, oz + j[1], j[2] * .9, .05, 0x3a2a22, 10); });
  cyl(zn, ox - 2.6, 0, oz - 5.5, .2, .36, 0x9c6b4a, 10, 1.15); ball(zn, ox - 2.6, .75, oz - 5.5, .3, .44, .3, C.leafD);
  return { board };
};
dish.samgyetang = function () {   // 뚝배기: 뽀얀 국물에 닭 한 마리, 대추와 파. 먹을수록 닭이 줄고 국물이 낮아진다
  const g = new THREE.Group(); part(g, W.uCyl, 0x7a5236, 0, .008, 0, .19, .016, .19);
  const pot = new THREE.Mesh(taper, W.lam(0x2b2622)); pot.scale.set(.15, .11, .15); pot.position.y = .071; g.add(pot); part(g, W.uCyl, 0x3a3230, 0, .128, 0, .156, .012, .156);
  const soup = part(g, W.uCyl, 0xf1e6c8, 0, .122, 0, .135, .01, .135);
  const ch = [part(g, W.uSphLo, 0xf3e2c0, 0, .14, 0, .085, .05, .07), part(g, W.uSphLo, 0xf0dcb6, .06, .142, .045, .04, .03, .034), part(g, W.uSphLo, 0xf0dcb6, -.06, .142, .045, .04, .03, .034), part(g, W.uSphLo, 0xf3e2c0, 0, .15, -.05, .05, .034, .04)];
  const tp = [part(g, W.uSphLo, 0x8a2f22, .075, .136, -.05, .018, .014, .022), part(g, W.uBox, 0x5c9a47, -.07, .134, -.04, .034, .006, .012), part(g, W.uBox, 0x5c9a47, .02, .134, .085, .034, .006, .012), part(g, W.uBox, 0xe9d6a8, -.09, .134, .02, .012, .008, .05)];
  const st = sticks(g), steam = steamPuffs(g);
  return { g, steam, sticks: st, set(mix, left, max) { const f = left / max; ch.forEach((m, i) => { m.visible = i < Math.ceil(4 * f); }); tp.forEach(m => { m.visible = left > 0; }); soup.visible = left > 0; soup.position.y = .09 + .032 * f; soup.scale.set(.11 + .025 * f, .01, .11 + .025 * f); } };
};
/* ---------- 효녀빵집: 같은 자리 배치에 빵 진열대와 오븐. 접시의 빵은 세 조각(한입에 한 조각) ---------- */
furnish.bakery = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, wood = 0x8a6a45, cream = 0xf2e3c2, brown = 0x8a5a33;
  /* 왼쪽 벽을 따라 긴 진열대: 바구니 둘(단팥빵·소금빵). 누르는 물건과 값표는 town17.js가 올린다 */
  box(zn, ox - 1.25, 0, oz - 3.25, .9, .7, 2.9, brown); box(zn, ox - 1.25, .7, oz - 3.25, .98, .05, 2.98, 0xd9b98a); box(zn, ox - 1.68, .75, oz - 3.25, .08, .5, 2.9, cream);
  (I.shelf || []).forEach((sh, k) => { const B = (D.bakeryBreads || []).find(b => b.id === sh.id) || { look: { col: [0xb5762f], s: [.05, .036, .05] } }, x = ox + sh.x, z = oz + sh.z;
    cyl(zn, x, .75, z, .36, .1, 0xc9a877, 14, 1.12); cyl(zn, x, .84, z, .33, .02, 0xf6efdc, 14);
    for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? .2 : 0; ball(zn, x + Math.cos(a) * r, .9 + (i > 4 ? .05 : 0), z + Math.sin(a) * r * .9, B.look.s[0] * 1.9, B.look.s[1] * 1.7, B.look.s[2] * 1.9, B.look.col[0]); }
  });
  [[-2.72, -2.3], [2.72, -2.3]].forEach(q => { box(zn, ox + q[0], 0, oz + q[1], .46, .36, 1.3, brown); box(zn, ox + (q[0] < 0 ? -2.9 : 2.9), .36, oz + q[1], .1, .5, 1.3, cream); });
  [-1.2, .8].forEach(x => { box(zn, ox + x, 2.75, oz - 2.6, .012, .5, .012, 0x3a3230); ball(gz, ox + x, 2.42, oz - 2.6, .13, .13, .13, 0xffe7a8); });
  /* 계산대: 유리 진열장에 빵이 줄지어 있고, 뒤에 오븐과 식힘 선반 */
  box(zn, ox + 2.5, 0, oz - 4.6, .8, .82, 1.7, brown); box(zn, ox + 2.5, .82, oz - 4.6, .86, .05, 1.76, 0xd9b98a);
  box(zn, ox + 2.42, .87, oz - 4.27, .36, .012, .34, 0xf4f1ea); box(zn, ox + 2.42, .87, oz - 4.92, .36, .012, .34, 0xf4f1ea);
  [[-4.2, 0xb5762f], [-4.33, 0xc98a3a], [-4.87, 0xd9a04e], [-5.0, 0xcf9440]].forEach(b => ball(zn, ox + 2.42, .92, oz + b[0], .07, .045, .06, b[1]));
  box(zn, ox + 2.62, .87, oz - 5.3, .34, .5, .4, 0x4a4f57); box(gz, ox + 2.44, .97, oz - 5.3, .02, .22, .28, 0xffb45a);   // 오븐과 불빛
  box(zn, ox + 1.75, 0, oz - 5.99, 1.1, 2.0, .08, 0x6b4a33);
  [1.25, 1.62].forEach(y => { box(zn, ox + 1.75, y, oz - 5.86, 1.0, .03, .22, 0xd9b98a); [-.34, -.1, .14, .36].forEach((dx, i) => ball(zn, ox + 1.75 + dx, y + .07, oz - 5.86, .08, .05, .07, [0xb5762f, 0xd9a04e, 0xc98a3a, 0xe2c79a][(i + (y > 1.5 ? 1 : 0)) % 4])); });
  const P = D.partners[I.partner];
  box(zn, ox + I.board.x, 1.42, oz - 5.97, 2.12, 1.2, .05, 0x6b4a33);
  const board = W.sign(g, '차림표', ox + I.board.x, 2.02, oz - 5.93, 'S', { w: 2.0, h: 1.08, bg: 0xfbf3e0, fg: 0x3b2a20, titleFg: 0x8a5a33, lines: ['오늘 구운 빵'].concat((D.bakeryBreads || []).map(m => m.item + ' ' + m.price + '냥')).concat(['트레이에 담아 계산해요']), font: 'Gaegu,"Nanum Pen Script"' });
  W.sign(g, name, ox + I.board.x, 2.88, oz - 5.94, 'S', { w: 2.0, h: .4, bg: 0x8a5a33, fg: 0xfff3d6, border: true });
  /* 밀가루 포대와 바게트 바구니, 화분 */
  box(zn, ox - 2.72, 0, oz - 1.5, .4, .46, .6, 0xe9dcc0); box(zn, ox - 2.72, .46, oz - 1.5, .36, .3, .52, 0xe2d2b0);
  cyl(zn, ox - 2.6, 0, oz - 5.5, .22, .5, 0xc9a877, 10, 1.15); [-.07, 0, .08].forEach((dx, i) => box(zn, ox - 2.6 + dx, .3, oz - 5.5 + (i - 1) * .06, .06, .62, .06, 0xd9a04e, .2 * i));
  return { board };
};
/* ---------- 서촌 편의점: 같은 방 틀. 칸마다 진열대(삼각김밥·핫바·호빵), 냉장 유리장, 계산대. 누르는 물건과 값표는 town34.js ---------- */
furnish.mart = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, orange = 0xe0892f, steel = 0xcfd3d8, white = 0xf6f4ee;
  box(zn, ox - 1.25, 0, oz - 3.5, .9, .8, 3.6, steel); box(zn, ox - 1.25, .8, oz - 3.5, .98, .05, 3.68, white); box(zn, ox - 1.68, .85, oz - 3.5, .08, .6, 3.6, orange);
  (I.shelf || []).forEach(sh => { const B = (D.martGoods || []).find(b => b.id === sh.id) || { look: { col: [0xf4f1ea], s: [.06, .04, .05] } }, x = ox + sh.x, z = oz + sh.z;
    box(zn, x, .85, z, .62, .05, .82, 0xf6efdc);
    for (let i = 0; i < 6; i++) ball(zn, x - .12 + (i % 3) * .14, .95 + (i > 2 ? .09 : 0), z - .12 + (i % 2) * .22, B.look.s[0] * 1.7, B.look.s[1] * 1.7, B.look.s[2] * 1.7, B.look.col[0]); });
  /* 오른쪽 벽: 냉장 유리장(음료 줄) */
  box(zn, ox + 2.72, 0, oz - 2.6, .6, 1.9, 2.2, 0xdfe6ea); box(gz, ox + 2.4, .2, oz - 2.6, .02, 1.5, 2.0, 0xbfe6f5);
  [.5, 1.0, 1.5].forEach((y, r) => { for (let i = 0; i < 6; i++) cyl(zn, ox + 2.55, y, oz - 1.8 - i * .32, .07, .22, [0xd9483a, 0x3f6aa8, 0xe2b33c, 0x4f8f5b, 0xf0f0f0, 0xe0892f][(i + r) % 6], 8); });
  [-1.2, .8].forEach(x => { box(zn, ox + x, 2.75, oz - 2.6, .012, .5, .012, 0x3a3230); ball(gz, ox + x, 2.42, oz - 2.6, .13, .13, .13, 0xfff1c9); });
  /* 계산대: 판 위에 카드 단말기와 작은 껌 진열 */
  box(zn, ox + 2.5, 0, oz - 4.6, .8, .9, 1.7, steel); box(zn, ox + 2.5, .9, oz - 4.6, .86, .05, 1.76, white);
  box(zn, ox + 2.42, .95, oz - 4.3, .22, .05, .16, 0x2a2e33); box(zn, ox + 2.42, 1.0, oz - 4.3, .18, .02, .12, 0x6fd0a6);
  [0, 1, 2, 3].forEach(i => box(zn, ox + 2.4, .95, oz - 5.0 + i * .08, .14, .04, .06, [0xd9483a, 0x3f6aa8, 0xe2b33c, 0x4f8f5b][i]));
  box(zn, ox + 1.75, 0, oz - 5.99, 1.1, 2.0, .08, 0xe8e3d6);
  [1.25, 1.62].forEach(y => { box(zn, ox + 1.75, y, oz - 5.86, 1.0, .03, .22, 0xcfd3d8); [-.34, -.1, .14, .36].forEach((dx, i) => box(zn, ox + 1.75 + dx, y + .06, oz - 5.86, .14, .1, .1, [0xd9483a, 0xe2b33c, 0x3f6aa8, 0xf0f0f0][(i + (y > 1.5 ? 1 : 0)) % 4])); });
  box(zn, ox + I.board.x, 1.42, oz - 5.97, 2.12, 1.2, .05, 0x6b4a33);
  const board = W.sign(g, '진열대', ox + I.board.x, 2.02, oz - 5.93, 'S', { w: 2.0, h: 1.08, bg: 0xfaf7ef, fg: 0x3b2a20, titleFg: 0xe0892f, lines: ['오늘의 간식'].concat((D.martGoods || []).map(m => m.item + ' ' + m.price + '냥')).concat(['바구니에 담아 계산해요']), font: 'Gaegu' });
  W.sign(g, name, ox + I.board.x, 2.88, oz - 5.94, 'S', { w: 2.0, h: .4, bg: 0xe0892f, fg: 0xfffaf0, border: true });
  return { board };
};
/* ---------- 서촌탕: 푸른 타일 탈의실 매점. 왼쪽 진열대, 안쪽 큰 탕(겉모습), 나무 평상 ---------- */
furnish.bath = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, blue = 0x2f6f86, tile = 0xdcebee, wood = 0x9a7048;
  box(zn, ox - 1.25, 0, oz - 3.5, .9, .8, 3.6, wood); box(zn, ox - 1.25, .8, oz - 3.5, .98, .05, 3.68, 0xd9b98a); box(zn, ox - 1.68, .85, oz - 3.5, .08, .6, 3.6, blue);
  (I.shelf || []).forEach(sh => { const B = (D.bathGoods || []).find(b => b.id === sh.id) || { look: { col: [0xe9dcc0], s: [.05, .05, .05] } }, x = ox + sh.x, z = oz + sh.z;
    box(zn, x, .85, z, .62, .05, .82, 0xf6efdc);
    for (let i = 0; i < 6; i++) ball(zn, x - .12 + (i % 3) * .14, .95 + (i > 2 ? .09 : 0), z - .12 + (i % 2) * .22, B.look.s[0] * 1.5, B.look.s[1] * 1.5, B.look.s[2] * 1.5, B.look.col[0]); });
  /* 오른쪽: 타일 탕(겉모습) — 계단과 물빛, 김 */
  box(zn, ox + 2.0, 0, oz - 2.4, 1.9, .55, 2.3, tile); box(gz, ox + 2.0, .5, oz - 2.4, 1.6, .03, 2.0, 0x7fd0e8); box(zn, ox + 2.0, .55, oz - 3.6, 1.9, .08, .1, blue);
  box(zn, ox + 2.0, 0, oz - 1.0, 1.9, .2, .4, tile);
  [0, 1, 2].forEach(i => cyl(zn, ox + 1.35 + i * .02, .55 + i * .02, oz - 2.4 + (i - 1) * .6, .09, .02, 0xffffff, 8));
  /* 나무 평상과 작은 목욕 의자, 대야 */
  box(zn, ox + .2, 0, oz - 1.8, 1.2, .35, .7, wood); box(zn, ox + .2, .35, oz - 1.8, 1.26, .05, .76, 0xb98a5a);
  [-.4, .1, .5].forEach(dx => { cyl(zn, ox + .2 + dx, .4, oz - 1.8, .16, .06, 0x3f8fb0, 10); });
  [-.2, .3].forEach(dx => cyl(zn, ox + .6 + dx, 0, oz - 4.3, .2, .14, 0xd9483a, 12));
  /* 계산대(카운터)와 뒷벽 열쇠함 */
  box(zn, ox + 2.5, 0, oz - 4.7, .8, .9, 1.5, wood); box(zn, ox + 2.5, .9, oz - 4.7, .86, .05, 1.56, 0xd9b98a); box(zn, ox + 2.42, .95, oz - 4.7, .22, .05, .16, 0x2a2e33);
  box(zn, ox + 1.75, 0, oz - 5.99, 1.1, 2.0, .08, 0xcfe0e3);
  [1.3, 1.65].forEach(y => { for (let i = 0; i < 5; i++) box(zn, ox + 1.4 + i * .18, y, oz - 5.9, .12, .22, .04, 0x9a7048); });
  box(zn, ox + I.board.x, 1.42, oz - 5.97, 2.12, 1.2, .05, 0x2a5a6e);
  const board = W.sign(g, '매점', ox + I.board.x, 2.02, oz - 5.93, 'S', { w: 2.0, h: 1.08, bg: 0xe9f2f3, fg: 0x1f3a44, titleFg: 0x2f6f86, lines: ['탈의실 매점'].concat((D.bathGoods || []).map(m => m.item + ' ' + m.price + '냥')).concat(['바구니에 담아 계산해요']), font: 'Gaegu' });
  W.sign(g, name, ox + I.board.x, 2.88, oz - 5.94, 'S', { w: 2.0, h: .4, bg: 0x2f6f86, fg: 0xffffff, border: true });
  return { board };
};
/* ---------- 서촌 천원숍: 노랑·청록 잡화점. 왼쪽 간식 진열대, 가운데 잡화 칸막이 선반(겉모습), 계산대 ---------- */
furnish.thousand = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, teal = 0x2f8f8a, yel = 0xf2c14e, white = 0xf6f4ee;
  box(zn, ox - 1.25, 0, oz - 3.5, .9, .8, 3.6, teal); box(zn, ox - 1.25, .8, oz - 3.5, .98, .05, 3.68, white); box(zn, ox - 1.68, .85, oz - 3.5, .08, .6, 3.6, yel);
  (I.shelf || []).forEach(sh => { const B = (D.thousandGoods || []).find(b => b.id === sh.id) || { look: { col: [0xd9a04e], s: [.05, .03, .05] } }, x = ox + sh.x, z = oz + sh.z;
    box(zn, x, .85, z, .62, .05, .82, 0xf6efdc);
    for (let i = 0; i < 6; i++) ball(zn, x - .12 + (i % 3) * .14, .95 + (i > 2 ? .09 : 0), z - .12 + (i % 2) * .22, B.look.s[0] * 1.8, B.look.s[1] * 1.8, B.look.s[2] * 1.8, B.look.col[0]); });
  /* 가운데 칸막이 선반: 색색 상자(잡화) */
  box(zn, ox + .9, 0, oz - 2.6, .3, 1.5, 1.6, 0xe8e3d6);
  [.35, .75, 1.15].forEach((y, r) => { for (let i = 0; i < 4; i++) box(zn, ox + .9, y, oz - 3.15 + i * .36, .28, .2, .26, [0xd9483a, 0x3f6aa8, 0xf2c14e, 0x4f8f5b, 0xe0892f][(i + r) % 5]); });
  /* 오른쪽 벽: 바구니 선반 */
  box(zn, ox + 2.72, 0, oz - 2.4, .5, 1.6, 2.4, 0xe8e3d6);
  [.4, .85, 1.3].forEach((y, r) => { for (let i = 0; i < 5; i++) cyl(zn, ox + 2.5, y, oz - 1.5 - i * .42, .13, .18, [0xf2c14e, 0x2f8f8a, 0xd9483a, 0x3f6aa8, 0xffffff][(i + r) % 5], 10); });
  [-1.2, .8].forEach(x => { box(zn, ox + x, 2.75, oz - 2.6, .012, .5, .012, 0x3a3230); ball(gz, ox + x, 2.42, oz - 2.6, .13, .13, .13, 0xfff1c9); });
  box(zn, ox + 2.5, 0, oz - 4.7, .8, .9, 1.5, teal); box(zn, ox + 2.5, .9, oz - 4.7, .86, .05, 1.56, white); box(zn, ox + 2.42, .95, oz - 4.7, .22, .05, .16, 0x2a2e33);
  box(zn, ox + 1.75, 0, oz - 5.99, 1.1, 2.0, .08, 0xefe6c8);
  box(zn, ox + I.board.x, 1.42, oz - 5.97, 2.12, 1.2, .05, 0x1f6b67);
  const board = W.sign(g, '간식 코너', ox + I.board.x, 2.02, oz - 5.93, 'S', { w: 2.0, h: 1.08, bg: 0xfffaf0, fg: 0x2f2a20, titleFg: 0x2f8f8a, lines: ['간식 코너'].concat((D.thousandGoods || []).map(m => m.item + ' ' + m.price + '냥')).concat(['바구니에 담아 계산해요']), font: 'Gaegu' });
  W.sign(g, name, ox + I.board.x, 2.88, oz - 5.94, 'S', { w: 2.0, h: .4, bg: 0x2f8f8a, fg: 0xfff3b0, border: true });
  return { board };
};
const breadPlate = (cols, shape) => function () {
  const g = new THREE.Group(); part(g, W.uCyl, 0xf4f1ea, 0, .008, 0, .16, .016, .16); part(g, W.uCyl, 0xe6dfcf, 0, .017, 0, .13, .004, .13);
  const pcs = [[-.055, .03], [.05, .035], [0, -.05]].map((a, i) => { const m = part(g, W.uSphLo, cols[0], a[0], .045, a[1], shape[0], shape[1], shape[2]); m.rotation.y = i * 2.1; const top = part(g, W.uSphLo, cols[1], a[0], .045 + shape[1] * .72, a[1], shape[0] * .42, shape[1] * .3, shape[2] * .42); return [m, top]; });
  const st = new THREE.Group(), steam = steamPuffs(g); g.add(st);
  const d = { g, steam, sticks: st, left: 3, held: false, show() { const n = d.left - (d.held ? 1 : 0); pcs.forEach((p, i) => { p[0].visible = p[1].visible = i < n; }); }, set(mix, left, max) { d.left = left; d.show(); }, pick(on) { if (on === d.held) return; d.held = on; d.show(); } };   /* pick: 한 조각을 손에 든 동안 접시에서 그 조각을 뺀다 */
  return d;
};
dish.redbean = breadPlate([0xb5762f, 0x2b2320], [.055, .036, .055]);      // 단팥빵: 둥근 빵에 검은깨
dish.saltbread = breadPlate([0xd9a04e, 0xfff6e6], [.07, .034, .042]);    // 소금빵: 길쭉한 빵에 소금
/* ---------- 서촌 마루: 마당과 마루가 있는 한옥 한 채 ---------- */
furnish.maru = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, w = I.size.w, d = I.size.d, hw = w / 2, wood = 0x8a6a45, woodD = 0x5f3f2b;
  box(zn, ox, -.2, oz - d / 2, w + .6, .2, d + .6, 0xdcd3bc);
  for (let i = 0; i < 9; i++) cyl(zn, ox - 3 + (i * 1.7) % 6.2, 0, oz - .9 - (i * 1.3) % 3.2, .16 + (i % 3) * .05, .012, 0xcfc6ae, 8);
  /* 담과 대문 */
  [-1, 1].forEach(s => { box(zn, ox + s * (hw + .15), 0, oz - d / 2, .3, 1.7, d + .6, C.wall); box(zn, ox + s * (hw + .15), 1.7, oz - d / 2, .5, .14, d + .8, C.tile); box(zn, ox + s * (hw / 2 + .5), 0, oz + .1, hw - 1.0, .4, .3, C.wall); box(zn, ox + s * .85, 0, oz + .1, .16, .9, .16, woodD); });
  box(zn, ox, 0, oz - .5, 1.2, .016, .55, 0xcfc8b6);
  /* 본채: 마루, 창호, 기둥, 기와지붕 */
  box(zn, ox, 0, oz - 5.6, w - .6, .36, 2.1, wood); for (let i = 0; i < 7; i++) box(zn, ox, .36, oz - 4.7 - i * .3, w - .6, .006, .02, woodD);
  box(zn, ox, .36, oz - 6.72, w - .6, 2.3, .14, C.plaster);
  [-2.7, 0, 2.7].forEach(x => { box(zn, ox + x, .4, oz - 6.63, 1.9, 1.9, .05, woodD); box(zn, ox + x, .46, oz - 6.6, 1.74, 1.78, .03, 0xf6efdc); for (let k = -2; k <= 2; k++) box(zn, ox + x + k * .29, .46, oz - 6.58, .025, 1.78, .02, woodD); [.9, 1.5].forEach(y => box(zn, ox + x, y, oz - 6.58, 1.74, .025, .02, woodD)); });
  [-4.1, -1.4, 1.4, 4.1].forEach(x => cyl(zn, ox + x, 0, oz - 4.66, .09, 2.66, woodD, 8));
  box(zn, ox, 2.62, oz - 4.66, w - .2, .16, .2, woodD);
  W.ridge(zn, ox, 2.75, oz - 5.7, w + 1.4, 1.35, 4.6, .8, C.tile);
  [-.95, .95].forEach(x => box(zn, ox + x, 0, oz - 4.3, .8, .13, .44, 0xcfc8b6));
  /* 소반과 따뜻한 차 */
  const sb = I.soban; cyl(zn, ox + sb.x, .5, oz + sb.z, .24, .03, 0x7a4f33, 12); [[-.14, -.14], [.14, -.14], [-.14, .14], [.14, .14]].forEach(p => cyl(zn, ox + sb.x + p[0], .36, oz + sb.z + p[1], .018, .14, 0x7a4f33, 6));
  cyl(zn, ox + sb.x + .09, .53, oz + sb.z - .06, .05, .07, 0xe6dfcf, 10, 1.1);
  /* 장독대, 나무, 마당 등 */
  [[-3.5, -1.0, .3], [-3.0, -1.4, .24], [-3.7, -1.7, .2]].forEach(j => { cyl(zn, ox + j[0], 0, oz + j[1], j[2], j[2] * 1.7, 0x4a342a, 10, 1.2); cyl(zn, ox + j[0], j[2] * 1.7, oz + j[1], j[2] * .9, .05, 0x3a2a22, 10); });
  W.tree(zn, ox + 3.5, oz - 3.6, .62);
  const lp = I.lamp; cyl(zn, ox + lp.x, 0, oz + lp.z, .16, .1, C.stoneD, 8); cyl(zn, ox + lp.x, .1, oz + lp.z, .06, .5, C.stoneD, 8); box(zn, ox + lp.x, .6, oz + lp.z, .26, .24, .26, 0xcfc8b6); box(gz, ox + lp.x, .64, oz + lp.z, .18, .16, .27, 0xffd98a); box(gz, ox + lp.x, .64, oz + lp.z, .27, .16, .18, 0xffd98a); W.ridge(zn, ox + lp.x, .84, oz + lp.z, .42, .16, .42, .8, C.stoneD);
  W.sign(g, name, ox, 2.38, oz - 4.55, 'S', { w: 1.3, h: .34, bg: 0x3b2a20, fg: 0xf1d9a0, border: true });
  return { board: null };
};
/* ---------- 조용사: 일주문 안의 연등 마당과 마루가 있는 작은 절(가상의 절). 책·목탁·따라 쓰기는 town16.js가 올린다 ---------- */
furnish.joyongsa = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, w = I.size.w, d = I.size.d, hw = w / 2, wood = 0x8a6a45, woodD = 0x5f3f2b, red = 0x9c3a2c, teal = 0x2f6f5e;
  box(zn, ox, -.2, oz - d / 2, w + .6, .2, d + .6, 0xdcd3bc);
  for (let i = 0; i < 6; i++) box(zn, ox + (i % 2 ? .12 : -.12), 0, oz - .75 - i * .58, .62, .014, .42, 0xcfc8b6);   // 일주문에서 마루까지 디딤돌
  /* 담과 일주문 안쪽 */
  [-1, 1].forEach(s => { box(zn, ox + s * (hw + .15), 0, oz - d / 2, .3, 1.7, d + .6, C.wall); box(zn, ox + s * (hw + .15), 1.7, oz - d / 2, .5, .14, d + .8, C.tile); box(zn, ox + s * (hw / 2 + .5), 0, oz + .1, hw - 1.0, .4, .3, C.wall); cyl(zn, ox + s * .85, 0, oz + .1, .1, 1.0, red, 8); });
  /* 법당: 마루, 붉은 기둥, 청록 창호, 단청 띠, 기와지붕 */
  box(zn, ox, 0, oz - 5.6, w - .6, .36, 2.1, wood); for (let i = 0; i < 7; i++) box(zn, ox, .36, oz - 4.7 - i * .3, w - .6, .006, .02, woodD);
  box(zn, ox, .36, oz - 6.72, w - .6, 2.3, .14, C.plaster);
  [-2.7, 0, 2.7].forEach(x => { box(zn, ox + x, .4, oz - 6.63, 1.9, 1.9, .05, woodD); box(zn, ox + x, .46, oz - 6.6, 1.74, 1.78, .03, teal); for (let k = -2; k <= 2; k++) box(zn, ox + x + k * .29, .46, oz - 6.58, .025, 1.78, .02, 0xd9c79a); [.9, 1.5].forEach(y => box(zn, ox + x, y, oz - 6.58, 1.74, .025, .02, 0xd9c79a)); box(zn, ox + x, .46, oz - 6.585, 1.74, .42, .02, red); });
  [-4.1, -1.4, 1.4, 4.1].forEach(x => { cyl(zn, ox + x, 0, oz - 4.66, .1, 2.66, red, 8); cyl(zn, ox + x, 0, oz - 4.66, .15, .12, C.stoneD, 8); });
  box(zn, ox, 2.62, oz - 4.66, w - .2, .18, .22, teal);
  for (let i = 0; i < 17; i++) box(zn, ox - 4.0 + i * .5, 2.5, oz - 4.56, .2, .12, .04, [red, 0xe2b33c, 0x3f6aa8, 0xf1ead8][i % 4]);   // 단청 띠
  W.ridge(zn, ox, 2.78, oz - 5.7, w + 1.6, 1.45, 4.8, .8, C.tile);
  [-4.9, 4.9].forEach(x => { box(zn, ox + x, 2.3, oz - 3.5, .012, .34, .012, 0x3a3230); cyl(zn, ox + x, 2.2, oz - 3.5, .05, .1, 0xc9a23a, 8, .6); });   // 처마 끝 풍경
  [-.95, .95].forEach(x => box(zn, ox + x, 0, oz - 4.3, .8, .13, .44, 0xcfc8b6));
  /* 경상(낮은 책상)과 펼친 책, 방석 */
  const dk = I.desk; box(zn, ox + dk.x, .5, oz + dk.z, .62, .03, .34, 0x6b4a33); [[-.27, -.13], [.27, -.13], [-.27, .13], [.27, .13]].forEach(p => box(zn, ox + dk.x + p[0], .36, oz + dk.z + p[1], .03, .14, .03, 0x6b4a33));
  [-1, 1].forEach(s => { box(zn, ox + dk.x - .08 + s * .085, .53, oz + dk.z, .16, .012, .22, 0xf6efdc); box(zn, ox + dk.x - .08 + s * .085, .543, oz + dk.z - .02, .11, .002, .012, 0x8a8172); box(zn, ox + dk.x - .08 + s * .085, .543, oz + dk.z + .03, .11, .002, .012, 0x8a8172); });
  box(zn, ox + dk.x - .08, .53, oz + dk.z, .012, .016, .22, 0x7b2d22);
  [-.95, .95].forEach(x => box(zn, ox + x, .36, oz - 4.72, .5, .035, .5, 0x9c5a3a));
  /* 연등 두 줄: 마당 위를 가로지른다(낮에도 색이 보이고, 밤에는 town16.js가 빛 무리를 더한다) */
  const cols = [0xf29ab5, 0xf6d76a, 0x8fd0a8, 0x8fbfe8, 0xf08a5a];
  [[-1.3, 3.2], [-2.6, 3.32]].forEach((r, k) => {   /* 마루에 앉았을 때 화면을 가리지 않게 높이 건다 */
    box(zn, ox, r[1] + .2, oz + r[0], w + .1, .012, .012, 0x3a3230); [-1, 1].forEach(s => cyl(zn, ox + s * (hw - .05), 0, oz + r[0], .035, r[1] + .24, woodD, 6));
    for (let i = 0; i < 8; i++) { const x = ox - 3.85 + i * 1.1 + k * .3, sag = .1 * Math.sin(Math.PI * (i + .5) / 8); ball(gz, x, r[1] - sag, oz + r[0], .15, .14, .15, cols[(i + k * 2) % 5]); cyl(zn, x, r[1] - sag + .12, oz + r[0], .06, .04, 0x3f6b4f, 8); cyl(zn, x, r[1] - sag - .17, oz + r[0], .05, .04, 0x3f6b4f, 8); box(zn, x, r[1] - sag - .3, oz + r[0], .014, .12, .014, 0xf6efdc); }
  });
  /* 석등과 삼층 석탑, 나무 */
  const lp = I.lamp; cyl(zn, ox + lp.x, 0, oz + lp.z, .16, .1, C.stoneD, 8); cyl(zn, ox + lp.x, .1, oz + lp.z, .06, .5, C.stoneD, 8); box(zn, ox + lp.x, .6, oz + lp.z, .26, .24, .26, 0xcfc8b6); box(gz, ox + lp.x, .64, oz + lp.z, .18, .16, .27, 0xffd98a); box(gz, ox + lp.x, .64, oz + lp.z, .27, .16, .18, 0xffd98a); W.ridge(zn, ox + lp.x, .84, oz + lp.z, .42, .16, .42, .8, C.stoneD);
  const pg = I.pagoda; box(zn, ox + pg.x, 0, oz + pg.z, .9, .16, .9, C.stoneD); box(zn, ox + pg.x, .16, oz + pg.z, .66, .12, .66, C.stone);
  [[.46, .34, .78], [.36, .28, .62], [.27, .22, .48]].forEach((t, i) => { const y = .28 + [0, .5, .92][i]; box(zn, ox + pg.x, y, oz + pg.z, t[0], t[1], t[0], C.stoneL); W.hip(zn, ox + pg.x, y + t[1], oz + pg.z, t[2], .14, t[2], .55, C.stoneD); });
  cyl(zn, ox + pg.x, 1.56, oz + pg.z, .03, .3, C.stoneD, 6); ball(zn, ox + pg.x, 1.9, oz + pg.z, .06, .06, .06, C.stoneD);
  W.tree(zn, ox + 3.5, oz - 3.6, .62); W.tree(zn, ox - 3.6, oz - 3.7, .5);
  [[-3.4, -1.0], [3.3, -1.1]].forEach(q => { cyl(zn, ox + q[0], 0, oz + q[1], .2, .3, 0x9c6b4a, 10, 1.15); ball(zn, ox + q[0], .5, oz + q[1], .26, .22, .26, 0xe9a9c0); });   // 국화 화분
  W.sign(g, name, ox, 2.36, oz - 4.52, 'S', { w: 1.3, h: .36, bg: 0x2a2018, fg: 0xf1d9a0, border: true });
  return { board: null };
};
/* 운동화 매장: 뒷벽 진열대, 벽면 상자, 거울. 진열된 신발과 점원은 town8.js가 올린다 */
function furnishStore(zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, d = I.size.d, hw = I.size.w / 2, sh = D.shops.find(s => s.interior === I.id) || { sign: [0x2f4b6e, 0xffffff], trim: 0x3a3f47 };
  box(zn, ox, 0, oz - d + .32, 4.5, .82, .56, 0xf4f1ea); box(zn, ox, .82, oz - d + .32, 4.6, .05, .62, sh.sign[0]);
  I.shelf.forEach(p => box(zn, ox + p.x, .87, oz + p.z, .78, .1, .5, 0xffffff));
  box(zn, ox, 1.62, oz - d + .06, 4.5, .04, .16, sh.trim); [-1.9, -.6, .6, 1.9].forEach((x, i) => box(zn, ox + x, 1.66, oz - d + .1, .5, .2, .22, [0xe2b33c, 0x8fd0f0, 0xd9482f, 0x5f7d5a][i]));
  W.sign(g, name, ox, 2.62, oz - d + .03, 'S', { w: 2.4, h: .54, bg: sh.sign[0], fg: sh.sign[1], border: true });
  W.sign(g, '누르면 바로 신어 봐요 · 첫 한 켤레 무료', ox, 2.12, oz - d + .03, 'S', { w: 3.3, h: .3, bg: 0xf4f1ea, fg: 0x2a2018 });
  for (let i = 0; i < 5; i++) for (let k = 0; k < 3 - (i % 2); k++) box(zn, ox - hw + .2, k * .24, oz - 1.5 - i * .5, .34, .22, .44, [0xd9482f, 0x23262b, 0xe58a2a, 0x2f5d50, 0xf4f1ea][(i + k) % 5]);
  box(zn, ox + hw - .05, .3, oz - 1.5, .05, 1.7, .9, 0x3a3f47); box(zn, ox + hw - .08, .36, oz - 1.5, .03, 1.58, .78, C.glass);
  box(zn, ox, 0, oz - 2.0, 2.6, .012, 1.5, sh.sign[0]);
  [-1.2, 1.2].forEach(x => { cyl(zn, ox + x, 3.0, oz - 2.2, .05, .16, 0x3a3f47, 8); ball(gz, ox + x, 2.98, oz - 2.2, .07, .05, .07, 0xfff0c4); });
  return {};
}
const palette = {
  shop: { floor: 0x9a5a48, floorLine: 0xb07060, wall: 0xefe3c8, wallSide: 0xe6d9bc, wainscot: 0x7b3b2a, frame: 0x9c2b22, mat: 0x7b2d22 },
  cafe: { floor: 0x8a6a45, floorLine: 0x7a5a38, wall: 0xf2e3c2, wallSide: 0xe9d7b2, wainscot: 0x3f5a4a, frame: 0x2a3b31, mat: 0x3f5a4a },
  store: { floor: 0xd9d2c4, floorLine: 0xcbc3b4, wall: 0xf7f5f0, wallSide: 0xefece5, wainscot: 0xe3dfd6, frame: 0x3a3f47, mat: 0x3a3f47 },
  snack: { floor: 0xcfc7b5, floorLine: 0xbfb7a5, wall: 0xfff3d6, wallSide: 0xf6e8c8, wainscot: 0xd9482f, frame: 0x7b2f22, mat: 0xd9482f },
  hanji: { floor: 0x8a6a45, floorLine: 0x7a5a38, wall: 0xf1e9d6, wallSide: 0xe8dfc8, wainscot: 0x5f3f2b, frame: 0x3b2a20, mat: 0x5f3f2b },
  thousand: { floor: 0xefe6c8, floorLine: 0xe0d6b3, wall: 0xfffaf0, wallSide: 0xf6efd8, wainscot: 0x2f8f8a, frame: 0x6b4a33, mat: 0xf2c14e },
  bath: { floor: 0xcfe0e3, floorLine: 0xbfd3d7, wall: 0xe9f2f3, wallSide: 0xdde9eb, wainscot: 0x2f6f86, frame: 0x4a6a74, mat: 0x2f6f86 },
  mart: { floor: 0xe9e4d8, floorLine: 0xd8d2c3, wall: 0xfaf7ef, wallSide: 0xf1ede2, wainscot: 0xe0892f, frame: 0x6b4a33, mat: 0xe0892f },
  bakery: { floor: 0xa9825a, floorLine: 0x98724c, wall: 0xfbf3e0, wallSide: 0xf2e6cc, wainscot: 0x8a5a33, frame: 0x6b4a33, mat: 0x8a5a33 },
  gallery: { floor: 0xb99a6b, floorLine: 0xa98b5d, wall: 0xf4f1ea, wallSide: 0xebe7de, wainscot: 0xe6e1d6, frame: 0x3a3f47, mat: 0x3a3f47 },
  camel: { floor: 0x6e4f36, floorLine: 0x5c412c, wall: 0xe8dcc4, wallSide: 0xdccdb0, wainscot: 0x5a3e2a, frame: 0x3b2a20, mat: 0x7a5a3c },   // 카멜커피 서촌점(shops33.js): 낡은 회벽 · 짙은 나무
  trail: { floor: 0xc9a77c, floorLine: 0xb8966c, wall: 0xf3efe6, wallSide: 0xebe5d8, wainscot: 0xa47c52, frame: 0x3a3f47, mat: 0x4a4f57 }     // 살로몬 트레일런 서울(shops33.js): 나무 톤
};

/* ---------- 조립 ---------- */
function build(id) {
  const I = D.interiors[id], name = D.partners[I.partner].signName, zn = 'in:' + id, gz = 'inglow:' + id, ox = I.origin.x, oz = I.origin.z;
  const g = new THREE.Group(); g.visible = false;
  const kind = I.kind || 'shop', pal = palette[I.palette || kind] || palette.shop, hanok = kind === 'hanok';
  if (!hanok) shell(zn, I, pal);
  const extra = furnish[id](zn, gz, I, g, name) || {};
  g.add(W.flushZone(zn)); const glow = W.flushZone(gz, true); if (glow) g.add(glow);
  /* 반쯤 열린 유리문과 작은 종 */
  const door = new THREE.Group(); door.position.set(ox + I.doorX - .5, 0, oz + .04); g.add(door); door.visible = !hanok;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.9), new THREE.MeshBasicMaterial({ color: 0xcfe8ee, transparent: true, opacity: .32, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.set(.5, 1.0, 0); door.add(glass); part(door, W.uBox, pal.frame, .5, 1.96, 0, 1.0, .06, .04); part(door, W.uBox, pal.frame, .5, .05, 0, 1.0, .08, .04); part(door, W.uBox, 0xe2b33c, .88, 1.0, 0, .03, .26, .05);
  door.rotation.y = -1.15;   // 바깥쪽으로 열려 있어 들어선 자리를 가리지 않는다
  const bell = part(g, W.uSphLo, 0xe2b33c, ox + I.doorX + .35, 1.96, oz - .06, .05, .06, .05); bell.visible = !hanok;
  /* 자리마다 단무지 접시와 물컵, 음식이 놓일 자리 */
  const seats = {};
  I.seats.forEach(s => { if (!s.table) return; const f = s.table.x > s.x ? 1 : -1, x = ox + s.x + f * .55, z = oz + s.z; seats[s.id] = I.noSide ? { slices: [], side: { x: x, z: z + .3 } } : sideSet(g, x, z, f); seats[s.id].bowl = { x: x, y: .622, z: z }; });
  /* 계산대 위 물컵 여섯 개: 사장님이 대기 중에 옮겨 가며 정리한다 */
  const cups = [], slotA = [], slotB = [];
  for (let i = 0; i < 6 && kind === 'shop'; i++) {
    slotA.push([ox + 2.34 + (i % 2) * .15, .919, oz - 4.17 - Math.floor(i / 2) * .1]); slotB.push([ox + 2.34 + (i % 2) * .15, .919, oz - 4.82 - Math.floor(i / 2) * .1]);
    const c = new THREE.Mesh(taperCup, W.lam(C.steel)); c.scale.set(.036, .085, .036); c.position.set(slotA[i][0], slotA[i][1], slotA[i][2]); g.add(c); cups.push(c);
  }
  return { id, g, door, bell, seats, cups, slotA, slotB, board: extra.board, name };
}

D.shoeStores.forEach(s => { furnish[s.id] = furnishStore; });
HG.interior = { build, dish, shell, furnish };
})();
