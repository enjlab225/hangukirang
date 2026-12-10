/* 한국이랑 · 실측 지도 실제 가게 안 구경하기(2026-12-10 대표 요청: 출입구의 상품 · 쿠폰 창 대신 가게 안에 들어가 구경)
   - data.realMap.shops의 가게마다 실내 한 칸을 더한다(data.interiors에 'rs-가게id'). 문 · 나가기 · 걷기 · 카메라는 game.js 실내 방식 그대로
   - 가게 위치 · 이름은 realMap.shops를 그대로 읽는다(위치를 고치면 문도 따라간다). 이미 실내가 있는 가게(카멜커피 · 살로몬 등)는 건드리지 않는다
   - 안은 모두 게임 디자인(실제 매장 사진 · 로고 · 메뉴판 · 인테리어를 본뜨지 않음). 사고팔기 · 값 · 쿠폰 없음. 둘러보고 눌러 보는 구경만
   - 대표 상품 데이터(shopgoods.js)와 제휴 설정(affiliate.js)은 그대로 두고, 혜택 모음 페이지(benefits.html)에서만 쓴다
   game.js보다 먼저 읽어야 한다(실내 목록을 game.js가 처음에 한 번 읽는다) */
(function () {
'use strict';
if (!window.THREE || !window.HG || !HG.data || !HG.world || !HG.interior) return;
const D = HG.data, W = HG.world, C = W.C, R = D.realMap;
if (!R || !R.on || !R.shops) return;
const box = W.box, cyl = W.cyl, ball = W.ball, PI = Math.PI;

/* 가게 종류: 아는 가게는 직접, 새로 더해진 가게는 이름으로 짐작한다 */
const KIND = { tosok: 'soup', yeonghwa: 'chinese', hyoja: 'bakery', daeo: 'books', daiso: 'store', oliveyoung: 'beauty', adidas: 'shoes' };
function kindOf(o) {
  if (KIND[o.id]) return KIND[o.id];
  const n = o.name || '';
  if (/커피|카페|다방/.test(n)) return 'cafe';
  if (/빵|베이커리|제과/.test(n)) return 'bakery';
  if (/서점|책방|문고|책/.test(n)) return 'books';
  if (/반점|루$|중국|짜장/.test(n)) return 'chinese';
  if (/식당|국밥|삼계|탕|면|밥|집$/.test(n)) return 'soup';
  if (/올리브영|화장품|뷰티/.test(n)) return 'beauty';
  if (/아디다스|나이키|러닝|운동화|신발/.test(n)) return 'shoes';
  return 'store';
}
const PAL = { soup: 'hanji', chinese: 'shop', bakery: 'bakery', books: 'hanji', store: 'store', beauty: 'store', cafe: 'cafe', shoes: 'trail' };
const LINE = {
  soup: '뚝배기 식당 구경', chinese: '중국집 구경', bakery: '빵집 구경', books: '옛 책방 구경', store: '생활용품 가게 구경', beauty: '화장품 가게 구경', cafe: '카페 구경', shoes: '운동화 가게 구경'
};

/* 가게 앞면 기준(town21.js facade와 같은 약속): u 가로, d 안쪽 + / 바깥 - */
function front(o) {
  const F = o.face, at = (u, d) => F === 'E' ? { x: o.x - d, z: o.z + u } : F === 'W' ? { x: o.x + d, z: o.z - u } : F === 'N' ? { x: o.x - u, z: o.z + d } : { x: o.x + u, z: o.z - d };
  const ah = F === 'E' ? -PI / 2 : F === 'W' ? PI / 2 : F === 'N' ? 0 : PI;
  return { door: at(-o.w * .26, .1), stand: at(-o.w * .26, -1.0), ah, exitH: ah + PI };
}

/* 실내 자리: 다른 실내(z 300~1500)와 떨어진 줄에 6칸 방을 나란히 */
const ROOM = { w: 6, d: 6 }, DOORX = -1.6;
const WALK = {
  /* 가운데에 진열대 두 줄: 앞 · 뒤 통로와 세 줄 사잇길 */
  store: [ { x1: -2.25, x2: 2.25, z1: -1.7, z2: -0.35 }, { x1: -2.25, x2: 2.25, z1: -4.9, z2: -4.05 }, { x1: -2.25, x2: -1.5, z1: -4.9, z2: -0.35 }, { x1: -.35, x2: .35, z1: -4.9, z2: -0.35 }, { x1: 1.5, x2: 2.25, z1: -4.9, z2: -0.35 } ],
  wide: [ { x1: -1.75, x2: 1.95, z1: -4.9, z2: -0.35 }, { x1: -2.0, x2: -1.2, z1: -1.0, z2: -0.35 } ]
};
WALK.beauty = WALK.store; WALK.shoes = WALK.store;
const made = [];
let n = 0;
R.shops.forEach(o => {
  if (!o || !o.id || D.interiors[o.id] || D.interiors['rs-' + o.id]) return;
  const id = 'rs-' + o.id, k = kindOf(o), f = front(o);
  D.partners[id] = { collab: false, real: true, signName: o.name };
  D.interiors[id] = {
    partner: id, kind: 'look', look: k, realShop: o.id, palette: PAL[k], noSide: true, selfServe: true,
    origin: { x: -60 + n * 14, z: 1800 }, size: { w: ROOM.w, d: ROOM.d }, doorX: DOORX,
    street: { x: f.door.x, z: f.door.z, ax: f.stand.x, az: f.stand.z, ah: f.ah, exitH: f.exitH },
    walk: (WALK[k] || WALK.wide).map(r => Object.assign({}, r)), seats: []
  };
  made.push(id); n++;
});
if (!made.length) return;
/* 지도 검색 설명: '겉모습과 간판만'이던 말을 바꾼다 */
D.places.forEach(p => { if (!D.interiors['rs-' + p.id] || typeof p.desc !== 'string') return; const i = p.desc.indexOf('게임에서는'); p.desc = (i >= 0 ? p.desc.slice(0, i) : p.desc + ' ') + '게임에서는 문을 열고 들어가 가게 안을 구경할 수 있어요(게임 속 그림이라 실제 매장과 달라요).'; });

/* ================= 가구(모두 게임 디자인) ================= */
const lamp = (zn, gz, x, z, col) => { box(zn, x, 2.75, z, .012, .45, .012, 0x3a3230); cyl(zn, x, 2.52, z, .2, .2, col || 0xe9dcc0, 12, .55); ball(gz, x, 2.5, z, .1, .1, .1, 0xffe7a8); };
const SPINE = [0x7b2d22, 0x2f4b6e, 0x3f6b4f, 0xc9a24a, 0x5f3f2b, 0xd9cdb4, 0x8a5a33, 0x3a3f47, 0xa3261d];
const TOY = [0xd9482f, 0xe2b33c, 0x5f7d5a, 0x8fbfe8, 0xf29ab5, 0xf4f1ea, 0x2f6f86, 0xe0892f];
const PASTEL = [0xf4c9c9, 0xe9e1f2, 0xcfe6d8, 0xf8f2e7, 0xf6d9a8, 0xd8e6f2, 0xf2d4e0, 0x9fc3a8];
/* 벽 선반 한 칸: 가로 len, 높이 단 셋, 물건은 색 상자 · 병 */
function wallShelf(zn, x, z, len, axis, cols, shape) {
  const along = axis === 'x', wid = .42;
  const put = (u, y, sx, sy, sz, c) => along ? box(zn, x + u, y, z, sx, sy, sz, c) : box(zn, x, y, z + u, sz, sy, sx, c);
  put(0, 0, len, .12, wid, 0xd9d2c4);
  [.55, 1.05, 1.55].forEach(y => put(0, y, len, .04, wid, 0xefe9de));
  put(-len / 2 + .03, 0, .05, 2.0, wid, 0xcfc7b5); put(len / 2 - .03, 0, .05, 2.0, wid, 0xcfc7b5);
  [.12, .59, 1.09, 1.59].forEach((y, r) => { for (let u = -len / 2 + .16, i = 0; u < len / 2 - .1; u += .17, i++) {
    const c = cols[(i * 3 + r * 5) % cols.length];
    if (shape === 'bottle' && i % 2) { const p = along ? { x: x + u, z } : { x, z: z + u }; cyl(zn, p.x, y, p.z, .045, .26 - (i % 3) * .04, c, 8); }
    else put(u, y, .13, .22 - (i % 3) * .04, .16, c);
  } });
}
function bookcase(zn, x, z, len, axis) {
  const along = axis === 'x', put = (u, y, sx, sy, sz, c) => along ? box(zn, x + u, y, z, sx, sy, sz, c) : box(zn, x, y, z + u, sz, sy, sx, c);
  put(0, 0, len, 2.3, .06, 0x5f3f2b);
  [0, .55, 1.1, 1.65, 2.2].forEach(y => put(0, y, len, .04, .36, 0x6b4a33));
  put(-len / 2, 0, .06, 2.3, .36, 0x5f3f2b); put(len / 2, 0, .06, 2.3, .36, 0x5f3f2b);
  [.04, .59, 1.14, 1.69].forEach((y, r) => { let u = -len / 2 + .08, i = r * 7; while (u < len / 2 - .1) { const t = .045 + (i % 4) * .012, h = .34 + (i % 5) * .03; put(u + t / 2, y, t, h, .26, SPINE[i % SPINE.length]); u += t + .006; i++; } });
}
function counter(zn, x, z, len, axis, top, body) {
  if (axis === 'x') { box(zn, x, 0, z, len, .88, .6, body); box(zn, x, .88, z, len + .06, .05, .66, top); }
  else { box(zn, x, 0, z, .6, .88, len, body); box(zn, x, .88, z, .66, .05, len + .06, top); }
}
function tableSet(zn, x, z, round, col, chairCol) {
  if (round) { cyl(zn, x, .7, z, .5, .04, col, 18); cyl(zn, x, 0, z, .05, .7, 0x3a3230, 8); }
  else { box(zn, x, .7, z, .8, .04, .7, col); [[-.33, -.28], [.33, -.28], [-.33, .28], [.33, .28]].forEach(p => box(zn, x + p[0], 0, z + p[1], .05, .7, .05, 0x3a3230)); }
  [-1, 1].forEach(s => { box(zn, x, .42, z + s * .62, .38, .05, .34, chairCol); box(zn, x, 0, z + s * .62, .3, .42, .26, 0x3a3230); });
}
/* 가게 대표 상품(shopgoods.js의 look: 손바닥만 한 자체 모형, 로고 · 사진 없음)을 가게 안 진열대 맨 위 칸에 */
const GD = window.HG.goods;
const WORD = { pack: '핫팩', sock: '수면 양말', roll: '넥워머', glove: '장갑', cup: '보온 머그', bottle: '보온병', box: '간식', dropper: '세럼', tube: '크림', jar: '수분크림', stick: '립 에센스', pump: '로션' };
function product(zn, x, y, z, look) {
  const s = look.shape, c = look.c;
  if (s === 'pack') { box(zn, x, y, z, .05, .26, .2, c); box(zn, x - .03, y + .08, z, .01, .08, .12, 0xfff6e6); }
  else if (s === 'sock') { box(zn, x, y, z, .06, .24, .08, c); box(zn, x, y, z + .04, .06, .07, .14, c); }
  else if (s === 'roll') { cyl(zn, x, y, z, .1, .14, c, 12); }
  else if (s === 'glove') { box(zn, x, y, z, .05, .18, .14, c); box(zn, x, y + .06, z + .09, .05, .08, .05, c); }
  else if (s === 'cup') { cyl(zn, x, y, z, .07, .2, c, 12); cyl(zn, x, y + .2, z, .072, .03, 0x3a3f47, 12); }
  else if (s === 'bottle') { cyl(zn, x, y, z, .06, .26, c, 12); cyl(zn, x, y + .26, z, .045, .05, 0x3a3f47, 12); }
  else if (s === 'dropper') { cyl(zn, x, y, z, .045, .13, c, 10); cyl(zn, x, y + .13, z, .03, .03, 0xf4f1ea, 10); ball(zn, x, y + .19, z, .03, .04, .03, 0x3a3f47); }
  else if (s === 'tube') { box(zn, x, y, z, .05, .22, .07, c); box(zn, x, y - .0, z, .045, .05, .05, 0x6b7680); }
  else if (s === 'jar') { cyl(zn, x, y, z, .08, .09, c, 14); cyl(zn, x, y + .09, z, .082, .04, 0xf4f1ea, 14); }
  else if (s === 'stick') { [-.04, 0, .04].forEach(o => cyl(zn, x, y, z + o, .018, .14, c, 8)); }
  else if (s === 'pump') { cyl(zn, x, y, z, .07, .26, c, 12); cyl(zn, x, y + .26, z, .02, .06, 0x6b7680, 8); }
  else box(zn, x, y, z, .12, .22, .18, c);
}
/* 가운데 진열대(x ±0.93) 꼭대기 판에 대표 상품을 반씩: 각 상품을 같은 모양 셋씩 쌓아 진열한 느낌 */
function featured(zn, g, I, sid) {
  const sh = GD && GD.shops && GD.shops[sid]; if (!sh || sh.kind !== 'goods') return null;
  const ox = I.origin.x, oz = I.origin.z, items = sh.items.filter(it => it.look), half = Math.ceil(items.length / 2);
  [-.93, .93].forEach(x => box(zn, ox + x, 1.4, oz - 2.85, .74, .04, 2.04, 0xfffaf0));
  items.forEach((it, i) => { const x = ox + (i < half ? -.93 : .93), k = i % half, z = oz - 3.6 + k * (1.5 / Math.max(1, half - 1));
    [-.2, 0, .2].forEach(dx => product(zn, x + dx, 1.44, z, it.look)); });
  const words = []; items.forEach(it => { const w = it.look.shape === 'pack' && sh.name.indexOf('올리브영') >= 0 ? '마스크팩' : WORD[it.look.shape]; if (w && words.indexOf(w) < 0) words.push(w); });
  W.sign(g, '겨울 인기 상품 · 게임 속 모형', ox, 1.95, oz - 1.82, 'S', { w: 1.9, h: .22, bg: 0xf8f2e7, fg: 0x353a38 });
  return words;
}
const sign = (g, text, x, y, z, face, w, h, bg, fg, border) => W.sign(g, text, x, y, z, face, { w, h, bg, fg, border: !!border });

const furnish = HG.interior.furnish;
const PLAN = {
  /* 뚝배기 식당: 왼쪽 벽 식탁 셋, 오른쪽 벽 끓는 뚝배기 주방대, 뒷벽 항아리 선반 */
  soup(zn, gz, I, g) {
    const ox = I.origin.x, oz = I.origin.z;
    [-1.7, -3.1, -4.5].forEach(z => { box(zn, ox - 2.45, .68, oz + z, .8, .05, 1.0, 0x8a6a45); box(zn, ox - 2.45, 0, oz + z, .12, .68, .12, 0x3a3230);
      box(zn, ox - 1.85, .4, oz + z, .36, .05, .36, 0x7b3b2a); box(zn, ox - 1.85, 0, oz + z, .28, .4, .28, 0x3a3230);
      box(zn, ox - 2.86, 0, oz + z, .2, .45, 1.0, 0x6b4a33);
      [-.2, .2].forEach(dz => { cyl(zn, ox - 2.4, .73, oz + z + dz, .12, .11, 0x3b2a20, 12); ball(zn, ox - 2.4, .82, oz + z + dz, .08, .04, .08, 0xf1e6cf); });
      lamp(zn, gz, ox - 2.45, oz + z, 0xf1e6cf); });
    counter(zn, ox + 2.55, oz - 3.1, 3.4, 'z', 0x9c8a70, 0x5f3f2b);
    for (let i = 0; i < 5; i++) { const z = oz - 1.8 - i * .65; cyl(zn, ox + 2.55, .93, oz + 0 + (z - oz), .16, .14, 0x2a2018, 12); ball(zn, ox + 2.55, 1.07, z, .12, .05, .12, 0xf6efdc); ball(gz, ox + 2.55, 1.16, z, .05, .08, .05, 0xffffff); }
    box(zn, ox + 2.85, 1.2, oz - 3.1, .1, 1.0, 3.2, 0x6b4a33);
    for (let i = 0; i < 6; i++) { cyl(zn, ox - 2.2 + i * .9, 0, oz - 5.6, .24, .55, 0x5a3a26, 12, .8); cyl(zn, ox - 2.2 + i * .9, .55, oz - 5.6, .2, .06, 0x3b2a20, 12); }
    box(zn, ox, 1.3, oz - 5.9, 5.6, .05, .3, 0x6b4a33);
    for (let i = 0; i < 9; i++) cyl(zn, ox - 2.4 + i * .6, 1.35, oz - 5.85, .07, .28, [0xb0783a, 0x7b3b2a, 0xd9b98a][i % 3], 10);
    return [ { key: 'pot', label: '끓는 뚝배기', x: 2.55, z: -3.1, ax: 1.85, az: -3.1, ah: PI / 2, text: '뚝배기에서 김이 올라와요. 게임 속 구경이라 주문이나 값은 없어요.' },
             { key: 'jar', label: '항아리 선반', x: 0, z: -5.6, ax: 0, az: -4.7, ah: PI, text: '뒷벽에 장독과 병이 줄지어 있어요. 모두 게임 속 그림이에요.' } ];
  },
  /* 중국집: 둥근 식탁 둘, 뒷벽 주방 창, 붉은 등 */
  chinese(zn, gz, I, g) {
    const ox = I.origin.x, oz = I.origin.z;
    [-1.9, -3.9].forEach(z => { tableSet(zn, ox - 2.2, oz + z, true, 0x8a3b2a, 0xb5382c); lamp(zn, gz, ox - 2.2, oz + z, 0xc8322a); });
    box(zn, ox + 1.2, 1.0, oz - 5.95, 2.4, 1.0, .06, 0x2a1d17); box(gz, ox + 1.2, 1.1, oz - 5.9, 2.2, .8, .02, 0xffd9a0);
    counter(zn, ox + 1.2, oz - 5.55, 2.6, 'x', 0xd9b98a, 0x7b3b2a);
    [0.4, 1.2, 2.0].forEach(x => { cyl(zn, ox + x, .93, oz - 5.55, .17, .07, 0x2a2d31, 14); });
    for (let i = 0; i < 5; i++) box(zn, ox + .4 + i * .4, 1.72, oz - 5.9, .36, .42, .02, i % 2 ? 0xc8322a : 0x9c2b22);
    sign(g, '福', ox - 2.96, 2.0, oz - 1.0, 'E', .5, .5, 0xc8322a, 0xf6d98a, true);
    box(zn, ox + 2.7, 0, oz - 2.6, .5, .82, 1.6, 0x7b3b2a); box(zn, ox + 2.7, .82, oz - 2.6, .56, .05, 1.66, 0xd9b98a);
    return [ { key: 'kitchen', label: '주방 창', x: 1.2, z: -5.6, ax: 1.2, az: -4.7, ah: PI, text: '주방 창 너머로 웍 소리가 들리는 것 같아요. 게임 속 구경이라 주문이나 값은 없어요.' },
             { key: 'table', label: '둥근 식탁', x: -2.2, z: -2.9, ax: -1.4, az: -2.9, ah: -PI / 2, text: '붉은 의자와 둥근 식탁. 옛 동네 중국집 분위기를 게임으로 그렸어요.' } ];
  },
  /* 빵집: 오른쪽 벽 유리 진열장, 뒷벽 빵 선반, 왼쪽 계산대 */
  bakery(zn, gz, I, g) {
    const ox = I.origin.x, oz = I.origin.z, BR = [0xc98a4a, 0xb07a3c, 0xe0b070, 0x9a5a2a, 0xd9a060];
    box(zn, ox + 2.5, 0, oz - 3.0, .7, .9, 3.4, 0x8a5a33); box(zn, ox + 2.5, .9, oz - 3.0, .7, .5, 3.4, C.glass);
    for (let i = 0; i < 10; i++) ball(zn, ox + 2.38 + (i % 2) * .22, .98, oz - 1.6 - i * .3, .1, .06, .09, BR[i % 5]);
    box(zn, ox, 0, oz - 5.7, 5.2, .1, .5, 0x8a5a33);
    [.5, 1.0, 1.5].forEach((y, r) => { box(zn, ox, y, oz - 5.7, 5.2, .04, .5, 0xd9b98a); for (let i = 0; i < 12; i++) ball(zn, ox - 2.3 + i * .42, y + .05, oz - 5.7, .14, .08, .12, BR[(i + r) % 5]); });
    counter(zn, ox - 2.5, oz - 3.6, 1.8, 'z', 0xf2e3c2, 0x8a5a33);
    box(zn, ox - 2.5, .93, oz - 3.2, .3, .2, .3, 0x4a4f57);
    [-1.5, 0, 1.5].forEach(x => lamp(zn, gz, ox + x, oz - 3.0, 0xfbf3e0));
    return [ { key: 'case', label: '빵 진열장', x: 2.5, z: -3.0, ax: 1.75, az: -3.0, ah: PI / 2, text: '갓 구운 빵이 줄지어 있어요(게임 속 그림). 사고파는 건 없고 구경만 해요.' },
             { key: 'shelf', label: '빵 선반', x: 0, z: -5.7, ax: 0, az: -4.7, ah: PI, text: '뒷벽 선반에 동그란 빵이 가득해요. 실제 메뉴 · 값과는 관계없어요.' } ];
  },
  /* 옛 책방: 세 벽 책장, 가운데 낮은 책 더미와 작은 책상 */
  books(zn, gz, I, g) {
    const ox = I.origin.x, oz = I.origin.z;
    bookcase(zn, ox, oz - 5.8, 5.6, 'x'); bookcase(zn, ox - 2.8, oz - 3.2, 4.6, 'z'); bookcase(zn, ox + 2.8, oz - 3.2, 4.6, 'z');
    box(zn, ox + 1.2, .72, oz - 1.4, 1.0, .05, .6, 0x6b4a33); [[-.45, -.25], [.45, -.25], [-.45, .25], [.45, .25]].forEach(p => box(zn, ox + 1.2 + p[0], 0, oz - 1.4 + p[1], .05, .72, .05, 0x5f3f2b));
    for (let i = 0; i < 4; i++) box(zn, ox + 1.0, .77 + i * .06, oz - 1.4, .3, .055, .22, SPINE[i + 2]);
    [[-.8, -4.6], [.9, -4.6]].forEach((q, j) => { for (let i = 0; i < 5 + j; i++) box(zn, ox + q[0], i * .08, oz + q[1], .34, .07, .26, SPINE[(i + j) % SPINE.length]); });
    [-1.2, 1.2].forEach(x => lamp(zn, gz, ox + x, oz - 3.0, 0xf1e6cf));
    return [ { key: 'case', label: '책장', x: 0, z: -5.8, ax: 0, az: -4.8, ah: PI, text: '빛바랜 책등이 빼곡해요. 옛 책방 느낌을 게임으로 그렸어요(실제 책 목록이 아니에요).' },
             { key: 'desk', label: '작은 책상', x: 1.2, z: -1.4, ax: .4, az: -1.4, ah: PI / 2, text: '책을 쌓아 둔 작은 책상. 잠시 쉬어 가며 구경해요.' } ];
  },
  /* 생활용품 · 화장품 가게: 세 벽 선반과 가운데 진열대 두 줄, 계산대 */
  store(zn, gz, I, g) { return shopPlan(zn, gz, I, g, TOY, 'box', '생활용품'); },
  beauty(zn, gz, I, g) { return shopPlan(zn, gz, I, g, PASTEL, 'bottle', '화장품'); },
  /* 운동화 가게: 세 벽 신발 선반과 가운데 신어 보는 의자 */
  shoes(zn, gz, I, g) {
    const ox = I.origin.x, oz = I.origin.z, SH = [0x23262b, 0xf4f1ea, 0x2f4b6e, 0xd9482f, 0x5f7d5a, 0xc9a24a, 0x8fbfe8];
    const shoe = (x, y, z, c, along) => { if (along) { box(zn, x, y, z, .28, .04, .1, 0xf4f1ea); box(zn, x - .02, y + .04, z, .22, .08, .1, c); } else { box(zn, x, y, z, .1, .04, .28, 0xf4f1ea); box(zn, x, y + .04, z - .02, .1, .08, .22, c); } };
    box(zn, ox, 0, oz - 5.75, 5.4, 2.2, .1, 0x3a3f47);
    [.5, .9, 1.3, 1.7].forEach((y, r) => { box(zn, ox, y, oz - 5.6, 5.2, .03, .3, 0xd9d2c4); for (let i = 0; i < 12; i++) shoe(ox - 2.4 + i * .43, y + .03, oz - 5.6, SH[(i + r) % SH.length], true); });
    [-2.8, 2.8].forEach((x, j) => { box(zn, ox + x, 0, oz - 3.2, .1, 2.2, 4.4, 0x3a3f47); [.6, 1.1, 1.6].forEach((y, r) => { box(zn, ox + x - Math.sign(x) * .17, y, oz - 3.2, .3, .03, 4.2, 0xd9d2c4); for (let i = 0; i < 9; i++) shoe(ox + x - Math.sign(x) * .17, y + .03, oz - 5.0 + i * .45, SH[(i + r + j) % SH.length], false); }); });
    [-.93, .93].forEach(x => { box(zn, ox + x, 0, oz - 2.85, .6, .42, 1.6, 0x8a6a45); box(zn, ox + x, .42, oz - 2.85, .64, .06, 1.64, 0x4a4f57); });
    box(zn, ox + 2.7, .3, oz - 1.2, .05, 1.7, .8, 0x3a3f47); box(zn, ox + 2.67, .36, oz - 1.2, .03, 1.58, .7, C.glass);
    [-1.4, 0, 1.4].forEach(x => { box(gz, ox + x, 2.86, oz - 2.8, .86, .03, .1, 0xfff3d6); });
    return [ { key: 'wall', label: '운동화 벽', x: 0, z: -5.6, ax: 0, az: -4.6, ah: PI, text: '색색의 러닝화가 벽 가득해요(게임 속 모형, 로고 없음). 사고파는 건 없고 구경만 해요.' },
             { key: 'bench', label: '신어 보는 의자', x: -.93, z: -2.85, ax: -1.85, az: -2.85, ah: PI / 2, text: '가운데 낮은 의자에 앉아 신어 보는 자리예요. 실제 재고 · 값과는 관계없어요.' } ];
  },
  /* 카페: 창가 바, 식탁 둘, 뒷벽 커피 기계 */
  cafe(zn, gz, I, g) {
    const ox = I.origin.x, oz = I.origin.z;
    [-1.9, -3.9].forEach(z => { tableSet(zn, ox - 2.2, oz + z, true, 0x8a6a45, 0x3f5a4a); lamp(zn, gz, ox - 2.2, oz + z); });
    counter(zn, ox + 1.0, oz - 5.55, 3.4, 'x', 0xd9b98a, 0x3f5a4a);
    box(zn, ox + 1.6, .93, oz - 5.6, .6, .45, .4, 0x3a3f47); cyl(zn, ox + .6, .93, oz - 5.6, .12, .3, 0x6b4a33, 12);
    return [ { key: 'bar', label: '커피 바', x: 1.0, z: -5.55, ax: 1.0, az: -4.7, ah: PI, text: '커피 기계에서 김이 올라와요. 게임 속 구경이라 주문이나 값은 없어요.' } ];
  }
};
function shopPlan(zn, gz, I, g, cols, shape, what) {
  const ox = I.origin.x, oz = I.origin.z;
  wallShelf(zn, ox, oz - 5.7, 5.4, 'x', cols, shape);
  wallShelf(zn, ox - 2.75, oz - 3.3, 3.8, 'z', cols, shape); wallShelf(zn, ox + 2.75, oz - 3.3, 3.8, 'z', cols, shape);
  [-.93, .93].forEach(x => { box(zn, ox + x, 0, oz - 2.85, .7, .1, 2.0, 0xd9d2c4); box(zn, ox + x, .1, oz - 2.85, .08, 1.3, 2.0, 0xefe9de);
    [.1, .55, .95].forEach((y, r) => { [-1, 1].forEach(s => { box(zn, ox + x + s * .2, y, oz - 2.85, .34, .03, 2.0, 0xf4f1ea);
      for (let i = 0; i < 9; i++) { const c = cols[(i + r * 2 + (s > 0 ? 3 : 0)) % cols.length], z = oz - 3.7 + i * .21;
        if (shape === 'bottle' && i % 2) cyl(zn, ox + x + s * .2, y + .03, z, .045, .22, c, 8); else box(zn, ox + x + s * .2, y + .03, z, .14, .2 - (i % 3) * .03, .15, c); } }); }); });
  [-1.4, 0, 1.4].forEach(x => { box(zn, ox + x, 2.9, oz - 2.8, .9, .04, .14, 0xfffaf0); box(gz, ox + x, 2.86, oz - 2.8, .86, .03, .1, 0xfff3d6); });
  const words = featured(zn, g, I, I.realShop);
  const top = words ? [ { key: 'best', label: '인기 상품 진열', x: .93, z: -2.85, ax: 0, az: -2.85, ah: PI / 2, text: '진열대 맨 위에 겨울 인기 상품 모형(' + words.join(' · ') + ')이 놓여 있어요. 게임 속 모형이라 값 · 판매 · 쿠폰은 없어요.' } ] : [];
  return top.concat([ { key: 'aisle', label: '가운데 진열대', x: -.93, z: -2.85, ax: -1.85, az: -2.85, ah: PI / 2, text: '작은 ' + what + '이 빼곡한 진열대(게임 속 그림, 로고 없음). 사고파는 건 없고 구경만 해요.' },
           { key: 'wall', label: '벽 선반', x: 0, z: -5.7, ax: 0, az: -4.6, ah: PI, text: '천장까지 닿을 듯한 벽 선반. 실제 매장 진열과는 달라요.' } ]);
}

const looks = {};
made.forEach(id => {
  furnish[id] = function (zn, gz, I, g, name) {
    const o = R.shops.find(s => 'rs-' + s.id === id) || {}, sg = o.sign || [0x353a38, 0xf8f2e7], ox = I.origin.x, oz = I.origin.z;
    looks[id] = (PLAN[I.look] || PLAN.store)(zn, gz, I, g) || [];
    sign(g, name, ox, 2.62, oz - I.size.d + .03, 'S', Math.min(3.6, .8 + name.length * .3), .5, sg[0], sg[1], true);
    sign(g, '게임 속 ' + LINE[I.look] + ' · 실제 매장 모습과 달라요', ox, 2.18, oz - I.size.d + .03, 'S', 3.3, .28, 0xf8f2e7, 0x353a38);
    return {};
  };
});

/* ================= 문 · 구경 자리(game.js가 실내 문과 나가기 문을 만든 뒤) ================= */
HG.town.parts.push(function (G) {
  const things = G.things || [];
  made.forEach(id => {
    const I = G.IN[id]; if (!I) return;
    const sid = I.realShop, ox = I.origin.x, oz = I.origin.z;
    /* 겉모습 간판 누르기(town21.js)는 문과 같은 자리라 끄고, 문이 그 몫(오래된 가게 간판 찾기 미션)도 한다 */
    const old = things.find(t => t.id === 'real:' + sid); if (old) old.enabled = () => false;
    const door = things.find(t => t.id === 'shopdoor:' + id);
    if (door) { const go = door.act; door.label = '문 · ' + I.name + ' 들어가기'; door.act = function () { G.emit && G.emit('realShop', sid); return go.apply(this, arguments); }; if (door.chip) door.chip.textContent = door.label; }
    (looks[id] || []).forEach(L => G.addThing({ id: 'look:' + id + ':' + L.key, room: id, label: L.label, aria: L.label + ' 구경하기', x: ox + L.x, z: oz + L.z, ringY: .03, ringR: .45, hitY: .9, hit: [1.1, 1.8, 1.1], labelY: 2.0,
      ax: ox + L.ax, az: oz + L.az, ah: L.ah, enabled: () => true, act: () => G.hint(I.name + ' · ' + L.text, 5600) }));
  });
});
HG.shopsIn = { ids: made };
})();
