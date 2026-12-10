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
const KIND = { janchi: 'soup', gyedan: 'soup', memil: 'soup', nuha: 'soup', sonmandu: 'soup', starbucks: 'cafe', intelli: 'cafe', mk2: 'cafe', croquette: 'bakery', tosok: 'soup', yeonghwa: 'chinese', hyoja: 'bakery', daeo: 'books', daiso: 'store', oliveyoung: 'beauty', adidas: 'shoes' };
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
const PAL = { gogung: 'gallery', museum: 'gallery', craft: 'gallery', library: 'hanji', hanokhouse: 'hanji', soup: 'hanji', chinese: 'shop', bakery: 'bakery', books: 'hanji', store: 'store', beauty: 'store', cafe: 'cafe', shoes: 'trail' };
const LINE = {
  soup: '뚝배기 식당 구경', chinese: '중국집 구경', bakery: '빵집 구경', books: '옛 책방 구경', gogung: '왕실 유물 전시 관람', museum: '전시실 관람', craft: '공예 전시 관람', library: '열람실 구경', hanokhouse: '한옥 구경', store: '생활용품 가게 구경', beauty: '화장품 가게 구경', cafe: '카페 구경', shoes: '운동화 가게 구경'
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
function add(src, name, k, f, extra) {
  const id = 'rs-' + src;
  D.partners[id] = { collab: false, real: true, signName: name };
  D.interiors[id] = Object.assign({
    partner: id, kind: 'look', look: k, realShop: src, palette: PAL[k], noSide: true, selfServe: true,
    origin: { x: -60 + n * 14, z: 1800 + Math.floor(n / 12) * 14 }, size: { w: ROOM.w, d: ROOM.d }, doorX: DOORX,
    street: { x: f.door.x, z: f.door.z, ax: f.stand.x, az: f.stand.z, ah: f.ah, exitH: f.exitH },
    walk: (WALK[k] || WALK.wide).map(r => Object.assign({}, r)), seats: []
  }, extra || {});
  if (D.interiors[id].origin.x > 110) D.interiors[id].origin.x -= 168;
  made.push(id); n++;
}
/* 실내가 이미 있는 실제 장소(대림미술관 등): 실측 지도로 옮긴 겉모습 문 자리에 실내 문을 맞춘다(예전 자리 문은 지도 다시 깔기로 지워졌다) */
const moved = [];
R.shops.forEach(o => { const I = o && D.interiors[o.id]; if (!I || I.realMoved) return; const f = front(o);
  I.street = Object.assign({}, I.street, { x: f.door.x, z: f.door.z, ax: f.stand.x, az: f.stand.z, ah: f.ah, exitH: f.exitH, lean: 0 }); I.realMoved = true; moved.push(o.id); });
R.shops.forEach(o => {
  if (!o || !o.id || D.interiors[o.id] || D.interiors['rs-' + o.id]) return;
  add(o.id, o.name, kindOf(o), front(o));
});
/* 실제 장소(관람 · 문화 공간, data.realMap.links.sites): 정면 가운데 문. 관공서 · 학교 · 사람이 사는 집은 열지 않는다 */
const SITEKIND = { boan: 'museum', sarang: 'museum', parkns: 'museum', mmca: 'museum', leesang: 'hanokhouse', sangchon: 'hanokhouse', bcc: 'hanokhouse', jeongdok: 'library' };
const siteFront = o => { const F = o.face, fx = F === 'E' ? 1 : F === 'W' ? -1 : 0, fz = F === 'S' ? 1 : F === 'N' ? -1 : 0, at = k => ({ x: o.x + fx * (o.d / 2 + k), z: o.z + fz * (o.d / 2 + k) });
  const ah = F === 'E' ? -PI / 2 : F === 'W' ? PI / 2 : F === 'S' ? PI : 0; return { door: at(.1), stand: at(1.3), ah, exitH: ah + PI }; };
((R.links && R.links.sites) || []).forEach(o => { const k = SITEKIND[o.id]; if (k && typeof o.x === 'number' && !D.interiors['rs-' + o.id]) add(o.id, o.name, k, siteFront(o), { site: true }); });
/* 국립고궁박물관: 흥례문 앞마당 서쪽(town28.js가 겉모습을 짓는다, 정면 남쪽). 앞마당 원점 realMap.links.forecourt, 박물관 정면 (-47, -12.2) */
{ const FC = R.links && R.links.forecourt;
  if (FC && !D.interiors['rs-gogung']) add('gogung', '국립고궁박물관', 'gogung', { door: { x: FC.x - 47, z: FC.z - 12.1 }, stand: { x: FC.x - 47, z: FC.z - 8.6 }, ah: PI, exitH: 0 }, { site: true, fcOld: 'fc:museum' }); }
/* 서울공예박물관: 감고당길 동쪽 건물(realMap.east.museum, town21.js), 정면은 서쪽 감고당길 */
{ const M = R.east && R.east.museum, pl = D.places.find(p => p.id === 'craft');
  if (M && pl && !D.interiors['rs-craft']) { const z = pl.at ? pl.at.z : (M.z1 + M.z2) / 2; add('craft', pl.name, 'craft', { door: { x: M.x1 - .05, z }, stand: { x: M.x1 - .9, z }, ah: PI / 2, exitH: -PI / 2 }, { site: true }); } }
if (!made.length) return;
/* 지도 검색 설명: '겉모습과 간판만'이던 말을 바꾼다 */
D.places.forEach(p => { const I = D.interiors['rs-' + p.id]; if (!I || typeof p.desc !== 'string') return; let i = p.desc.indexOf('게임에서는'); if (i < 0) i = p.desc.indexOf('실내 관람은 게임 속에서'); const tail = I.site ? '게임에서는 문으로 들어가 안을 둘러볼 수 있어요(게임 속 전시 · 실제 소장품과 달라요).' : '게임에서는 문을 열고 들어가 가게 안을 구경할 수 있어요(게임 속 그림이라 실제 매장과 달라요).';
  const keep = p.desc.indexOf('실제 관람 시간'); p.desc = (i >= 0 ? p.desc.slice(0, i) : p.desc + ' ') + tail + (keep > i && i >= 0 ? ' ' + p.desc.slice(keep) : ''); });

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
  /* 전시실: 세 벽에 액자(자체 추상 그림), 가운데 받침대 조각은 벽 쪽에 */
  museum(zn, gz, I, g) {
    const ox = I.origin.x, oz = I.origin.z, ART = [[0xdba85f, 0x526454, 0x9d5144], [0x2f4b6e, 0xd8cbb7, 0xc9a24a], [0x9fc3a8, 0x353a38, 0xf4c9c9], [0x8a5a33, 0xf8f2e7, 0x5d6a6e]];
    const frame = (x, z, face, cols, w, h) => { const ns = face === 'S'; const bx = (dx, y, sw, sh, c, dd) => ns ? box(zn, x + dx, y, z + dd, sw, sh, .04, c) : box(zn, x + dd * (face === 'E' ? 1 : -1), y, z + dx, .04, sh, sw, c);
      bx(0, 1.0, w + .12, h + .12, 0x3a3230, 0); bx(0, 1.06, w, h, 0xf8f2e7, .025); bx(-w * .22, 1.12, w * .4, h * .55, cols[0], .04); bx(w * .18, 1.3, w * .34, h * .4, cols[1], .05); bx(w * .05, 1.1, w * .7, h * .12, cols[2], .06); };
    frame(ox - 1.4, oz - 5.94, 'S', ART[0], 1.3, .9); frame(ox + 1.2, oz - 5.94, 'S', ART[1], 1.0, 1.1);
    frame(ox - 2.94, oz - 3.0, 'E', ART[2], 1.2, .9); frame(ox + 2.94, oz - 3.0, 'W', ART[3], 1.2, .9);
    box(zn, ox + 2.45, 0, oz - 5.2, .6, .9, .6, 0xf4f1ea); ball(zn, ox + 2.45, 1.1, oz - 5.2, .2, .3, .2, 0xb08a5e); ball(zn, ox + 2.45, 1.42, oz - 5.2, .12, .12, .12, 0x8a6a45);
    box(zn, ox - 2.4, 0, oz - 1.4, .5, .42, 1.2, 0x8a6a45);
    [-1.4, 0, 1.4].forEach(x => { box(gz, ox + x, 2.86, oz - 3.0, .86, .03, .1, 0xfff3d6); });
    return [ { key: 'a1', label: '작품 하나', x: -1.4, z: -5.9, ax: -1.4, az: -4.8, ah: PI, text: '따뜻한 색 덩어리가 겹친 그림(게임 속 그림 · 실제 소장품이 아니에요).' },
             { key: 'a2', label: '작품 둘', x: 1.2, z: -5.9, ax: 1.2, az: -4.8, ah: PI, text: '푸른 바탕에 금빛 띠. 오래 보면 하늘과 담장 같아요(게임 속 그림).' },
             { key: 'a3', label: '작품 셋', x: -2.9, z: -3.0, ax: -1.6, az: -3.0, ah: -PI / 2, text: '연둣빛과 먹빛이 만나는 그림(게임 속 그림).' },
             { key: 'a4', label: '작품 넷', x: 2.9, z: -3.0, ax: 1.8, az: -3.0, ah: PI / 2, text: '흙색과 한지색으로 그린 골목(게임 속 그림).' } ];
  },
  /* 왕실 유물 전시: 일월오봉도 병풍, 어보, 가마, 해시계(모두 자체 모형) */
  gogung(zn, gz, I, g) {
    const ox = I.origin.x, oz = I.origin.z;
    box(zn, ox - .6, 0, oz - 5.75, 3.6, .3, .3, 0x5f3f2b);
    for (let i = 0; i < 5; i++) { const x = ox - 2.0 + i * .7; box(zn, x, .3, oz - 5.8, .68, 1.6, .05, 0x7b2d22); box(zn, x, .38, oz - 5.77, .6, 1.44, .01, 0x2f4b6e); }
    [[-1.6, .7, .8], [-.6, .85, 1.0], [.4, .7, .8]].forEach(m => { box(zn, ox + m[0], .4, oz - 5.75, m[1], m[2], .01, 0x3f6b4f); box(zn, ox + m[0], .4 + m[2] * .75, oz - 5.745, m[1] * .45, m[2] * .25, .01, 0x5f7d5a); });
    ball(zn, ox - 1.9, 1.6, oz - 5.74, .16, .16, .02, 0xc8322a); ball(zn, ox + .7, 1.6, oz - 5.74, .14, .14, .02, 0xf4f1ea);
    box(zn, ox - .6, .4, oz - 5.74, 3.4, .16, .01, 0x8fbfe8);
    box(zn, ox + 2.35, 0, oz - 5.4, .8, .9, .8, 0xe6e1d6); box(zn, ox + 2.35, .9, oz - 5.4, .44, .08, .44, 0xa3261d); box(zn, ox + 2.35, .98, oz - 5.4, .22, .16, .22, 0xc9a24a); ball(zn, ox + 2.35, 1.2, oz - 5.4, .09, .08, .12, 0xc9a24a);
    box(zn, ox - 2.4, .15, oz - 3.2, .8, .9, 1.2, 0x7b2d22); box(zn, ox - 2.4, 1.05, oz - 3.2, .9, .1, 1.3, 0x3a3230); W.ridge(zn, ox - 2.4, 1.15, oz - 3.2, .9, .3, 1.3, .8, 0x3a3230);
    [-.5, .5].forEach(dz => box(zn, ox - 2.4, .5, oz - 3.2 + dz * 2.4, .06, .06, 1.0, 0x5f3f2b)); box(zn, ox - 2.0, .4, oz - 3.2, .02, .6, .7, 0xc9a24a);
    box(zn, ox + 2.45, 0, oz - 2.6, .6, .85, .6, 0xe6e1d6); cyl(zn, ox + 2.45, .85, oz - 2.6, .26, .14, 0x8a6a45, 18); cyl(zn, ox + 2.45, .99, oz - 2.6, .2, .02, 0xd9b98a, 18); box(zn, ox + 2.45, .99, oz - 2.6, .02, .18, .02, 0x3a3230);
    [-1.4, 0, 1.4].forEach(x => { box(gz, ox + x, 2.86, oz - 3.0, .86, .03, .1, 0xfff3d6); });
    return [ { key: 'screen', label: '일월오봉도 병풍', x: -.6, z: -5.75, ax: -.6, az: -4.8, ah: PI, text: '해와 달, 다섯 봉우리를 그린 병풍. 임금의 자리 뒤에 두었어요(게임 속 그림 · 실제 유물과 달라요).' },
             { key: 'seal', label: '어보', x: 2.35, z: -5.4, ax: 1.6, az: -4.7, ah: PI, text: '왕실의 큰 도장(어보) 모형. 손잡이에 거북을 새겼어요(게임 속 모형).' },
             { key: 'gama', label: '가마', x: -2.4, z: -3.2, ax: -1.6, az: -3.2, ah: -PI / 2, text: '사람이 메고 다니던 지붕 있는 가마(게임 속 모형).' },
             { key: 'sundial', label: '해시계', x: 2.45, z: -2.6, ax: 1.75, az: -2.6, ah: PI / 2, text: '오목한 그릇 모양 해시계. 그림자로 시각을 읽었어요(게임 속 모형).' } ];
  },
  /* 공예 전시: 유리 진열장 셋(도자기 · 보자기 · 나전 함)과 매듭 */
  craft(zn, gz, I, g) {
    const ox = I.origin.x, oz = I.origin.z;
    const vit = (x, z, w, d) => { box(zn, ox + x, 0, oz + z, w, .8, d, 0xe6e1d6); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => box(zn, ox + x + q[0] * (w / 2 - .02), .8, oz + z + q[1] * (d / 2 - .02), .03, .7, .03, 0x3a3f47)); box(zn, ox + x, 1.5, oz + z, w + .04, .04, d + .04, 0x3a3f47); box(gz, ox + x, 1.46, oz + z, w - .1, .02, d - .1, 0xfff3d6); };   // 유리는 비워 두고 모서리 틀만(안의 모형이 보이게)
    vit(-1.4, -5.6, 1.6, .6); [[-1.9, .14, 0x9fc3a8], [-1.4, .2, 0xf4f1ea], [-.9, .16, 0x5f7d5a]].forEach(v => { cyl(zn, ox + v[0], .8, oz - 5.6, v[1] * .6, .06, v[2], 14); ball(zn, ox + v[0], .98, oz - 5.6, v[1], v[1] * 1.3, v[1], v[2]); cyl(zn, ox + v[0], 1.2, oz - 5.6, v[1] * .35, .1, v[2], 12); });
    vit(1.3, -5.6, 1.6, .6); [[.8, 0xd9482f], [1.3, 0x2f6f86], [1.8, 0xe2b33c]].forEach((v, i) => { box(zn, ox + v[0], .8, oz - 5.6, .36, .2, .36, v[1]); box(zn, ox + v[0], 1.0, oz - 5.6, .12, .08, .12, [0x5f7d5a, 0xf29ab5, 0x7b2d22][i]); });
    vit(2.45, -3.0, .6, 1.6); [-3.5, -2.5].forEach(z => { box(zn, ox + 2.45, .8, oz + z, .4, .22, .5, 0x1e1b1a); box(gz, ox + 2.45, 1.021, oz + z, .3, .004, .38, 0xcfe6d8); });
    box(zn, ox - 2.95, .7, oz - 3.0, .04, 1.6, 1.0, 0xf1e9d6); [0, 1, 2].forEach(i => { ball(zn, ox - 2.9, 1.9 - i * .4, oz - 3.0, .06, .08, .06, [0xa3261d, 0x2f4b6e, 0xc9a24a][i]); box(zn, ox - 2.9, 1.5 - i * .4, oz - 3.0, .015, .3, .015, [0xa3261d, 0x2f4b6e, 0xc9a24a][i]); });
    [-1.4, 0, 1.4].forEach(x => { box(gz, ox + x, 2.86, oz - 3.0, .86, .03, .1, 0xfff3d6); });
    return [ { key: 'pot', label: '도자기 진열장', x: -1.4, z: -5.6, ax: -1.4, az: -4.7, ah: PI, text: '푸른빛 · 흰빛 항아리와 병. 흙을 빚어 구운 그릇이에요(게임 속 모형 · 실제 소장품과 달라요).' },
             { key: 'bojagi', label: '보자기 · 상자', x: 1.3, z: -5.6, ax: 1.3, az: -4.7, ah: PI, text: '천 조각을 이어 만든 보자기로 상자를 감쌌어요. 물건을 아끼던 마음이 담긴 공예예요.' },
             { key: 'najeon', label: '나전 함', x: 2.45, z: -3.0, ax: 1.75, az: -3.0, ah: PI / 2, text: '검은 옻칠 위에 조개껍데기 조각이 빛나요(나전칠기 · 게임 속 모형).' },
             { key: 'maedeup', label: '매듭', x: -2.9, z: -3.0, ax: -1.6, az: -3.0, ah: -PI / 2, text: '색실을 엮은 매듭 장식. 노리개나 주머니에 달았어요.' } ];
  },
  /* 도서관 열람실: 세 벽 책장, 긴 책상과 스탠드 */
  library(zn, gz, I, g) {
    const ox = I.origin.x, oz = I.origin.z;
    bookcase(zn, ox, oz - 5.8, 5.6, 'x'); bookcase(zn, ox - 2.8, oz - 3.2, 4.6, 'z'); bookcase(zn, ox + 2.8, oz - 3.2, 4.6, 'z');
    box(zn, ox + 2.05, .72, oz - 3.0, .6, .05, 3.0, 0x8a6a45); [-1.3, 1.3].forEach(dz => box(zn, ox + 2.05, 0, oz - 3.0 + dz, .5, .72, .05, 0x6b4a33));
    [-1.0, 0, 1.0].forEach(dz => { cyl(zn, ox + 2.2, .77, oz - 3.0 + dz, .05, .32, 0x3f6b4f, 8); ball(gz, ox + 2.12, 1.08, oz - 3.0 + dz, .08, .05, .08, 0xfff0c4); box(zn, ox + 1.95, .77, oz - 3.0 + dz, .22, .02, .3, 0xf6efdc); });
    return [ { key: 'desk', label: '열람 책상', x: 2.05, z: -3.0, ax: 1.4, az: -3.0, ah: PI / 2, text: '스탠드 불빛 아래 펼친 책. 조용히 읽는 자리예요(게임 속 열람실).' },
             { key: 'case', label: '책장', x: 0, z: -5.8, ax: 0, az: -4.8, ah: PI, text: '천장까지 닿는 책장(게임 속 그림 · 실제 장서 목록이 아니에요).' } ];
  },
  /* 한옥 방: 병풍, 다과상과 방석, 반닫이 */
  hanokhouse(zn, gz, I, g) {
    const ox = I.origin.x, oz = I.origin.z, PAN = [0xe9dcc0, 0xf1e6cf];
    box(zn, ox, 0, oz - 3.0, 5.6, .05, 5.2, 0xd9b98a);
    for (let i = 0; i < 6; i++) { box(zn, ox - 1.5 + i * .6, 0, oz - 5.75, .56, 1.5, .05, PAN[i % 2]); box(zn, ox - 1.5 + i * .6, .45, oz - 5.72, .3, .4, .01, [0x5f7d5a, 0x9d5144, 0x526454][i % 3]); }
    box(zn, ox + .2, .3, oz - 4.6, 1.0, .05, .6, 0x6b4a33); [[-.42, -.24], [.42, -.24], [-.42, .24], [.42, .24]].forEach(q => box(zn, ox + .2 + q[0], .05, oz - 4.6 + q[1], .05, .25, .05, 0x5f3f2b));
    cyl(zn, ox + .05, .35, oz - 4.6, .07, .1, 0xf4f1ea, 12); [.3, .45].forEach(x => cyl(zn, ox + x, .35, oz - 4.65, .04, .05, 0x9fc3a8, 10)); ball(zn, ox + .2, .38, oz - 4.45, .1, .03, .07, 0xc98a4a);
    [-.45, .85].forEach(x => box(zn, ox + x, .05, oz - 4.0, .45, .06, .45, 0x9c5a3a));
    box(zn, ox - 2.55, .05, oz - 3.2, .5, .7, 1.4, 0x5f3f2b); [-.35, .35].forEach(dz => box(zn, ox - 2.29, .45, oz - 3.2 + dz, .02, .08, .16, 0xc9a24a));
    lamp(zn, gz, ox + .2, oz - 4.0, 0xf1e6cf);
    return [ { key: 'screen', label: '병풍', x: 0, z: -5.75, ax: 0, az: -4.9, ah: PI, text: '산과 꽃을 수놓은 여섯 폭 병풍(게임 속 그림).' },
             { key: 'tea', label: '다과상', x: .2, z: -4.6, ax: .2, az: -3.7, ah: PI, text: '찻잔과 약과가 놓인 낮은 상. 마루에 앉아 쉬어 가던 한옥의 시간이에요.' },
             { key: 'chest', label: '반닫이', x: -2.55, z: -3.2, ax: -1.6, az: -3.2, ah: -PI / 2, text: '앞판을 반만 여닫는 나무 궤. 옷과 귀한 물건을 넣어 두었어요.' } ];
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
    sign(g, '게임 속 ' + LINE[I.look] + (I.site ? ' · 실제 모습과 달라요' : ' · 실제 매장 모습과 달라요'), ox, 2.18, oz - I.size.d + .03, 'S', 3.3, .28, 0xf8f2e7, 0x353a38);
    return {};
  };
});

/* ================= 문 · 구경 자리(game.js가 실내 문과 나가기 문을 만든 뒤) ================= */
const seen = {};
HG.town.parts.push(function (G) {
  const things = G.things || [];
  moved.forEach(sid => { const I = G.IN[sid], old = things.find(t => t.id === 'real:' + sid), door = things.find(t => t.id === 'shopdoor:' + sid); if (!I || !door) return;
    if (old) old.enabled = () => false;
    const go = door.act; door.act = function () { I.street.ax = door.ax; I.street.az = door.az; if (G.emit) G.emit('realShop', sid); return go.apply(this, arguments); }; });
  made.forEach(id => {
    const I = G.IN[id]; if (!I) return;
    const sid = I.realShop, ox = I.origin.x, oz = I.origin.z;
    /* 겉모습 간판 누르기(town21.js)는 문과 같은 자리라 끄고, 문이 그 몫(오래된 가게 간판 찾기 미션)도 한다 */
    const old = things.find(t => t.id === 'real:' + sid || t.id === 'site:' + sid || (I.fcOld && t.id === I.fcOld)); if (old) old.enabled = () => false;
    const door = things.find(t => t.id === 'shopdoor:' + id);
    if (door) { const go = door.act; door.label = '문 · ' + I.name + ' 들어가기'; door.act = function () { I.street.ax = door.ax; I.street.az = door.az; if (G.emit) G.emit(I.site ? 'realSite' : 'realShop', sid); seen[id] = seen[id] || {}; return go.apply(this, arguments); }; if (door.chip) door.chip.textContent = door.label; }
    (looks[id] || []).forEach(L => G.addThing({ id: 'look:' + id + ':' + L.key, room: id, label: L.label, aria: L.label + ' 구경하기', x: ox + L.x, z: oz + L.z, ringY: .03, ringR: .45, hitY: .9, hit: [1.1, 1.8, 1.1], labelY: 2.0,
      ax: ox + L.ax, az: oz + L.az, ah: L.ah, enabled: () => true, act: () => {
        const sn = seen[id] = seen[id] || {}, first = !sn[L.key]; sn[L.key] = 1; const k = Object.keys(sn).length, all = looks[id].length;
        G.hint(I.name + ' · ' + L.text + (all > 1 ? (k >= all && first ? ' · 다 둘러봤어요!' : ' (' + k + '/' + all + ')') : ''), 6200); } }));
  });
});
/* ================= 문 단추: 문 가까이 오면(실내 · 서점 · 앞마당 안이면 늘) 화면 오른쪽 아래에 '들어가기 · 나가기' 단추 =================
   2026-12-10 대표: 교보문고 드나들기가 잘 안 된다 → 화면이 늘 북쪽을 봐서, 동 · 서 · 남쪽을 보는 문은 화면 가장자리나 카메라 뒤에 있어 누르기 어려웠다.
   문 자리(이름표)를 찾지 않아도 단추 하나로 걸어가 드나든다. 문 물건(things)의 act를 그대로 부르므로 문마다 하던 일(관람권 확인 등)은 같다 */
HG.town.parts.push(function (G, api) {
  const P = G.P, things = G.things || [];
  const DOOR = /^(shopdoor:|shopexit:|kb:in$|kb:out$|door:|fc:out$|fc:heungrye$|nightexit$)/;
  const st = document.createElement('style');
  st.textContent = '#doorBtn{position:fixed;right:10px;bottom:calc(150px + env(safe-area-inset-bottom));z-index:6;min-height:48px;max-width:62vw;padding:0 16px;border-radius:999px;' +
    'background:rgba(24,20,16,.78);color:#fff6e0;border:1px solid rgba(255,246,224,.5);font:600 15px/1.2 var(--f-display,sans-serif);display:flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(0,0,0,.25)}' +
    '#doorBtn[hidden]{display:none}#doorBtn i{font-style:normal;font-size:18px}';
  document.head.appendChild(st);
  const bt = document.createElement('button'); bt.id = 'doorBtn'; bt.type = 'button'; bt.hidden = true; document.body.appendChild(bt);
  let cur = null, tick = 0;
  const name = t => { const L = String(t.label || ''); if (/^shopexit:|kb:out|fc:out|nightexit|palace-out/.test(t.id)) return '밖으로 나가기'; return L.replace(/^문 · /, '').replace(/( · | )들어가기$/, '') + ' 들어가기'; };
  bt.addEventListener('click', e => { e.preventDefault(); if (cur && cur.enabled()) G.activate(cur); });
  const pick = () => {
    if (P.mode === 'warp' || P.mode === 'sit' || P.mode === 'sitIn' || (G.sheetOpen && G.sheetOpen())) return null;
    const room = G.indoor ? G.indoor() : null;
    if (room) return things.find(t => t.id === 'shopexit:' + room) || null;
    if (api.kyobo && api.kyobo.on && api.kyobo.inKB && api.kyobo.inKB()) return things.find(t => t.id === 'kb:out') || null;
    let best = null, bd = 6;
    things.forEach(t => { if (t.culled || t.room || !DOOR.test(t.id) || /^shopexit:/.test(t.id) || !t.enabled()) return;
      const d = Math.min(Math.hypot(P.x - t.ax, P.z - t.az), Math.hypot(P.x - t.x, P.z - t.z)); if (d < bd) { bd = d; best = t; } });
    if (!best && api.forecourt && api.forecourt.on && api.forecourt.inFC(P.x, P.z)) best = things.find(t => t.id === 'fc:out') || null;
    return best;
  };
  G.hooks.update.push(() => {
    if (++tick % 6) return;
    const t = pick();
    if (t !== cur) { cur = t; if (t) { bt.textContent = ''; const ic = document.createElement('i'); ic.textContent = '🚪'; ic.setAttribute('aria-hidden', 'true'); bt.appendChild(ic); bt.appendChild(document.createTextNode(name(t))); bt.setAttribute('aria-label', t.aria || name(t)); } }
    bt.hidden = !t;
  });
  api.doorBtn = { cur: () => cur, el: bt };
});
HG.shopsIn = { ids: made };
})();
