/* 한국이랑 · 서촌이랑 동네 기능 21: 실측 지도 미리보기의 실제 장소들(data.js realMap).
   - 실제 가게: 간판과 겉모습만(문은 열리지 않는다). 누르면 주소·업력 한 줄. 제휴·실내 체험으로 오해할 문구는 쓰지 않는다
   - 율곡로 동쪽(실제 지도 대조): 안국동사거리, 감고당길·열린송현녹지광장, 우정국로·조계사, 안국역 출구(1·2·6), 범위 밖 길 입구 표지
   - 자하문로5길 골목 표지(지하철 출구는 town26.js)
   - 따릉이 대여소(서울시 공공자전거 목록의 실제 이름·번호). 게임 속 자리는 가까운 길가로 당겼다
   - 통인시장 입구: 게임 속 값(냥)과 실제 시장 엽전이 다르다는 안내 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, C = W.C, R = D.realMap;
if (!R || !R.on) return;
const Z = 'rm21';
const shopInfo = id => D.places.find(p => p.id === id);

/* ---------- 실제 가게 겉모습: face는 간판이 보이는 쪽(E·W·S). 앞면 기준 u(가로)·d(안쪽 깊이) → 세계 좌표 ---------- */
function facade(o) {
  const F = o.face, w = o.w, dep = 4.2, h = o.style === 'hanok' ? 2.6 : 3.2;
  const at = (u, d) => F === 'E' ? { x: o.x - d, z: o.z + u } : F === 'W' ? { x: o.x + d, z: o.z - u } : F === 'N' ? { x: o.x - u, z: o.z + d } : { x: o.x + u, z: o.z - d };
  const bx = (u, d, y, ww, hh, dd, col) => { const p = at(u, d); if (F === 'S' || F === 'N') W.box(Z, p.x, y, p.z, ww, hh, dd, col); else W.box(Z, p.x, y, p.z, dd, hh, ww, col); };
  bx(0, dep / 2, 0, w, h, dep, o.wall);
  bx(-w * .26, .03, 0, .95, 1.95, .08, o.trim); bx(-w * .26, .07, .1, .78, 1.7, .04, 0x3a3f47);           // 문(닫힘)
  bx(w * .18, .04, .75, w * .42, 1.15, .06, o.trim); bx(w * .18, .08, .82, w * .42 - .16, 1.0, .04, C.glass); // 창
  if (o.style === 'hanok') { const p = at(0, dep / 2); W.ridge(Z, p.x, h, p.z, w + 1.0, 1.25, dep + 1.0, .82, C.tile, F === 'S' || F === 'N' ? 0 : Math.PI / 2); for (let i = 0; i <= 3; i++) bx(-w / 2 + .15 + i * (w - .3) / 3, .06, 0, .18, h, .12, o.trim); }
  else bx(0, dep / 2, h, w + .1, .28, dep + .1, o.trim);
  const sp = at(0, -.08), face = F;
  W.sign(G.outG, o.name, sp.x, h - .45 + (o.style === 'hanok' ? 0 : .2), sp.z, face, { w: Math.min(w - .2, .5 + o.name.length * .36), h: .5, bg: o.sign[0], fg: o.sign[1], border: true });
  if (o.since) { const p2 = at(w * .18, -.1); W.sign(G.outG, o.since + '부터', p2.x, 2.12, p2.z, face, { w: 1.3, h: .26, bg: 0xf4ecd8, fg: 0x3b2a20 }); }
  const front = at(0, -1.3), pl = shopInfo(o.id);
  G.addThing({ id: 'real:' + o.id, label: o.name, aria: o.name + ' 간판 보기', x: at(-w * .26, 0).x, z: at(-w * .26, 0).z, ringY: .04, ringR: .45, hitY: 1.2, hit: [1.4, 2.4, 1.4], labelY: 2.4, reach: 10, solid: true,
    ax: front.x, az: front.z, ah: F === 'E' ? -Math.PI / 2 : F === 'W' ? Math.PI / 2 : F === 'N' ? 0 : Math.PI, enabled: () => true,
    act: () => { G.hint(o.name + ' · ' + (pl ? pl.desc : '게임에서는 겉모습과 간판만 있어요'), 6200); G.emit('realShop', o.id); } });
}
R.shops.forEach(facade);

/* ---------- 자하문로5길 골목 입구 표지(자하문로를 북쪽으로 걷는 사람이 읽는다) ---------- */
W.cyl(Z, -71.2, 0, -12.5, .05, 3.6, 0x4a4f57, 8); W.box(Z, -72.6, 3.55, -12.5, 2.8, .08, .08, 0x4a4f57);
W.sign(G.outG, '← 자하문로5길 · 토속촌 삼계탕', -72.6, 3.2, -12.46, 'S', { w: 2.8, h: .46, bg: 0x2f4b6e, fg: 0xfff3d6 });


/* ---------- 율곡로 동쪽(실제 지도 대조, data.js realMap.east) ----------
   안국동사거리에서 북쪽 감고당길(왼편 열린송현녹지광장)과 남쪽 우정국로(조계사 일주문)만 걷는다.
   범위 밖 길(삼청로·북촌로·율곡로 동쪽)은 입구를 화분으로 막고 표지로 알린다: 보이지 않는 벽이 생기지 않게 */
const EA = R.east, X0 = EA.cross, PK = EA.park, MU = EA.museum, PMe = HG.plazaMap, ea = on => { if (PMe && PMe.inEA) PMe.eaOn = on; };   // ea(true) 동안 숫자로 적은 자리는 실제 동서 거리로(east-real.js)
const gmg = D.walk.find(r => r.id === 'gmg'), ujg = D.walk.find(r => r.id === 'ujg');
const GREY = 0x4a4f57, ALLEY = 0xd3ccbc, INK = 0x2f4b6e, HANJI = 0xfff3d6;
const planter = (x, z) => { if (W.potProp && W.potProp(Z, x, z, 1.4)) return; W.cyl(Z, x, 0, z, .42, .55, 0x9c6b4a, 10, 1.15); W.ball(Z, x, .95, z, .55, .5, .55, C.leafD); };   // CC0 화분 모형(KayKit), 없으면 예전 모양
const post = (x, z, h) => { W.cyl(Z, x, 0, z, .05, h, GREY, 8); };
/* 바닥: 율곡로 남쪽 보도, 우정국로(차도 가운데 줄), 감고당길(공원 북쪽 끝 너머까지 조금 더 보이게) */
ea(true); W.box(Z, 80, -.2, 20, 40, .2, 24, 0xc9c4b8); ea(false);
W.box(Z, (ujg.x1 + ujg.x2) / 2, -.2, (8 + ujg.z2 + 1) / 2, ujg.x2 - ujg.x1 + 4, .2, ujg.z2 + 1 - 8, 0xc9c4b8);   // 우정국로 양쪽 보도(조계사 앞을 지나 남쪽으로)
W.roadBand(Z, (ujg.x1 + ujg.x2) / 2, (ujg.z1 + ujg.z2) / 2 + 4, 3.0, ujg.z2 - ujg.z1, 'z');
W.box(Z, (gmg.x1 + gmg.x2) / 2, -.2, (gmg.z1 - .8) / 2, gmg.x2 - gmg.x1 + .2, .205, -.8 - gmg.z1, ALLEY);   // 12-10: 위쪽은 비스듬한 선분 길(east-real.js)
W.zebra(Z, X0, 3.5, 4.0, 4.6, 'x');                                   // 안국동사거리: 율곡로를 남북으로 건너는 횡단보도
ea(true); W.box(Z, 103, -.25, -12, 16, .2, 26, 0xbfb8a8); ea(false);
/* 열린송현녹지광장: 넓은 잔디와 가장자리 나무. 걷는 길은 공원 옆 보도(율곡로 북쪽 보도, 감고당길)라서 가장자리에 낮은 산울타리를 둔다 */
W.box(Z, (PK.x1 + PK.x2) / 2, -.2, (PK.z1 + PK.z2) / 2, PK.x2 - PK.x1, .26, PK.z2 - PK.z1, C.grass);
W.box(Z, (PK.x1 + PK.x2) / 2, 0, PK.z2 - .22, PK.x2 - PK.x1, .45, .36, C.leafD);
W.box(Z, PK.x2 - .22, 0, (PK.z1 + PK.z2) / 2, .36, .45, PK.z2 - PK.z1, C.leafD);
ea(true);
[[57.4, -14.6, 1], [60.8, -15.4, .9], [64.6, -14.8, 1.05], [68.4, -15.2, .9], [56.6, -10.2, .95], [56.9, -5.2, .85], [70.6, -14.2, .8]].forEach(a => W.tree(Z, a[0], a[1], a[2]));
post(71.6, -2.1, 1.5); post(73.4 - 1.2, -6.2, 1.5);
W.sign(G.outG, '열린송현녹지광장', 68.6, 1.28, -1.3, 'S', { w: 2.6, h: .44, bg: 0x2f5d50, fg: HANJI, border: true });
ea(false);
W.sign(G.outG, '열린송현녹지광장', PK.x2 + .02, 1.28, -6.2, 'E', { w: 2.6, h: .44, bg: 0x2f5d50, fg: HANJI, border: true });
/* 서울공예박물관(감고당길 동쪽) */
W.bldg(Z, (MU.x1 + MU.x2) / 2, (MU.z1 + MU.z2) / 2, MU.x2 - MU.x1, MU.z2 - MU.z1, 6.5, 0xd9d3c8);
W.sign(G.outG, '서울공예박물관', MU.x1 - .04, 3.2, -9.6, 'W', { w: 2.4, h: .4, bg: 0xf4f1ea, fg: 0x23262b, border: true });
W.sign(G.outG, '서울공예박물관', (MU.x1 + MU.x2) / 2, 3.2, MU.z2 + .04, 'S', { w: 2.4, h: .4, bg: 0xf4f1ea, fg: 0x23262b, border: true });
/* 안국역 출구(실제 순서: 1·6번은 안국동사거리 동쪽, 2번은 북촌로 서쪽) */
/* 안국동사거리 북동쪽 모퉁이 길 안내(동쪽으로 걷는 사람은 서쪽 면, 서쪽으로 걷는 사람은 동쪽 면을 읽는다) */
post(X0 + 2.5, -1.35, 3.0);
W.sign(G.outG, '← 감고당길 · 열린송현녹지광장', X0 + 2.46, 2.7, -1.35, 'W', { w: 2.9, h: .38, bg: 0x2f5d50, fg: HANJI });
W.sign(G.outG, '→ 우정국로 · 조계사 일주문', X0 + 2.46, 2.28, -1.35, 'W', { w: 2.9, h: .38, bg: 0x2a2018, fg: 0xf1d9a0 });
W.sign(G.outG, '→ 감고당길 · 열린송현녹지광장', X0 + 2.54, 2.7, -1.35, 'E', { w: 2.9, h: .38, bg: 0x2f5d50, fg: HANJI });
W.sign(G.outG, '← 우정국로 · 조계사 일주문', X0 + 2.54, 2.28, -1.35, 'E', { w: 2.9, h: .38, bg: 0x2a2018, fg: 0xf1d9a0 });
/* 길 이름: 감고당길 입구(남쪽을 본다), 우정국로 입구(북쪽을 본다) */
W.sign(G.outG, '감고당길 (율곡로3길)', X0 + .1, 3.0, -1.0, 'S', { w: 2.3, h: .36, bg: INK, fg: HANJI });
post(X0 - 2.0, -1.0, 3.2); post(X0 + 2.2, -1.0, 3.2); W.box(Z, X0 + .1, 3.15, -1.0, 4.3, .08, .08, GREY);   // 기둥은 길 바깥 양쪽에
W.sign(G.outG, '우정국로 · 조계사 일주문', X0, 3.0, 8.15, 'N', { w: 2.4, h: .36, bg: 0x2a2018, fg: 0xf1d9a0 });
post(X0 - 2.2, 8.15, 3.2); post(X0 + 2.2, 8.15, 3.2); W.box(Z, X0, 3.15, 8.15, 4.5, .08, .08, GREY);
/* 범위 밖 길: 입구에 화분을 놓고 이름과 '범위 밖'을 적는다 */
EA.stubs.forEach(b => {
  W.box(Z, (b.x1 + b.x2) / 2, -.2, (b.z1 + b.z2) / 2, b.x2 - b.x1, .205, b.z2 - b.z1, ALLEY);
  for (let x = b.x1 + .5; x <= b.x2 - .4; x += 1.0) planter(x, -1.75);
  post((b.x1 + b.x2) / 2, -2.4, 2.2);
  W.sign(G.outG, b.name, (b.x1 + b.x2) / 2, 2.05, -2.36, 'S', { w: 2.0, h: .38, bg: INK, fg: HANJI });
  W.sign(G.outG, b.note, (b.x1 + b.x2) / 2, 1.66, -2.36, 'S', { w: Math.max(2.0, .3 + b.note.length * .17), h: .3, bg: 0xf4ecd8, fg: 0x3b2a20 });
});
if (EA.yulBar) {   // 12-10: 율곡로는 안국역 사거리를 지나 동쪽(창덕궁 쪽)으로 이어진다. 사거리 바로 동쪽에서 범위 밖
  const B = EA.yulBar; for (let k = -3.2; k <= 3.2; k += 1.05) planter(B.x + k * .5, B.z - k * .86);
  post(B.x + 2.2, B.z - 3.4, 2.3);
  W.sign(G.outG, '율곡로 동쪽 · 이번 미리보기 범위 밖', B.x + 2.16, 2.1, B.z - 3.4, 'W', { w: 3.0, h: .34, bg: 0xf4ecd8, fg: 0x3b2a20 });
  W.sign(G.outG, '← 안국역 · 광화문', B.x + 2.16, 1.72, B.z - 3.4, 'W', { w: 3.0, h: .34, bg: INK, fg: HANJI });
} else {
for (let z = -.55; z <= 7.7; z += 1.05) planter(EA.yulEnd + .55, z);         // 율곡로 동쪽 끝
post(EA.yulEnd + .55, 8.6, 2.3);
W.sign(G.outG, '율곡로 동쪽 · 이번 미리보기 범위 밖', EA.yulEnd + .51, 2.1, 8.6, 'W', { w: 3.0, h: .34, bg: 0xf4ecd8, fg: 0x3b2a20 });
W.sign(G.outG, '← 안국동사거리 · 광화문', EA.yulEnd + .51, 1.72, 8.6, 'W', { w: 3.0, h: .34, bg: INK, fg: HANJI });
}
/* 두 길의 끝: 화분 한 줄과 '여기까지' 표지(도착한 사람이 읽는 쪽). 돌아가는 길은 이정표를 누르거나 온 길로 */
if (!R.links) {   // 길 잇기 판(town27.js)에서는 감고당길이 정독도서관 앞까지 이어진다
for (let x = gmg.x1 + .45; x <= gmg.x2 - .3; x += 1.0) planter(x, gmg.z1 - .5);
post(X0 - 1.2, gmg.z1 - .5, 2.3);
W.sign(G.outG, '공원 북쪽 끝 · 이번 미리보기는 여기까지', X0 - 1.2, 2.12, gmg.z1 - .46, 'S', { w: 3.2, h: .34, bg: 0xf4ecd8, fg: 0x3b2a20 });
W.sign(G.outG, '돌아가는 길: 뒤로 → 안국동사거리 → 광화문', X0 - 1.2, 1.74, gmg.z1 - .46, 'S', { w: 3.2, h: .32, bg: INK, fg: HANJI });
}
for (let x = ujg.x1 + .45; x <= ujg.x2 - .3; x += 1.0) planter(x, ujg.z2 + .5);
post(X0 - 1.2, ujg.z2 + .5, 2.3);
W.sign(G.outG, '조계사 일주문 앞 · 이번 미리보기는 여기까지', X0 - 1.2, 2.12, ujg.z2 + .46, 'N', { w: 3.2, h: .34, bg: 0xf4ecd8, fg: 0x3b2a20 });
W.sign(G.outG, '돌아가는 길: 뒤로 → 안국동사거리 → 광화문', X0 - 1.2, 1.74, ujg.z2 + .46, 'N', { w: 3.2, h: .32, bg: INK, fg: HANJI });
/* 동십자각(경복궁 동남쪽 모퉁이 망루) 이름표: 율곡로를 동쪽으로 걸을 때 왼편 */
{ const wl = D.realMap && D.realMap.links && D.realMap.links.wall; W.sign(G.outG, '동십자각', wl && wl.eastLine ? 35.6 : 48.6, 5.4, wl && wl.eastLine ? -2.0 : -5.0, 'S', { w: 1.3, h: .36, bg: 0x1d1a18, fg: 0xe9c46a, border: true }); }

/* ---------- 따릉이 대여소(실제 이름·번호). 위치 안내용 글자만, 실제 로고·초록 디자인은 쓰지 않는다 ---------- */
const GREEN = 0x353a38;
function rack(st) {
  const h = st.h || 0, ux = Math.cos(h), uz = -Math.sin(h);   // 거치대가 늘어선 방향
  W.box(Z, st.x, 0, st.z, h ? .5 : 3.4, .08, h ? 3.4 : .5, 0x4a4f57);
  for (let i = -1; i <= 1; i++) { const x = st.x + ux * i * 1.0, z = st.z + uz * i * 1.0;
    W.box(Z, x, .08, z, h ? 1.3 : .06, .5, h ? .06 : 1.3, GREEN); W.cyl(Z, x, .08, z, .05, .7, 0x23262b, 6); }
  W.cyl(Z, st.x + ux * 2.0, 0, st.z + uz * 2.0, .05, 2.1, 0x4a4f57, 6);
  W.sign(G.outG, '따릉이 ' + st.no + ' · ' + st.name, st.x + ux * 2.0, 2.0, st.z + uz * 2.0, h ? 'S' : 'E', { w: 2.2, h: .32, bg: 0xf8f2e7, fg: 0x353a38, border: true });
}
R.bikeStations.filter(s => !s.game).forEach(rack);

/* ---------- 통인시장 입구: 게임 속 값 안내 ---------- */
W.cyl(Z, -69.3, 0, -41.6, .05, 1.7, 0x4a4f57, 6);
W.sign(G.outG, '시장 값은 게임 속 ‘냥’이에요', -69.26, 1.62, -41.6, 'E', { w: 2.2, h: .3, bg: 0xf4ecd8, fg: 0x3b2a20, border: true });
W.sign(G.outG, '실제 시장 도시락카페는 엽전(1개 500원)', -69.26, 1.3, -41.6, 'E', { w: 2.2, h: .26, bg: 0xf4ecd8, fg: 0x3b2a20 });

const m = W.flushZone(Z); if (m) G.outG.add(m);
api.realMap = { shops: R.shops.map(s => s.id), stations: R.bikeStations.length };
});
})();
