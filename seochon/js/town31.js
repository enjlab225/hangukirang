/* 한국이랑 · 서촌이랑 동네 기능 31: 대전이랑 첫 판 — 대전 원도심 중앙로(데이터 dj.js, 코스 · 장소 카드 daejeon/js/city.js)
   대전역 서광장(동쪽 끝) → 중앙시장 골목(북쪽) → 대전천 · 목척교 → 중앙로역 → 으능정이 문화의 거리(북쪽, 빛 지붕) → 옛 충남도청(서쪽 끝)
   - 건물은 서촌과 같은 단순 도형이다. 실제 가게 상호는 쓰지 않는다(시장 노점 · 간식은 가상)
   - 대전역 KTX 문: 서울(광화문광장)로 돌아가기. 서촌에서는 검색의 '입구로 바로 가기'로 대전역에 온다
   - 장소 앞에 걸어 들어오면 도착(arrive)으로 친다(오늘의 미션 town23이 듣는다) */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, C = W.C, P = G.P, S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn, DJ = D.daejeon;
if (!DJ || !DJ.on) { api.daejeon = { on: false }; return; }
const Z = 'dj31', OUT = G.outG, PI = Math.PI, O = DJ.O, L = DJ.L;
const box = (x, y, z, sx, sy, sz, col) => W.box(Z, O.x + x, y, O.z + z, sx, sy, sz, col);
const cyl = (x, y, z, r, h, col, n) => W.cyl(Z, O.x + x, y, O.z + z, r, h, col, n || 10);
const sign = (t, x, y, z, face, o) => W.sign(OUT, t, O.x + x, y, O.z + z, face, o);
const inDJ = (x, z) => D.walk.some(r => r.dj && x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2);
const GREY = 0x4a4f57, WALK = 0xc8c3b7, ROADC = 0x6f716c, HANJI = 0xfff3d6, INK = 0x2f4b6e;
let seed = 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = L.road, RV = L.river;

/* ---------- 땅 · 차도 · 보도 ---------- */
box(-102, -.62, -10, 276, .57, 190, C.base); box(144, -.62, -10, 192, .57, 190, C.base);        // 대전천 양쪽 땅
const floor = (x1, x2, z1, z2, col, h) => box((x1 + x2) / 2, -.2, (z1 + z2) / 2, x2 - x1 + .3, h || .212, z2 - z1 + .3, col);
floor(R.x1, R.x2 + .5, R.zN - R.walk, R.zN, WALK); floor(R.x1, R.x2 + .5, R.zS, R.zS + R.walk, WALK);
floor(L.plaza.x1, L.plaza.x2, L.plaza.z1, L.plaza.z2, 0xd6d0c2); floor(L.dosi.x1, L.dosi.x2 + .5, -24, 24, 0xd2cbb9);
floor(L.market.x1, L.market.x2, L.market.z1, R.zN - R.walk, 0xbdb6a6); floor(L.eun.x1, L.eun.x2, L.eun.z1, R.zN - R.walk, 0xc9b9a6);
const RW = R.zS - R.zN;
box((R.x1 + R.x2) / 2, -.24, 0, R.x2 - R.x1 + 12, .2, RW, ROADC);
[-RW / 3, 0, RW / 3].forEach((z, i) => W.roadBand(Z, O.x + (R.x1 + R.x2) / 2 + 6, O.z + z, R.x2 - R.x1 + 12, i === 1 ? .01 : RW / 3, 'x'));
box((R.x1 + R.x2) / 2 + 6, -.02, 0, R.x2 - R.x1 + 12, .02, .22, 0xe2b33c);                   // 가운데 노란 선
L.cross.forEach(x => W.zebra(Z, O.x + x, O.z, 4.4, RW, 'z'));
for (let x = R.x1 + 4; x < R.x2; x += 9) if (Math.abs(x - (RV.x1 + RV.x2) / 2) > 9 && !L.cross.some(c => Math.abs(c - x) < 4)) [R.zN + .45, R.zS - .45].forEach(z => W.tree(Z, O.x + x, O.z + z, .85));   // 가로수(차도 가장자리)

/* ---------- 대전천과 목척교 ---------- */
const water = new THREE.Mesh(new THREE.PlaneGeometry(RV.x2 - RV.x1 - 2, 190), new THREE.MeshBasicMaterial({ color: 0x6f95a3 }));
water.rotation.x = -PI / 2; water.position.set(O.x + (RV.x1 + RV.x2) / 2, -2.2, O.z - 10); OUT.add(water);
[RV.x1, RV.x2].forEach(x => box(x, -2.4, -10, 1.6, 2.2, 190, 0x9a9384));                       // 둑
[RV.x1 + 2, RV.x2 - 2].forEach(x => box(x, -2.35, -10, 2.4, .3, 190, 0x8fa07a));               // 둔치 풀
box((RV.x1 + RV.x2) / 2, -1.0, 0, RV.x2 - RV.x1 + 1, .8, 2 * (R.zS + R.walk) + .6, 0xb4ad9c); // 다리 몸
[-1, 1].forEach(s => { const z = s * (R.zS + R.walk + .15);
  box((RV.x1 + RV.x2) / 2, 0, z, RV.x2 - RV.x1 + 1, .12, .3, 0xd7d2c6); box((RV.x1 + RV.x2) / 2, .95, z, RV.x2 - RV.x1 + 1, .08, .14, 0xe9e5dc);
  for (let x = RV.x1; x <= RV.x2 + .1; x += 1.5) box(x, 0, z, .08, .95, .08, 0xe9e5dc);
  [RV.x1 + 1, RV.x2 - 1].forEach(x => { cyl(x, 0, z, .07, 4.2, GREY, 8); box(x, 4.2, z - s * .3, .5, .14, .9, 0xf2efe6); }); });
sign('목척교', RV.x2 + .3, 2.0, R.zS + R.walk + .2, 'E', { w: 1.4, h: .45, bg: INK, fg: HANJI });
sign('대전천', (RV.x1 + RV.x2) / 2, .9, -12, 'S', { w: 1.6, h: .5, bg: 0x2a2018, fg: 0xf1d9a0, border: true });

/* ---------- 중앙로 양옆 건물(시장 · 으능정이 골목, 대전천은 비운다) ---------- */
const SUB = [L.subway.x - 3, L.subway.x + 3.6];
const gapN = [[L.market.x1 - 1.6, L.market.x2 + 1.6], [L.eun.x1 - 1.4, L.eun.x2 + 1.4], [RV.x1 - 2, RV.x2 + 2], SUB], gapS = [[RV.x1 - 2, RV.x2 + 2], SUB];
const COLS = [0xd8d1c2, 0xc6ccd0, 0xcdd3d6, 0xbfb6a4, 0xd2c5b0, 0xa9b4b8, 0xe0dacb];
[-1, 1].forEach(s => {
  const gaps = s < 0 ? gapN : gapS, z0 = s < 0 ? R.zN - R.walk - .4 : R.zS + R.walk + .4;
  let x = R.x1 + 2;
  while (x < R.x2 - 4) {
    const w = 7 + Math.floor(rnd() * 7);
    if (gaps.some(g => x + w > g[0] && x < g[1])) { x = gaps.find(g => x + w > g[0] && x < g[1])[1]; continue; }
    const d = 9 + rnd() * 6, h = 7 + Math.floor(rnd() * 5) * 3.2;
    W.bldg(Z, O.x + x + w / 2, O.z + z0 + s * d / 2, w - .4, d, h, COLS[Math.floor(rnd() * COLS.length)]);
    box(x + w / 2, 0, z0 + s * .12, w - .6, 2.6, .2, 0x3d4550);                               // 1층 가게 유리
    box(x + w / 2, 2.7, z0 + s * .3, w - 1, .7, .12, [0x9d5144, 0x526454, 0x2f4b6e, 0xdba85f][Math.floor(rnd() * 4)]);   // 이름 없는 간판 띠
    x += w;
  }
});

/* ---------- 대전역(동쪽 끝): 유리 역사, 서광장 ---------- */
(function station() {
  const x = L.station.x;
  box(x + 6, 0, 0, 12, 13, 56, 0x8fa6b2); box(x, 0, 0, .3, 12.4, 46, 0x3d5560);                // 역사 몸 · 서쪽 유리면
  for (let z = -22; z <= 22.1; z += 4.4) box(x - .1, 0, z, .25, 12.6, .3, 0xe9e5dc);           // 유리 기둥 줄
  box(x - 2, 12.4, 0, 5, .5, 50, 0xe9e5dc); box(x - 5, 4.6, 0, 3, .3, 20, 0xd8d4ca);              // 지붕 차양 · 입구 차양
  [-8, 8].forEach(z => cyl(x - 6.2, 0, z, .14, 4.6, 0xd8d4ca, 8));
  box(x - .4, 0, 0, .3, 3.4, 9, 0x23303a);                                                      // 문
  sign('대전역  DAEJEON STATION', x - .5, 9.6, 0, 'W', { w: 7.4, h: 1.1, bg: 0x1f3a5f, fg: 0xffffff });
  box(L.plaza.x1 + 8, 0, -14, 6, .45, 6, 0x8fa07a); box(L.plaza.x1 + 8, 0, 14, 6, .45, 6, 0x8fa07a);   // 광장 화단
  [-14, 14].forEach(z => W.tree(Z, O.x + L.plaza.x1 + 8, O.z + z, 1.0));
  D.blocks.push({ id: 'djbed1', x1: O.x + L.plaza.x1 + 5, x2: O.x + L.plaza.x1 + 11, z1: O.z - 17, z2: O.z - 11 }, { id: 'djbed2', x1: O.x + L.plaza.x1 + 5, x2: O.x + L.plaza.x1 + 11, z1: O.z + 11, z2: O.z + 17 });
})();

/* ---------- 대전중앙시장 골목(북쪽): 입구 문, 양쪽 노점, 천막 지붕 ---------- */
(function market() {
  const M = L.market, cx = (M.x1 + M.x2) / 2, zg = R.zN - R.walk - .6;
  [M.x1 - .5, M.x2 + .5].forEach(x => box(x, 0, zg, .7, 5.6, .7, 0x8a5a33));
  box(cx, 5.2, zg, M.x2 - M.x1 + 2, 1.1, .8, 0x9d5144);
  sign('대전중앙시장', cx, 5.75, zg + .45, 'S', { w: 5.6, h: .9, bg: 0x9d5144, fg: 0xfff3d6 });
  box(cx, 5.0, (M.z1 + zg) / 2, M.x2 - M.x1 + 6, .15, zg - M.z1, 0xe9dcc0);                         // 아케이드 지붕(반투명 느낌으로 밝게)
  for (let z = zg - 4; z > M.z1 + 1; z -= 6) [M.x1 - .3, M.x2 + .3].forEach(x => cyl(x, 0, z, .1, 5, GREY, 6));
  const goods = [0xc8402f, 0xe2b33c, 0x5f7d5a, 0xd99a4a, 0x8a5a33, 0xf4ecd8, 0x7a2f5a];
  [-1, 1].forEach(s => { const xs = s < 0 ? M.x1 - 2 : M.x2 + 2;
    for (let z = zg - 3; z > M.z1 + 2; z -= 4.2) {
      if (s > 0 && Math.abs(z - L.stall.z) < 3) continue;                                         // 꽈배기 노점 자리
      box(xs, 0, z, 3.2, 3.4, 3.8, 0xb9ae98); box(xs - s * 1.7, .8, z, .9, .1, 3.4, 0xa58a64);   // 가게 칸 · 좌판
      for (let k = 0; k < 6; k++) box(xs - s * 1.7 + (rnd() - .5) * .5, .9, z - 1.4 + k * .55, .3, .22, .3, goods[Math.floor(rnd() * goods.length)]);
      box(xs - s * 1.9, 3.0, z, 1.2, .1, 3.8, [0xc8402f, 0x2f6b8a, 0xe2b33c][Math.floor(rnd() * 3)]);   // 천막 차양
    } });
  sign('쉼터 의자', M.x1 + .3, 2.2, -29, 'S', { w: 1.6, h: .4, bg: INK, fg: HANJI });
})();

/* 꽈배기 노점(가상): 누르면 값, 사면 봉투. 쉼터 의자에 앉아 펼쳐 먹는다 */
const ST = L.stall, FOOD = D.cartFoods.find(f => f.id === 'djtwist');
box(ST.x + .6, 0, ST.z, 2.4, 1.0, 3.6, 0xb5762f); box(ST.x + .6, 1.0, ST.z, 2.5, .08, 3.7, 0xe2c79a);
for (let k = 0; k < 8; k++) box(ST.x + .2 + (k % 2) * .35, 1.08, ST.z - 1.2 + k * .32, .32, .07, .14, 0xd9a04e);
box(ST.x + 1.6, 3.0, ST.z, 2.4, .1, 4.2, 0xe2b33c);
sign('꽈배기 · 3개 ' + FOOD.price + '냥', ST.x - .62, 2.35, ST.z, 'W', { w: 2.4, h: .55, bg: 0xfff3d6, fg: 0x5a3a1a, border: true });
const vend = W.buildAvatar({ top: 0x2f6b8a, pants: 0x3a3f47, shoe: 0x2a2320, hair: 0x2a2320, apron: 0xf4ecd8, hat: 0xf4ecd8 });
vend.root.position.set(O.x + ST.x + 1.8, 0, O.z + ST.z); vend.root.rotation.y = -PI / 2; OUT.add(vend.root);
const pose = { speed: 0, phase: 0, gait: 0, time: 0, reachL: 0, reachR: 0, bow: 0, look: 0, headY: 0, wave: 0 }; W.poseAvatar(vend, pose);
let stallOpen = false, job = null;
G.addThing({ id: 'dj:stall', label: '꽈배기 노점', aria: '꽈배기 노점 값 보기', x: O.x + ST.x + .6, z: O.z + ST.z, ringY: 1.1, ringR: .8, hitY: 1.2, hit: [2.4, 2.4, 3.6], labelY: 2.9, reach: 12, solid: true,
  ax: O.x + L.market.x2 - .5, az: O.z + ST.z, ah: PI / 2, enabled: () => true, act: () => { stallOpen = true; G.hideHint(); G.renderCtx(); } });
function buy() {
  if (job) return;
  if (S.bags.length >= D.maxBags) { G.hint(G.TX.bagFull); return; }
  const id = 'bag-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36), r = G.charge(id, FOOD.price);
  if (r === 'short') { G.hint(G.shortMsg(FOOD.price, FOOD.item), 5200); return; } if (r !== 'ok') return;
  G.coinDelta('-' + FOOD.price); G.sfx.coin(); job = { t: 0, id }; api.addBag(FOOD.id, id); G.renderCtx();
}
hooks.ctx.push(ctx => {
  if (!stallOpen) return false;
  const w = el('span', 'what wide'); w.appendChild(el('b', '', '꽈배기 노점 · ')); w.appendChild(document.createTextNode(job ? '꽈배기를 종이봉투에 담았어요. 시장 쉼터 의자에 앉아 펼쳐 먹어요' : '갓 튀긴 꽈배기 세 개 한 봉 ' + FOOD.price + '냥(게임 속 가게)'));
  ctx.appendChild(w);
  if (!job) ctx.appendChild(btn('go', '꽈배기 ' + FOOD.price + '냥', buy));
  ctx.appendChild(btn('sub', '닫기', () => { stallOpen = false; job = null; G.renderCtx(); })); return true;
});

/* ---------- 중앙로역 출입구(북 · 남 보도 바깥쪽) ---------- */
[-1, 1].forEach(s => { const z = s < 0 ? R.zN - R.walk - 1.6 : R.zS + R.walk + 1.6, x = L.subway.x;
  box(x, 0, z, 4.2, 2.8, 2.6, 0x5b6f7c); box(x, 2.8, z, 4.6, .18, 3.0, 0xe9e5dc); box(x, 0, z - s * 1.31, 2.2, 2.3, .06, 0x1d2328);
  sign('중앙로역 Jungangno', x, 3.35, z - s * 1.4, s < 0 ? 'S' : 'N', { w: 3.4, h: .5, bg: 0x2f6b8a, fg: 0xffffff }); });
(function pole() { const x = L.subway.x + 2.6, z = R.zN - R.walk + .3; cyl(x, 0, z, .05, 3.4, GREY, 8);
  sign('중앙로역', x + .05, 3.0, z, 'E', { w: 1.6, h: .44, bg: 0x2f6b8a, fg: 0xffffff }); })();

/* ---------- 으능정이 문화의 거리(북쪽 골목): 머리 위 빛 지붕 ---------- */
const EU = L.eun, ecx = (EU.x1 + EU.x2) / 2, ez2 = R.zN - R.walk - 1.5;
[-1, 1].forEach(s => { const xs = s < 0 ? EU.x1 - 1.4 : EU.x2 + 1.4;
  for (let z = ez2 - 2; z > EU.z1; z -= 8) { const h = 8 + Math.floor(rnd() * 4) * 3; W.bldg(Z, O.x + xs + s * 4, O.z + z - 3.5, 9, 7.6, h, COLS[Math.floor(rnd() * COLS.length)]);
    box(xs, 0, z - 3.5, .2, 2.6, 6.4, 0x3d4550); box(xs + s * .1, 2.7, z - 3.5, .14, .6, 5.6, [0xc8402f, 0xe2b33c, 0x5f7d5a, 0x8fd0f0][Math.floor(rnd() * 4)]); } });
const LEN = ez2 - EU.z1 - 4, skyC = document.createElement('canvas'); skyC.width = 512; skyC.height = 64;
const skyT = new THREE.CanvasTexture(skyC), skyX = skyC.getContext('2d');
function paintSky(t) {
  const g = skyX.createLinearGradient(0, 0, 512, 0);
  for (let i = 0; i <= 6; i++) { const h = (t * 40 + i * 60) % 360; g.addColorStop(i / 6, 'hsl(' + h + ',70%,' + (58 + 8 * Math.sin(t + i)) + '%)'); }
  skyX.fillStyle = g; skyX.fillRect(0, 0, 512, 64);
  skyX.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 24; i++) { const x = (i * 23 + t * 30) % 540 - 14; skyX.beginPath(); skyX.arc(x, 16 + (i % 3) * 16, 3 + 2 * Math.sin(t * 2 + i), 0, 7); skyX.fill(); }   // 흐르는 빛 점(글자는 넣지 않는다: 아래에서 보면 뒤집혀 보여서)
  skyT.needsUpdate = true;
}
paintSky(0);
const sky = new THREE.Mesh(new THREE.PlaneGeometry(LEN, EU.x2 - EU.x1 + 2), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.DoubleSide }));
sky.rotation.set(PI / 2, 0, PI / 2); sky.position.set(O.x + ecx, 9.5, O.z + ez2 - 2 - LEN / 2); OUT.add(sky);
for (let z = ez2 - 2; z > EU.z1 + 2; z -= 7) [EU.x1 - .2, EU.x2 + .2].forEach(x => cyl(x, 0, z, .12, 9.5, 0x7d868c, 8));
sign('으능정이 문화의 거리', ecx, 4.2, ez2 + .3, 'S', { w: 5.2, h: .7, bg: 0x2a2018, fg: 0xf1d9a0, border: true });
sign('빵 골목 · 은행동 →', EU.x2 + .2, 2.4, ez2 - 20, 'E', { w: 2.6, h: .45, bg: INK, fg: HANJI });

/* ---------- 옛 충남도청(서쪽 끝, 동쪽을 본다) ---------- */
(function dosi() {
  const x = L.dosi.front, TAN = 0xc8b38c, TAND = 0xa8926a, WIN = 0x3a3f44;
  box(x - 7, 0, 0, 14, 11, 54, TAN); box(x - 7, 11, 0, 14.4, .5, 54.4, TAND);
  box(x - 2.5, 0, 0, 5, 16, 12, TAN); box(x - 2.5, 16, 0, 5.4, .6, 12.4, TAND);              // 가운데 탑 부분
  box(x + 1.2, 0, 0, 3.2, 4.2, 8, TAND); box(x + 1.2, 4.2, 0, 3.6, .4, 8.6, 0xd7c8a6);         // 현관 포치
  [-3, 3].forEach(z => cyl(x + 2.6, 0, z, .3, 4.2, 0xd7c8a6, 10));
  for (let fl = 0; fl < 3; fl++) for (let z = -25; z <= 25.1; z += 2.6) if (Math.abs(z) > 6.2 || fl > 0) box(x + .02, 1.6 + fl * 3.3, z, .1, 1.7, 1.2, WIN);
  for (let fl = 0; fl < 4; fl++) for (let z = -4.5; z <= 4.6; z += 3) box(x + .05, 5.2 + fl * 2.6, z, .1, 1.5, 1.1, WIN);
  box(x + .1, 0, 0, .1, 3.2, 3, 0x2a2420);                                                     // 정문
  sign('옛 충남도청 · 대전근현대사전시관', x + 3.6, 1.15, 10.4, 'E', { w: 4.4, h: .6, bg: 0x353a38, fg: 0xf1d9a0, border: true });
  box(x + 3.6, 0, 10.4, .3, .85, 4.2, 0x8a8375);
  [[-18, 1.2], [-9.6, .9], [9.6, .9], [18, 1.2]].forEach(a => { box(L.dosi.x1 + 3, -.1, a[0], 4.4, .5, 5.2, 0x8fa07a); W.pine(Z, O.x + L.dosi.x1 + 3, O.z + a[0], a[1]); });   // 앞뜰 화단과 소나무
  [[-18], [-9.6], [9.6], [18]].forEach(a => D.blocks.push({ id: 'djbed' + a[0], x1: O.x + L.dosi.x1 + .8, x2: O.x + L.dosi.x1 + 5.2, z1: O.z + a[0] - 2.6, z2: O.z + a[0] + 2.6 }));
})();

{ const m = W.flushZone(Z); if (m) OUT.add(m); }

/* ---------- 누르면 설명 ---------- */
const CARD = DJ.city.cards;
function info(id, name, x, z, hit, a, text) {
  G.addThing({ id: 'dj:' + id, label: name, aria: name + ' 설명 보기', x: O.x + x, z: O.z + z, ringY: .04, ringR: .001, hitY: hit[1] / 2, hit, labelY: hit[1] + .6, reach: 14, solid: true,
    ax: O.x + a[0], az: O.z + a[1], ah: a[2], enabled: () => true, act: () => { G.hint(name + ' · ' + text, 6400); G.emit('realSite', 'dj-' + id); } });
}
const addr = k => CARD[k].addrOk ? CARD[k].addr : CARD[k].addr + '(주소 확인 중)';
info('dosi', '옛 충남도청', L.dosi.front + 1, 0, [3, 4, 8], [L.dosi.x1 + 1.5, 0, -PI / 2], '1932년에 지은 충청남도 도청 건물이에요. 지금은 대전근현대사전시관(무료). 중앙로 끝에서 대전역을 마주 봐요. 관람은 10시부터(3~10월 19시, 11~2월 18시까지), 월요일 쉼 · 바뀔 수 있으니 공식 안내를 확인하세요. ' + addr('dosi'));
info('eun', '으능정이 빛 지붕', ecx, ez2 - 14, [6, 2, 4], [ecx, ez2 - 10, PI], '머리 위 긴 빛 지붕(대전 스카이로드, 길이 214m로 알려짐) 아래 상점가예요. 지금 켜는 시간은 확인 중이에요. 게임 속 가게와 빛 무늬는 분위기만 살렸어요');
info('river', '대전천 · 목척교', RV.x2 - 1, R.zS + R.walk + .2, [2, 1.2, .6], [RV.x2 - 1, R.zS + R.walk - 1, 0], '대전역과 원도심 사이를 흐르는 내예요. 중앙로가 목척교(길이 73m)로 건너요. 다리 밑으로 역전지하상가와 중앙로지하상가가 이어져요');

/* KTX 문: 서울(광화문광장)로 돌아가기 */
const SEOUL = { x: -2.6, z: 65.6, h: PI };
G.addThing({ id: 'dj:ktx', label: 'KTX 타는 곳', aria: 'KTX 타고 서울 광화문으로 돌아가기', x: O.x + L.station.x - .5, z: O.z, ringY: .04, ringR: 1.2, hitY: 1.7, hit: [1, 3.4, 9], labelY: 3.8, reach: 16,
  ax: O.x + L.plaza.x2 - 1, az: O.z, ah: PI / 2, enabled: () => true,
  act: () => { if (S.bags.length && S.bags.some(b => b.left > 0)) G.hint('봉투는 들고 타요', 2400); G.warp(SEOUL); setTimeout(() => G.hint('서울 광화문광장에 도착했어요. 대전은 검색에서 대전역을 골라 다시 갈 수 있어요', 5200), 700); } });

/* ---------- 도착(오늘의 미션) · 빛 지붕 · 노점 상인 ---------- */
const spots = D.places.filter(p => p.dj);
let at = null, lastPaint = 0;
hooks.update.push(dt => {
  const here = P.z > O.z - 200;
  if (here !== sky.visible) { sky.visible = here; water.visible = here; vend.root.visible = here; }
  if (!here) { if (stallOpen) { stallOpen = false; job = null; } at = null; return; }
  if (P.time - lastPaint > .12) { lastPaint = P.time; paintSky(P.time); }
  if (stallOpen && Math.hypot(P.x - (O.x + L.market.x2 - .5), P.z - (O.z + ST.z)) > 3.2) { stallOpen = false; job = null; G.renderCtx(); }
  const near = spots.find(p => Math.hypot(P.x - p.at.x, P.z - p.at.z) < 3.2);
  if (near && near !== at) { at = near; G.emit('arrive', near); }
  else if (!near && at && Math.hypot(P.x - at.at.x, P.z - at.at.z) > 8) at = null;
});
api.daejeon = { on: true, O, L, inDJ: () => inDJ(P.x, P.z), stall: () => ({ open: stallOpen, job }), buy, places: spots };
});
})();
