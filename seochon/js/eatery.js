/* 한국이랑 · 실제 식당 · 카페에서 주문하고 앉아서 먹기(2026-12-12 대표: "가게마다 사장이랑 메뉴 시킬 수 있게", GitHub #57)
   - 원인: 12-10 실측 지도로 바꾸며 실제 가게 실내(shopsin.js)는 '구경만' 하는 방이 됐다(사장님 · 차림표 · 자리 없음).
     예전 게임 속 식당(보글이네 · 삼계촌 · 카라멜커피)의 주문 → 서빙 → 착석 → 먹기 부품(game.js)은 그대로 남아 있었다
   - 여기서는 실제 식당 · 카페 실내를 그 부품에 다시 잇는다: 사장님(staff), 자리 셋(seats), 벽 차림표(board), 대표 메뉴(partners.menu)
   - 메뉴 이름은 공개된 출처에서 확인한 대표 메뉴만 쓴다(아래 src, 확인일 2026-12-12). 값은 게임 엽전(냥)이고 실제 값과 관계없다
   - 가구 · 그릇 · 음식은 모두 게임 디자인(실제 매장 사진 · 로고 · 메뉴판 · 인테리어를 본뜨지 않음)
   shopsin.js 다음, game.js 앞에서 읽는다 */
(function () {
'use strict';
if (!window.THREE || !window.HG || !HG.data || !HG.interior || !HG.interior.kit) return;
const D = HG.data, W = HG.world, C = W.C, K = HG.interior.kit, part = K.part, PI = Math.PI;
const box = W.box, cyl = W.cyl, ball = W.ball;

/* ---------- 가게별 대표 메뉴(확인한 것만). kind: 가구 모양 ---------- */
const DC = rid => 'https://www.diningcode.com/profile.php?rid=' + rid;
const MENU = {
  tosok:     { kind: 'soup',   line: '오늘의 보양', items: [ { id: 'samgye', name: '삼계탕', price: 150, dish: 'samgyetang', bites: 4 } ], src: DC('WofxzkNtWGj8') },
  yeonghwa:  { kind: 'chinese', line: '차림표', items: [ { id: 'gochu', name: '고추간짜장', price: 100, dish: 'jjajang', bites: 4, mixTurns: 2 }, { id: 'jjamppong', name: '짬뽕', price: 120, dish: 'jjamppong', bites: 4 } ], src: DC('bvamuae5Ksaq') },
  hyoja:     { kind: 'bakery', line: '오늘 구운 빵', items: [ { id: 'corn', name: '콘브레드', price: 40, dish: 'cornbread', bites: 3, hand: true } ], src: DC('hlnzJ0LASJQc') },
  janchi:    { kind: 'soup',   line: '국수 한 그릇', items: [ { id: 'guksu', name: '잔치국수', price: 60, dish: 'guksu', bites: 4 }, { id: 'kalguksu', name: '들깨칼국수', price: 70, dish: 'perilla', bites: 4 } ], src: 'https://polle.com/place/2Syafq' },
  gyedan:    { kind: 'soup',   line: '오늘의 안주', items: [ { id: 'jeon', name: '바지락전', price: 90, dish: 'jeon', bites: 4 } ], src: 'https://www.esquirekorea.co.kr/article/61956' },
  memil:     { kind: 'soup',   line: '메밀 한 그릇', items: [ { id: 'memil', name: '메밀국수', price: 80, dish: 'memil', bites: 4 } ], src: 'OSM 상호(메밀꽃필무렵) · 메뉴 세부는 확인 중' },
  nuha:      { kind: 'soup',   line: '오늘의 정식', items: [ { id: 'nanban', name: '치킨남방정식', price: 120, dish: 'katsu', bites: 4 } ], src: 'https://world.nol.com/en/content/pois/2bc17fee-515a-401b-874c-eec49f9ff526' },
  sonmandu:  { kind: 'soup',   line: '손만두', items: [ { id: 'manduguk', name: '만둣국', price: 80, dish: 'manduguk', bites: 4 }, { id: 'jjinmandu', name: '찐만두', price: 60, dish: 'mandu', bites: 4 } ], src: 'https://www.trazy.com/ko/spot/1674 (다른 지점 메뉴, 경복궁점 확인 중)' },
  croquette: { kind: 'bakery', line: '갓 튀긴 고로케', items: [ { id: 'mozza', name: '모짜렐라 고로케', price: 35, dish: 'croquette', bites: 3, hand: true } ], src: 'https://polle.com/place/1T5uLn' },
  starbucks: { kind: 'cafe',   line: '오늘의 한 잔', items: [ { id: 'latte', name: '카페 라떼', price: 50, dish: 'coffee', bites: 4, drink: true, cup: 'latte' } ], src: '일반 메뉴(카페 라떼)' },
  intelli:   { kind: 'cafe',   line: '오늘의 한 잔', items: [ { id: 'espresso', name: '얼터네이트 에스프레소', price: 50, dish: 'coffee', bites: 3, drink: true, cup: 'latte' }, { id: 'financier', name: '휘낭시에', price: 35, dish: 'financier', bites: 3, hand: true } ], src: 'https://www.sidae.com/article/2024040913285449991' },
  mk2:       { kind: 'cafe',   line: '케이크와 커피', items: [ { id: 'carrot', name: '당근 케이크', price: 50, dish: 'carrotcake', bites: 3, hand: true }, { id: 'coffee', name: '커피', price: 45, dish: 'coffee', bites: 4, drink: true, cup: 'latte' } ], src: 'https://www.elle.co.kr/article/1899255' }
};
const STYLE = {
  soup:    { palette: 'hanji', table: 0x7a5236, leg: 0x5f3f2b, seat: 0xb5546a, counter: 0x5f3f2b, top: 0x9a8a72, board: [0xf6efdc, 0x2a2018, 0x9c2b22], staff: { top: 0xf4f1ea, apron: 0x3f5a4a }, line: '맛있게 드세요', cook: 1.6 },
  chinese: { palette: 'shop',  table: 0x8a3b2a, leg: 0x3a3230, seat: 0xb5382c, counter: 0x7b3b2a, top: 0xd9b98a, board: [0xf6efdc, 0x2a2018, 0xa3261d], staff: { top: 0xf4f1ea, apron: 0xf4f1ea }, line: '나왔습니다', cook: 1.6 },
  cafe:    { palette: 'cafe',  table: 0xd9b98a, leg: 0x3a3230, seat: 0xc98a3a, counter: 0x3f5a4a, top: 0xd9b98a, board: [0x2f3f36, 0xf6efdc, 0xe9b45a], staff: { top: 0x3f5a4a, apron: 0xc98a3a }, line: '나왔습니다', cook: 1.3 },
  bakery:  { palette: 'bakery', table: 0xd9b98a, leg: 0x6b4a33, seat: 0xc98a3a, counter: 0x8a5a33, top: 0xd9b98a, board: [0xfbf3e0, 0x3b2a20, 0x8a5a33], staff: { top: 0xf4f1ea, apron: 0x8a5a33 }, line: '따뜻할 때 드세요', cook: 1.0 }
};
/* 6 × 6 방의 같은 자리 배치(영화루 · 카라멜커피 · 보글이네와 같다): 왼쪽 벽 식탁 둘, 오른쪽 식탁 하나, 오른쪽 뒤 계산대와 주방 */
const LAYOUT = () => ({
  walk: [ { x1: -2.2, x2: 0.6, z1: -1.2, z2: -0.35 }, { x1: -0.45, x2: 0.6, z1: -5.1, z2: -0.35 } ],
  seats: [
    { id: 'e1', x: -1.0, z: -2.5, h: -PI / 2, ax: -0.4, table: { x: -1.8, z: -2.5 } },
    { id: 'e2', x: -1.0, z: -4.4, h: -PI / 2, ax: -0.4, table: { x: -1.8, z: -4.4 } },
    { id: 'e3', x: 0.95, z: -2.2, h: PI / 2, ax: 0.55, table: { x: 1.75, z: -2.2 } }
  ],
  board: { x: -0.4, z: -5.95, ax: -0.2, az: -5.0 }
});
const opened = [];
Object.keys(MENU).forEach(sid => {
  const id = 'rs-' + sid, I = D.interiors[id], M = MENU[sid], S = STYLE[M.kind]; if (!I) return;
  const L = LAYOUT();
  Object.assign(I, { kind: 'shop', selfServe: false, eatery: M.kind, palette: S.palette, noSide: true, walk: L.walk, seats: L.seats, board: L.board,
    staff: { home: { x: 1.75, z: -4.6, h: PI / 2 }, kitchen: { x: 1.75, z: -5.35 }, aisle: { x: 0.15, z: -4.95 }, cookSec: S.cook, speed: 1.5, serveLine: S.line, top: S.staff.top, apron: S.staff.apron } });
  const p = D.partners[id] = D.partners[id] || { collab: false, real: true };
  p.menu = M.items.map(it => Object.assign({}, it)); p.menuSrc = M.src; p.menuAsOf = '2026-12-12';
  if (D.placeRules) D.placeRules[id] = { open: true, in: '길 쪽 문', need: '주문은 자리에 앉은 뒤', pay: '차림표에서 고르는 순간 한 번(게임 엽전)', get: '사장님이 가져다주면 먹기', quit: '주문 전 퇴장은 차감 없음', out: '들어온 문 앞', resume: '먹던 중이면 가게 안, 남은 양 그대로' };
  opened.push(id);
});

/* ---------- 가구: 식탁 · 의자, 계산대와 주방 문, 벽 차림표와 간판 ---------- */
const furnish = HG.interior.furnish;
opened.forEach(id => {
  furnish[id] = function (zn, gz, I, g, name) {
    const ox = I.origin.x, oz = I.origin.z, M = MENU[I.realShop], S = STYLE[M.kind], round = M.kind === 'cafe' || M.kind === 'bakery';
    I.seats.forEach(s => {
      const f = s.table.x > s.x ? 1 : -1, tx = ox + s.table.x, tz = oz + s.table.z, sx = ox + s.x, sz = oz + s.z;
      if (round) { cyl(zn, tx, .57, tz, .44, .04, S.table, 16); cyl(zn, tx, 0, tz, .05, .57, S.leg, 8); cyl(zn, tx, 0, tz, .24, .03, S.leg, 12); cyl(zn, sx, .3, sz, .19, .05, S.seat, 12); }
      else { box(zn, tx, .54, tz, .86, .06, .86, S.table); [[-.36, -.36], [.36, -.36], [-.36, .36], [.36, .36]].forEach(q => box(zn, tx + q[0], 0, tz + q[1], .06, .54, .06, S.leg)); box(zn, sx, .28, sz, .4, .06, .4, S.leg); box(zn, sx, .34, sz, .34, .03, .34, S.seat); }
      box(zn, sx - f * .19, .34, sz, .04, .4, .36, S.leg);
      [[-.15, -.15], [.15, -.15], [-.15, .15], [.15, .15]].forEach(q => box(zn, sx + q[0], 0, sz + q[1], .04, .3, .04, S.leg));
      box(zn, ox + f * 2.72, 0, tz, .46, .36, 1.3, S.counter);
      box(zn, tx, 2.75, tz, .012, .45, .012, 0x3a3230); ball(gz, tx, 2.42, tz, .13, .13, .13, 0xffe7a8);
    });
    /* 계산대(사장님 자리)와 주방 문 */
    box(zn, ox + 2.5, 0, oz - 4.6, .8, .82, 1.7, S.counter); box(zn, ox + 2.5, .82, oz - 4.6, .86, .05, 1.76, S.top);
    if (M.kind === 'cafe') { box(zn, ox + 2.62, .87, oz - 5.25, .34, .34, .36, 0xb9bcc0); box(zn, ox + 2.46, .93, oz - 5.25, .06, .1, .2, 0x3a3230); }
    else if (M.kind === 'bakery') { [-4.2, -4.4, -4.85, -5.05].forEach((z, i) => ball(zn, ox + 2.42, .92, oz + z, .07, .045, .06, [0xb5762f, 0xd9a04e, 0xc98a3a, 0xcf9440][i])); box(zn, ox + 2.62, .87, oz - 5.3, .34, .5, .4, 0x4a4f57); box(gz, ox + 2.44, .97, oz - 5.3, .02, .22, .28, 0xffb45a); }
    else { [-4.2, -5.0].forEach(z => { cyl(zn, ox + 2.5, .87, oz + z, .2, .14, 0x2b2622, 12, .8); cyl(zn, ox + 2.5, 1.01, oz + z, .21, .03, 0x3a3230, 12); }); }
    box(zn, ox + 2.62, .87, oz - 3.95, .3, .2, .3, 0x4a4f57);
    box(zn, ox + 1.75, 0, oz - 5.99, 1.1, 2.0, .08, S.counter);
    /* 손글씨 차림표: 메뉴 이름만(값은 누르면 화면 아래에) */
    box(zn, ox + I.board.x, 1.42, oz - 5.97, 2.12, 1.2, .05, S.counter);
    const P = D.partners[I.partner];
    const board = W.sign(g, '차림표', ox + I.board.x, 2.02, oz - 5.93, 'S', { w: 2.0, h: 1.08, bg: S.board[0], fg: S.board[1], titleFg: S.board[2], lines: [M.line].concat(P.menu.map(m => m.name)), font: 'Gaegu,"Nanum Pen Script"' });
    const sg = (D.realMap.shops.find(o => o.id === I.realShop) || {}).sign || [0x3b2a20, 0xf1d9a0];
    W.sign(g, name, ox + I.board.x, 2.88, oz - 5.94, 'S', { w: Math.min(3.0, .7 + name.length * .2), h: .4, bg: sg[0], fg: sg[1], border: true });
    W.sign(g, '게임 속 가게 · 실제 매장 모습과 메뉴판은 달라요', ox + 1.6, 2.5, oz - 5.94, 'S', { w: 1.5, h: .22, bg: 0xf8f2e7, fg: 0x353a38 });
    cyl(zn, ox - 2.6, 0, oz - 5.5, .2, .36, 0x9c6b4a, 10, 1.15); ball(zn, ox - 2.6, .75, oz - 5.5, .3, .44, .3, C.leafD);
    return { board };
  };
});

/* ---------- 음식 모양(자체 그림) ---------- */
const dish = HG.interior.dish, lam = W.lam;
const noodleBowl = (soupC, noodleC, tops) => function () {
  const g = new THREE.Group(); K.bowl(g);
  const soup = part(g, W.uCyl, soupC, 0, .086, 0, .15, .012, .15), top = new THREE.Group(); g.add(top);
  [[0, .05], [.05, .04], [-.04, .045], [.02, .035]].forEach((a, i) => { const m = new THREE.Mesh(K.ringG, lam(noodleC)); m.position.set(a[0], .094, (i - 1.5) * .035); m.scale.setScalar(a[1]); m.rotation.set(PI / 2, 0, i); top.add(m); });
  const tp = tops.map((t, i) => part(top, t[4] ? W.uSphLo : W.uBox, t[3], t[0], .1, t[1], t[2], t[4] ? .014 : .006, t[4] ? t[2] : .012));
  const st = K.sticks(g), steam = K.steamPuffs(g);
  return { g, steam, sticks: st, set(mix, left, max) { const f = left / max; soup.position.y = .06 + .026 * f; soup.scale.set(.11 + .04 * f, .012, .11 + .04 * f); top.visible = left > 0; top.position.y = -.026 * (1 - f); tp.forEach((m, i) => { m.visible = i < Math.ceil(tp.length * f); }); } };
};
dish.guksu = noodleBowl(0xe9dcb8, 0xf6f0e0, [[.06, .03, .045, 0xe0b23a], [-.05, -.04, .045, 0x5c9a47], [.0, .07, .04, 0x2b2320], [-.07, .04, .035, 0xe07b39]]);   // 잔치국수: 맑은 멸치국물, 지단 · 호박 · 김 · 당근
dish.perilla = noodleBowl(0xd9cfb8, 0xf1e6c8, [[.05, .04, .04, 0x8a7a5a, 1], [-.05, -.03, .045, 0x5c9a47], [.0, -.06, .035, 0x8a7a5a, 1]]);               // 들깨칼국수: 뽀얀 들깨 국물
dish.memil = noodleBowl(0x6b4a33, 0x8a7a66, [[.05, .03, .04, 0x5c9a47], [-.04, -.04, .04, 0xf4ecd8, 1], [.0, .06, .035, 0x2b2320]]);                         // 메밀국수: 진한 장국에 메밀면
dish.manduguk = noodleBowl(0xf1e6c8, 0xf4f1ea, [[.06, .03, .05, 0xf4f1ea, 1], [-.05, .03, .05, 0xf4f1ea, 1], [.0, -.06, .05, 0xf4f1ea, 1], [-.06, -.05, .04, 0x5c9a47], [.07, -.04, .035, 0xe0b23a]]);   // 만둣국
const platePieces = (pieces, base, sauce) => function () {
  const g = new THREE.Group(); part(g, W.uCyl, base || 0xf4f1ea, 0, .008, 0, .18, .016, .18); part(g, W.uCyl, 0xe6dfcf, 0, .017, 0, .15, .004, .15);
  const ps = pieces.map((a, i) => { const m = part(g, W.uSphLo, a[3], a[0], a[4] || .036, a[1], a[2], a[5] || .024, a[2] * 1.2); m.rotation.y = i * .9; return m; });
  const sc = sauce ? [part(g, W.uSphLo, sauce, .0, .05, .0, .06, .01, .05)] : [];
  const st = K.sticks(g), steam = K.steamPuffs(g);
  return { g, steam, sticks: st, set(mix, left, max) { const n = Math.ceil(ps.length * left / max); ps.forEach((m, i) => { m.visible = i < n; }); sc.forEach(m => { m.visible = left > 0; }); } };
};
dish.mandu = platePieces([[0, 0, .05, 0xf4f1ea], [.07, .03, .05, 0xf4f1ea], [-.07, .02, .05, 0xf4f1ea], [.02, -.07, .05, 0xf4f1ea], [-.03, .07, .05, 0xf4f1ea], [.07, -.05, .045, 0xf4f1ea]]);   // 찐만두
dish.jeon = function () {   // 바지락전: 둥근 전 하나를 네 조각으로
  const g = new THREE.Group(); part(g, W.uCyl, 0xf4f1ea, 0, .008, 0, .19, .016, .19);
  const pcs = [[.045, .045], [-.045, .045], [.045, -.045], [-.045, -.045]].map(a => { const m = part(g, W.uCyl, 0xd9a85a, a[0], .02, a[1], .072, .016, .072); part(m, W.uSphLo, 0x5c9a47, .2, 1, .1, .25, .4, .15); return m; });
  const st = K.sticks(g), steam = K.steamPuffs(g);
  return { g, steam, sticks: st, set(mix, left, max) { const n = Math.ceil(4 * left / max); pcs.forEach((m, i) => { m.visible = i < n; }); } };
};
dish.katsu = function () {   // 치킨남방정식: 밥 한 공기 · 튀긴 닭 · 흰 소스
  const g = new THREE.Group(); part(g, W.uBox, 0x3b2a20, 0, .008, 0, .42, .016, .3);
  const rice = part(g, W.uSphLo, 0xf8f4ea, -.13, .045, .05, .07, .045, .07);
  const ck = [[.03, -.02], [.1, -.02], [.065, .06], [.13, .06]].map((a, i) => { const m = part(g, W.uSphLo, 0xd9963a, a[0], .04, a[1], .05, .025, .04); m.rotation.y = i; return m; });
  const sc = part(g, W.uSphLo, 0xfff6e6, .08, .06, .02, .06, .012, .05), soup = part(g, W.uCyl, 0x8a5a33, -.13, .03, -.08, .05, .03, .05);
  const st = K.sticks(g), steam = K.steamPuffs(g);
  return { g, steam, sticks: st, set(mix, left, max) { const n = Math.ceil(4 * left / max); ck.forEach((m, i) => { m.visible = i < n; }); sc.visible = left > 1; rice.scale.set(.07 * Math.max(.3, left / max), .045 * Math.max(.3, left / max), .07 * Math.max(.3, left / max)); soup.visible = left > 0; } };
};
dish.coffee = function () {   // 머그잔 커피(크림 없음)
  const g = new THREE.Group(); part(g, W.uCyl, 0xf4f1ea, 0, .006, 0, .11, .012, .11);
  const cup = new THREE.Mesh(K.taper, lam(0xf4f1ea)); cup.scale.set(.07, .1, .07); cup.position.y = .062; g.add(cup);
  const coffee = part(g, W.uCyl, 0xb98250, 0, .1, 0, .062, .01, .062), art = part(g, W.uSphLo, 0xf3e2c0, 0, .108, 0, .03, .004, .03);
  const st = new THREE.Group(), steam = K.steamPuffs(g); g.add(st);
  const d = { g, steam, sticks: st, up: false, f: 1, left: 1, set(mix, left, max) { d.f = left / max; d.left = left; d.show(); },
    show() { const u = d.up; cup.visible = !u; coffee.visible = art.visible = !u && d.left > 0; coffee.position.y = .05 + .05 * d.f; art.position.y = coffee.position.y + .008; art.visible = art.visible && d.f > .7; },
    lift(on) { if (on === d.up) return; d.up = on; d.show(); } };
  return d;
};
dish.cornbread = K.breadPlate([0xe8b54a, 0xf6d36a], [.065, .04, .055]);    // 콘브레드
dish.croquette = K.breadPlate([0xc98a2e, 0xe0a848], [.07, .032, .045]);    // 고로케
dish.financier = K.breadPlate([0xc98a4a, 0xe0b070], [.055, .022, .035]);   // 휘낭시에
dish.carrotcake = K.breadPlate([0xc97a3a, 0xfaf3e6], [.06, .05, .05]);     // 당근 케이크(위에 크림)
HG.eatery = { ids: opened, menu: MENU };
})();
