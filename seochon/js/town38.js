/* 한국이랑 · 서촌이랑 동네 기능 38: 실제 가게의 대표 메뉴 · 인기 상품 · 혜택(데이터 shopgoods.js, 제휴 설정 affiliate.js)
   - 실제 가게 문 옆 메뉴판(입간판): 누르면 대표 메뉴 3~5개와 값(확인한 날 기준 글자), 출처, 지도 링크
   - 다이소 · 올리브영: 가게 앞 두 줄 진열대(자체 그림의 작은 상품 모형, 로고 · 사진 없음). 누르면 상품 목록과 링크
   - 링크: 제휴가 켜진 상품만 '제휴 링크' + '수수료를 받을 수 있음' 표시. 아니면 공식 누리집 링크 + '제휴 아님'
   - 경복궁역 3번 출구 옆 '서촌 혜택 모음' 안내판: 공개된 혜택 · 쿠폰(확인된 것만) · 전체 페이지(benefits.html)
   - 매장과의 제휴 · 실제 주문 · 재고가 아니다. 게임 속 결제는 엽전(냥)뿐이고 여기서는 아무것도 사지 않는다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, el = G.el, btn = G.btn, hooks = G.hooks, PI = Math.PI;
const GD = window.HG.goods, AF = window.HG.affiliate, R = D.realMap;
if (!GD || !AF || !R || !R.on) return;
/* 2026-12-10 대표 요청: 가게 앞 메뉴판 · 진열대 · 혜택 안내판 · 카드의 '대표 메뉴 보기'를 게임에서 치우고, 가게 안에 들어가 구경하게(shopsin.js).
   데이터(shopgoods.js)와 제휴 설정(affiliate.js)은 그대로 두고 혜택 모음 페이지(benefits.html)에서만 쓴다. 다시 켜려면 IN_GAME을 true로 */
const IN_GAME = false;
if (!IN_GAME) return;
const Z = 'goods38', SG = new THREE.Group(); G.outG.add(SG);
const PAGE = 'benefits.html';

/* 앞면 기준 u(가로) · d(바깥 -, 안쪽 +) → 세계 좌표. town21.js facade와 같은 약속 */
function frame(o) {
  const F = o.face;
  const at = (u, d) => F === 'E' ? { x: o.x - d, z: o.z + u } : F === 'W' ? { x: o.x + d, z: o.z - u } : F === 'N' ? { x: o.x - u, z: o.z + d } : { x: o.x + u, z: o.z - d };
  const bx = (u, d, y, ww, hh, dd, col) => { const p = at(u, d); if (F === 'S' || F === 'N') W.box(Z, p.x, y, p.z, ww, hh, dd, col); else W.box(Z, p.x, y, p.z, dd, hh, ww, col); };
  const ah = F === 'E' ? -PI / 2 : F === 'W' ? PI / 2 : F === 'N' ? 0 : PI;
  return { F, at, bx, ah };
}

/* ---------- 상품 모형(자체 그림): 손바닥만 한 색 상자 · 병 · 튜브 ---------- */
function product(f, u, d, y, look) {
  const s = look.shape, c = look.c, p = f.at(u, d);
  const B = (du, dd, yy, a, b, cc, col) => f.bx(u + du, d + dd, y + yy, a, b, cc, col);
  if (s === 'pack') { B(0, 0, 0, .2, .26, .05, c); B(0, -.03, .08, .12, .08, .01, 0xfff6e6); }
  else if (s === 'sock') { B(0, 0, 0, .08, .24, .06, c); B(.04, 0, 0, .14, .07, .06, c); B(0, 0, .2, .085, .04, .065, 0xc9bfa8); }
  else if (s === 'roll') { W.cyl(Z, p.x, y, p.z, .1, .14, c, 12); W.cyl(Z, p.x, y + .14, p.z, .07, .01, 0x23262b, 12); }
  else if (s === 'glove') { B(0, 0, 0, .14, .18, .05, c); B(.09, 0, .06, .05, .08, .05, c); }
  else if (s === 'cup') { W.cyl(Z, p.x, y, p.z, .07, .2, c, 12); W.cyl(Z, p.x, y + .2, p.z, .072, .03, 0x3a3f47, 12); }
  else if (s === 'bottle') { W.cyl(Z, p.x, y, p.z, .06, .26, c, 12); W.cyl(Z, p.x, y + .26, p.z, .045, .05, 0x3a3f47, 12); }
  else if (s === 'box') { B(0, 0, 0, .18, .22, .12, c); B(0, -.061, .07, .12, .07, .005, 0xf4ead6); }
  else if (s === 'dropper') { W.cyl(Z, p.x, y, p.z, .045, .13, c, 10); W.cyl(Z, p.x, y + .13, p.z, .03, .03, 0xf4f1ea, 10); W.ball(Z, p.x, y + .19, p.z, .03, .04, .03, 0x3a3f47); }
  else if (s === 'tube') { B(0, 0, 0, .07, .22, .05, c); B(0, 0, -.04, .05, .05, .045, 0x6b7680); }
  else if (s === 'jar') { W.cyl(Z, p.x, y, p.z, .08, .09, c, 14); W.cyl(Z, p.x, y + .09, p.z, .082, .04, 0xf4f1ea, 14); }
  else if (s === 'stick') { [-.04, 0, .04].forEach(o => { W.cyl(Z, p.x + (f.F === 'S' || f.F === 'N' ? o : 0), y, p.z + (f.F === 'E' || f.F === 'W' ? o : 0), .018, .14, c, 8); }); }
  else if (s === 'pump') { W.cyl(Z, p.x, y, p.z, .07, .26, c, 12); W.cyl(Z, p.x, y + .26, p.z, .02, .06, 0x6b7680, 8); B(.03, 0, .32, .06, .02, .02, 0x6b7680); }
  else B(0, 0, 0, .15, .15, .1, c);
}

/* ---------- 두 줄 진열대: 상품 8개 = 4개씩 두 칸 ---------- */
function stand(o, id, u0, d0) {
  const f = frame(o), sh = GD.shops[id], WOOD = o.standC || 0xb08a5e, n = Math.ceil(sh.items.length / 2), gap = .44, len = gap * n + .1;
  [.42, .88].forEach(y => f.bx(u0, d0, y, len, .05, .42, WOOD));
  [-len / 2 + .04, len / 2 - .04].forEach(du => f.bx(u0 + du, d0, 0, .05, 1.0, .42, WOOD));
  f.bx(u0, d0 + .19, .42, len, .58, .04, WOOD);                       // 등판
  sh.items.forEach((it, i) => { const row = i < n ? 1 : 0, k = i % n; product(f, u0 - len / 2 + .27 + k * gap, d0 - .02, row ? .93 : .47, it.look || { shape: 'box', c: 0xcccccc }); });
  const lp = f.at(u0, d0 - .23);
  W.sign(SG, sh.name.split(' ')[0] + ' 겨울 인기 상품 · 게임 속 진열', lp.x, .27, lp.z, f.F, { w: Math.min(len, 2.1), h: .18, bg: 0xf8f2e7, fg: 0x353a38 });
  const sp = f.at(u0, d0 - 1.05), c = f.at(u0, d0);
  G.addThing({ id: 'rgoods:' + id, label: sh.name + ' 진열대', aria: sh.name + ' 인기 상품 보기', x: c.x, z: c.z, ringY: .04, ringR: .5, hitY: .55, hit: f.F === 'S' || f.F === 'N' ? [len, 1.1, .5] : [.5, 1.1, len], labelY: 1.45, reach: 9,
    ax: sp.x, az: sp.z, ah: f.ah, enabled: () => !G.indoor(), act: () => openGoods(id) });
}

/* ---------- 입간판(메뉴판): A자 모양, 앞면에 '대표 메뉴' ---------- */
function board(o, id, u0, d0, title) {
  const f = frame(o), BK = 0x353a38;
  f.bx(u0, d0, 0, .62, .95, .06, BK); f.bx(u0, d0 + .14, 0, .6, .9, .05, 0x2a2d2c);
  const p = f.at(u0, d0 - .05);
  W.sign(SG, title || '대표 메뉴', p.x, .72, p.z, f.F, { w: .56, h: .2, bg: 0x353a38, fg: 0xdba85f });
  W.sign(SG, '눌러서 보기', p.x, .5, p.z, f.F, { w: .5, h: .14, bg: 0x353a38, fg: 0xf8f2e7 });
  const sp = f.at(u0, d0 - 1.0), c = f.at(u0, d0);
  G.addThing({ id: 'rmenu:' + id, label: GD.shops[id].name + ' ' + (title || '대표 메뉴'), aria: GD.shops[id].name + ' ' + (title || '대표 메뉴') + ' 보기', x: c.x, z: c.z, ringY: .04, ringR: .38, hitY: .5, hit: [.8, 1.1, .8], labelY: 1.3, reach: 9,
    ax: sp.x, az: sp.z, ah: f.ah, enabled: () => !G.indoor(), act: () => openGoods(id) });
}

/* ---------- 가게 자리 ---------- */
const RS = id => R.shops.find(s => s.id === id);
['yeonghwa', 'hyoja'].forEach(id => { const o = RS(id); if (o && GD.shops[id]) board(o, id, -o.w * .26 - .85, -.45); });
{ const o = RS('tosok'); if (o) board(o, 'tosok', .75, -.45); }   // 토속촌은 좁은 골목 끝을 봐서 문 옆이 아니라 창 앞(골목 안쪽)에 둔다
/* 다이소: 정면(남쪽) 앞은 게임 속 서촌 편의점 건물에 가려 카메라가 들어가지 못한다. 진열대는 자하문로 쪽 서쪽 벽에 붙여 자하문로 보도에서 보이게 한다 */
{ const o = RS('daiso'); if (o) stand({ x: o.x - o.w / 2 - .27, z: o.z - 2.05, face: 'W' }, 'daiso', 0, 0); }
{ const o = RS('oliveyoung'); if (o) { stand(Object.assign({ standC: 0xe9e4d8 }, o), 'oliveyoung', o.w * .14, -.55); } }
/* 카멜커피 · 살로몬은 town37.js가 지은 바깥 문 옆 */
{ const IC = G.IN.camelcoffee; if (IC) board({ x: -64.87, z: IC.street.z, face: 'E' }, 'camelcoffee', -1.45, -.4); }
{ const IS = G.IN.salomontr; if (IS) board({ x: IS.street.x, z: -124.23, face: 'N' }, 'salomontr', -1.55, -.4, '인기 운동화'); }

/* ---------- 서촌 혜택 모음 안내판(경복궁역 3번 출구 옆, 다이소 앞마당 서쪽) ---------- */
const PK = D.perksBoard || { x: -61.6, z: -6.9 };
W.cyl(Z, PK.x - .55, 0, PK.z, .04, 1.6, 0x4a4f57, 8); W.cyl(Z, PK.x + .55, 0, PK.z, .04, 1.6, 0x4a4f57, 8);
W.box(Z, PK.x, .7, PK.z, 1.3, .85, .06, 0x526454);
W.sign(SG, '서촌 혜택 모음', PK.x, 1.32, PK.z + .04, 'S', { w: 1.2, h: .26, bg: 0x526454, fg: 0xf8f2e7, border: true });
W.sign(SG, '공개 혜택 · 쿠폰 · 대표 메뉴', PK.x, 1.03, PK.z + .04, 'S', { w: 1.2, h: .18, bg: 0xf8f2e7, fg: 0x353a38 });
W.sign(SG, '눌러서 보기', PK.x, .82, PK.z + .04, 'S', { w: .7, h: .14, bg: 0xdba85f, fg: 0x353a38 });
G.addThing({ id: 'perks', label: '서촌 혜택 모음', aria: '서촌 혜택 모음 보기', x: PK.x, z: PK.z, ringY: .04, ringR: .45, hitY: .9, hit: [1.4, 1.8, .5], labelY: 1.75, reach: 10,
  ax: PK.x, az: PK.z + 1.1, ah: PI, enabled: () => !G.indoor(), act: () => { G.openSheet('perks'); } });

{ const m = W.flushZone(Z); if (m) G.outG.add(m); }

/* ---------- 시트: 가게 대표 메뉴 · 상품 ---------- */
let cur = null;
function openGoods(id) { cur = id; if (G.sheetOpen() === 'goods') G.closeSheet(); G.openSheet('goods'); }
function ext(label, url, cls) { const a = el('a', 'ext' + (cls ? ' ' + cls : ''), label); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer sponsored'; return a; }
function itemRow(it) {
  const li = el('li', 'gi'); const top = el('p', 'gn'); top.appendChild(el('b', '', it.name)); top.appendChild(el('span', 'gp', it.price)); li.appendChild(top);
  if (it.note) li.appendChild(el('p', 'small', it.note));
  const L = AF.linkFor(it);
  if (L.kind === 'aff') { const r = el('p', 'gl'); const a = ext(L.label, L.url); a.rel = 'noopener noreferrer sponsored'; r.appendChild(a); r.appendChild(el('span', 'tag aff', '광고 · 수수료를 받을 수 있음')); li.appendChild(r); li.appendChild(el('p', 'small', L.notice)); }
  else if (L.kind === 'official') { const r = el('p', 'gl'); const a = ext(L.label, L.url); a.rel = 'noopener noreferrer'; r.appendChild(a); r.appendChild(el('span', 'tag plain', '제휴 아님')); li.appendChild(r); }
  return li;
}
function srcLine(box, src) {
  const p = el('p', 'small', '출처(' + GD.asOf + ' 확인): ');
  src.forEach((s, i) => { if (i) p.appendChild(document.createTextNode(' · ')); const a = el('a', '', s[0]); a.href = s[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; p.appendChild(a); });
  box.appendChild(p);
}
hooks.sheets = hooks.sheets || {};
hooks.sheets.goods = sheet => {
  const sh = GD.shops[cur]; if (!sh) return;
  sheet.appendChild(G.sheetHead(sh.name));
  sheet.appendChild(el('p', 'sub', (sh.kind === 'menu' ? '대표 메뉴' : sh.kind === 'shoes' ? '인기 운동화' : '겨울 인기 상품') + ' · ' + sh.addr));
  if (sh.lead) sheet.appendChild(el('p', 'small', sh.lead));
  const ul = el('ul', 'goods'); sh.items.forEach(it => ul.appendChild(itemRow(it))); sheet.appendChild(ul);
  sheet.appendChild(el('p', 'small', GD.note + ' 게임 속 결제는 엽전(냥)뿐이에요. 이 가게와 제휴한 게임이 아니에요.'));
  srcLine(sheet, sh.src);
  const row = el('div', 'row');
  row.appendChild(btn('', '서촌 혜택 모음', () => { G.closeSheet(); G.openSheet('perks'); }));
  row.appendChild(ext('네이버 지도', 'https://map.naver.com/p/search/' + encodeURIComponent(sh.name)));
  sheet.appendChild(row);
};
/* ---------- 시트: 서촌 혜택 모음(짧게) ---------- */
hooks.sheets.perks = sheet => {
  sheet.appendChild(G.sheetHead('서촌 혜택 모음'));
  sheet.appendChild(el('p', 'sub', '누구나 쓸 수 있는 공개 혜택만 모았어요 · ' + GD.asOf + ' 확인'));
  const ul = el('ul', 'goods');
  GD.benefits.forEach(b => { const li = el('li', 'gi'); const t = el('p', 'gn'); t.appendChild(el('b', '', b.title)); li.appendChild(t);
    li.appendChild(el('p', 'small', b.where + ' · ' + b.when)); li.appendChild(el('p', 'small', b.how)); srcLine(li, b.src); ul.appendChild(li); });
  sheet.appendChild(ul);
  const cs = GD.coupons.filter(c => c.confirmed === true);
  sheet.appendChild(el('p', 'kv', '매장 쿠폰 · ' + (cs.length ? cs.length + '장' : '없어요')));
  if (!cs.length) sheet.appendChild(el('p', 'small', GD.couponNote));
  const row = el('div', 'row');
  row.appendChild(ext('전체 혜택 · 대표 가게 페이지 열기', PAGE));
  sheet.appendChild(row);
  sheet.appendChild(el('p', 'small', '일부 상품 링크는 제휴 링크일 수 있어요. 그런 링크에는 항상 ‘수수료를 받을 수 있음’ 표시가 붙어요.'));
};

/* ---------- 지도 검색 카드에 '대표 메뉴 · 상품' 버튼 ---------- */
if (api.card && api.card.decorate) {
  const base = api.card.decorate;
  api.card.decorate = function (p, b, row) { base(p, b, row); if (GD.shops[p.id]) row.insertBefore(btn('', GD.shops[p.id].kind === 'menu' ? '대표 메뉴 보기' : '인기 상품 보기', () => { G.closeSheet(); openGoods(p.id); }), row.firstChild); };
}

hooks.update.push(() => { const P = G.P; SG.visible = !G.indoor(); });
api.goods = { open: openGoods, cur: () => cur, ids: Object.keys(GD.shops) };
});
})();
