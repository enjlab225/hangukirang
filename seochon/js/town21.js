/* 한국이랑 · 서촌이랑 동네 기능 21: 실측 지도 미리보기의 실제 장소들(data.js realMap).
   - 실제 가게: 간판과 겉모습만(문은 열리지 않는다). 누르면 주소·업력 한 줄. 제휴·실내 체험으로 오해할 문구는 쓰지 않는다
   - 안국역 출구(1·2·6), 우정국로 바닥, 경복궁역 6·7번 출구 표지, 자하문로5길 골목 표지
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
  const at = (u, d) => F === 'E' ? { x: o.x - d, z: o.z + u } : F === 'W' ? { x: o.x + d, z: o.z - u } : { x: o.x + u, z: o.z - d };
  const bx = (u, d, y, ww, hh, dd, col) => { const p = at(u, d); if (F === 'S') W.box(Z, p.x, y, p.z, ww, hh, dd, col); else W.box(Z, p.x, y, p.z, dd, hh, ww, col); };
  bx(0, dep / 2, 0, w, h, dep, o.wall);
  bx(-w * .26, .03, 0, .95, 1.95, .08, o.trim); bx(-w * .26, .07, .1, .78, 1.7, .04, 0x3a3f47);           // 문(닫힘)
  bx(w * .18, .04, .75, w * .42, 1.15, .06, o.trim); bx(w * .18, .08, .82, w * .42 - .16, 1.0, .04, C.glass); // 창
  if (o.style === 'hanok') { const p = at(0, dep / 2); W.ridge(Z, p.x, h, p.z, w + 1.0, 1.25, dep + 1.0, .82, C.tile, F === 'S' ? 0 : Math.PI / 2); for (let i = 0; i <= 3; i++) bx(-w / 2 + .15 + i * (w - .3) / 3, .06, 0, .18, h, .12, o.trim); }
  else bx(0, dep / 2, h, w + .1, .28, dep + .1, o.trim);
  const sp = at(0, -.08), face = F;
  W.sign(G.outG, o.name, sp.x, h - .45 + (o.style === 'hanok' ? 0 : .2), sp.z, face, { w: Math.min(w - .2, .5 + o.name.length * .36), h: .5, bg: o.sign[0], fg: o.sign[1], border: true });
  if (o.since) { const p2 = at(w * .18, -.1); W.sign(G.outG, o.since + '부터', p2.x, 2.12, p2.z, face, { w: 1.3, h: .26, bg: 0xf4ecd8, fg: 0x3b2a20 }); }
  const front = at(0, -1.3), pl = shopInfo(o.id);
  G.addThing({ id: 'real:' + o.id, label: o.name, aria: o.name + ' 간판 보기', x: at(-w * .26, 0).x, z: at(-w * .26, 0).z, ringY: .04, ringR: .45, hitY: 1.2, hit: [1.4, 2.4, 1.4], labelY: 2.4, reach: 10, solid: true,
    ax: front.x, az: front.z, ah: F === 'E' ? -Math.PI / 2 : F === 'W' ? Math.PI / 2 : Math.PI, enabled: () => true,
    act: () => G.hint(o.name + ' · ' + (pl ? pl.desc : '게임에서는 겉모습과 간판만 있어요'), 6200) });
}
R.shops.forEach(facade);

/* ---------- 자하문로5길 골목 입구 표지(자하문로를 북쪽으로 걷는 사람이 읽는다) ---------- */
W.cyl(Z, -71.2, 0, -12.5, .05, 3.6, 0x4a4f57, 8); W.box(Z, -72.6, 3.55, -12.5, 2.8, .08, .08, 0x4a4f57);
W.sign(G.outG, '← 자하문로5길 · 토속촌 삼계탕', -72.6, 3.2, -12.46, 'S', { w: 2.8, h: .46, bg: 0x2f4b6e, fg: 0xfff3d6 });

/* ---------- 경복궁역 6·7번 출구 표지(사직로 남쪽) ---------- */
W.sign(G.outG, '6번 출구', -44.16, 1.95, 8.75, 'E', { w: .9, h: .3, bg: 0xf08a24, fg: 0xffffff });
W.cyl(Z, -76.6, 0, 8.6, .05, 2.5, 0x4a4f57, 8); W.sign(G.outG, '경복궁역 7번 출구', -76.52, 2.3, 8.6, 'E', { w: 1.9, h: .36, bg: 0xf08a24, fg: 0xffffff });

/* ---------- 율곡로 동쪽: 안국역 출구와 우정국로 ---------- */
W.box(Z, 80, -.2, 20, 40, .2, 24, 0xc9c4b8);                       // 율곡로 남쪽 보도와 조계사 앞
W.roadBand(Z, 86.5, 17.5, 3.2, 19, 'z');                            // 우정국로 차도(가운데 한 줄만 그린다)
W.box(Z, 103, -.25, -12, 16, .2, 26, 0xbfb8a8);
function exitCanopy(x, z, side, label, sub) {   // side: 1이면 남쪽 보도(북쪽을 본다), -1이면 북쪽 보도
  W.box(Z, x, 0, z, 3.0, 2.4, .1, C.glass); W.box(Z, x - 1.45, 0, z - side * .9, .1, 2.4, 1.8, C.glass); W.box(Z, x + 1.45, 0, z - side * .9, .1, 2.4, 1.8, C.glass);
  W.box(Z, x, 2.4, z - side * .9, 3.4, .14, 2.3, 0x4a4f57);
  W.cyl(Z, x + 1.9, 0, z - side * .2, .05, 2.6, 0x4a4f57, 8);
  W.sign(G.outG, label, x + 1.9 + .04, 2.38, z - side * .2, 'E', { w: 1.6, h: .34, bg: 0xf08a24, fg: 0xffffff });
  if (sub) W.sign(G.outG, sub, x + 1.9 + .04, 2.0, z - side * .2, 'E', { w: 1.6, h: .3, bg: 0x2f4b6e, fg: 0xfff3d6 });
}
exitCanopy(92.4, -2.6, -1, '안국역 1번 출구', '서울공예박물관');
exitCanopy(103.2, -2.6, -1, '안국역 2번 출구', '↑ 북촌 · 헌법재판소');
exitCanopy(90.6, 9.6, 1, '안국역 6번 출구', '↓ 조계사 · 인사동');
W.cyl(Z, 88.9, 0, 8.6, .05, 3.6, 0x4a4f57, 8); W.box(Z, 87.6, 3.55, 8.6, 2.6, .08, .08, 0x4a4f57);
W.sign(G.outG, '↓ 우정국로 · 조계사', 87.6, 3.2, 8.56, 'N', { w: 2.4, h: .44, bg: 0x2a2018, fg: 0xf1d9a0 });
W.cyl(Z, 101.6, 0, -1.6, .05, 3.6, 0x4a4f57, 8); W.box(Z, 98.4, 3.55, -1.6, 6.4, .08, .08, 0x4a4f57);
W.sign(G.outG, '↑ 북촌로 · 북촌', 98.4, 3.2, -1.56, 'S', { w: 2.4, h: .44, bg: 0x2f5d50, fg: 0xfff3d6 });
/* 동십자각(경복궁 동남쪽 모퉁이 망루) 이름표: 율곡로를 동쪽으로 걸을 때 왼편 */
W.sign(G.outG, '동십자각', 48.6, 5.4, -5.0, 'S', { w: 1.3, h: .36, bg: 0x1d1a18, fg: 0xe9c46a, border: true });

/* ---------- 따릉이 대여소(실제 이름·번호) ---------- */
const GREEN = 0x3fae5a;
function rack(st) {
  const h = st.h || 0, ux = Math.cos(h), uz = -Math.sin(h);   // 거치대가 늘어선 방향
  W.box(Z, st.x, 0, st.z, h ? .5 : 3.4, .08, h ? 3.4 : .5, 0x4a4f57);
  for (let i = -1; i <= 1; i++) { const x = st.x + ux * i * 1.0, z = st.z + uz * i * 1.0;
    W.box(Z, x, .08, z, h ? 1.3 : .06, .5, h ? .06 : 1.3, GREEN); W.cyl(Z, x, .08, z, .05, .7, 0x23262b, 6); }
  W.cyl(Z, st.x + ux * 2.0, 0, st.z + uz * 2.0, .05, 2.1, 0x4a4f57, 6);
  W.sign(G.outG, '따릉이 ' + st.no + ' · ' + st.name, st.x + ux * 2.0, 2.0, st.z + uz * 2.0, h ? 'S' : 'E', { w: 2.2, h: .32, bg: GREEN, fg: 0xffffff });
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
