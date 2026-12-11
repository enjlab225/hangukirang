/* 한국이랑 · 광화문광장 ~ 교보문고 ~ 덕수궁을 실제 거리로(2026-12-10 대표: "모두가 실제와 똑같게")
   예전 판은 광장(z 6~66)과 세종대로(z 66~264)를 모바일에서 걷기 좋게 줄여 두었다. 서촌(seochon-real.js)과 같은
   좌표 변환(z = 3.5 - (위도 - 37.5759) * 26143)으로 실제 자리를 재면:
     이순신 장군 동상(37.57102) z ≈ 131 · 세종로 사거리 횡단보도 ≈ 146 · 덕수궁 대한문(37.5657) ≈ 266~270
   그래서 남북(z) 방향만 구간별로 늘린다(동서 x는 경복궁 틀에 맞춰 둔 그대로).
     - 걷는 길 · 바닥 넓이(D.walk, camOpen)는 양 끝을 옮겨 늘인다
     - 물건(동상 · 냄비 · 벤치 · 수레 · 건물 · 표지 · 막힌 자리)은 모양은 그대로 두고 자리만 옮긴다
     - 동상은 예전처럼 남쪽(정면)을 본다. 구세군 냄비는 동상 왼쪽 그대로(town33이 동상 자리를 따라간다)
   world.js의 광장 그림 중 숫자를 직접 적은 부분은 HG.plazaMap.lit 동안 put/sign이 같은 변환을 쓴다.
   덕수궁(대한문 안) 구간은 늘이지 않고 통째로 남쪽으로 옮긴다(궁 안 배치가 흐트러지지 않게). */
(function () {
'use strict';
const d = HG.data; if (!d) return;
/* 옛 z → 새 z 마디(그 사이는 직선) */
const K = [[9.5, 9.5], [58.5, 131], [69.5, 146], [200, 228], [266, 294]];
const X1 = -112, X2 = 56;   // 이 동서 범위만(서촌 · 안국 쪽은 건드리지 않는다)
const inX = x => x > X1 && x < X2;
function mapZ(z) {
  if (!(z > K[0][0] && z < K[K.length - 1][0])) return z;
  for (let i = 1; i < K.length; i++) if (z <= K[i][0]) { const a = K[i - 1], b = K[i]; return a[1] + (z - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); }
  return z;
}
const pz = (x, z) => inX(x) ? mapZ(z) : z;
/* 그림(town29 덕수궁처럼 숫자를 직접 적은 곳)용: 마지막 마디 남쪽도 같은 만큼 계속 민다. 데이터는 mapZ(실내 방 자리를 건드리지 않게) */
const LAST = K[K.length - 1], mapZE = z => z >= LAST[0] ? z + LAST[1] - LAST[0] : mapZ(z);
HG.plazaMap = { mapZ, mapZE, pz, inX, K, lit: false, anchor: null, at(z) { this.anchor = z === null ? null : mapZE(z) - z; } };
/* 덕수궁 동서 폭(2026-12-10 대표 '모든 길 지도와 맞는지'): 예전 궁은 서쪽 담이 x -98로 실제(OSM 덕수궁 x -71, 서쪽 덕수궁길 x -68~-72)보다
   27칸 넓어 정동길이 들어갈 자리가 없었다. 대한문 쪽 동쪽 담(x -17)을 그대로 두고 궁 안을 동서로만 0.68배 줄인다(새 서쪽 담 ≈ x -72).
   범위는 새 좌표(늘인 뒤 z)로 궁 · 돌담길까지. 데이터는 아래에서, 숫자를 적은 그림(town29)은 world.js가 PM.dsOn 동안 같은 식을 쓴다 */
const DSW = { x1: -99.5, x2: -17, z1: 212, z2: 295.5, s: .68 };
const inDS = (x, z) => x > DSW.x1 && x < DSW.x2 && z > DSW.z1 && z < DSW.z2;
const dsx = x => DSW.x2 + (x - DSW.x2) * DSW.s;
/* 12-10 밤 대표 '덕수궁 담 실제 모양으로': 게임 궁 북쪽 담이 z 216으로 실제(OSM 서쪽 담 북끝 z 224)보다 8칸 북쪽이었다.
   대한문(z 266) 쪽은 그대로 두고, 대한문 북쪽(z 262 북쪽)만 남북으로 줄여 북쪽 담을 z 224로 내린다. 궁 안 건물 · 체험은 같은 차례로 조금씩 남쪽으로 */
const DZ0 = 262, DZK = (DZ0 - 224) / (DZ0 - 216);
const dsz = z => z >= DZ0 ? z : z > 216 ? DZ0 - (DZ0 - z) * DZK : z > DSW.z1 ? DSW.z1 + (z - DSW.z1) * (224 - DSW.z1) / (216 - DSW.z1) : z;
HG.plazaMap.DSW = DSW; HG.plazaMap.inDS = inDS; HG.plazaMap.dsx = dsx; HG.plazaMap.dsz = dsz; HG.plazaMap.dsOn = false;

/* 걷는 길: 양 끝을 옮겨 늘인다 */
const stretch = r => { if (!inX((r.x1 + r.x2) / 2)) return; r.z1 = +mapZ(r.z1).toFixed(3); r.z2 = +mapZ(r.z2).toFixed(3); };
const moveRect = r => { const cx = (r.x1 + r.x2) / 2, cz = (r.z1 + r.z2) / 2; if (!inX(cx)) return; const dz = mapZ(cz) - cz; r.z1 += dz; r.z2 += dz; };
/* 늘이는 것은 길(남북으로 긴 칸)과 광장 바닥뿐. 교보문고 안 · 덕수궁 마당 · 스케이트장 같은 칸은 통째로 옮긴다 */
(d.walk || []).forEach(r => { if (r.seg || r.indoor || r.x1 === undefined) return; const long = (r.z2 - r.z1) > 3 * (r.x2 - r.x1); if (r.id === 'plaza' || (long && !/^rink|^skate|^kbo|^dsg/.test(r.id || ''))) stretch(r); else moveRect(r); });
(d.camOpen || []).forEach(stretch);
const dsRect = r => { const cx = (r.x1 + r.x2) / 2, cz = (r.z1 + r.z2) / 2; if (!inDS(cx, cz)) return; r.x1 = +dsx(r.x1).toFixed(3); r.x2 = r.x2 >= DSW.x2 ? r.x2 : +dsx(r.x2).toFixed(3); r.z1 = +dsz(r.z1).toFixed(3); r.z2 = +dsz(r.z2).toFixed(3); };
(d.walk || []).forEach(r => { if (!r.seg && !r.indoor && r.x1 !== undefined && r.id !== 'jdg') dsRect(r); });
const seen = new Set((d.walk || []).concat(d.camOpen || []));
/* 스케이트장 한 묶음(링크 · 대여 데스크 · 입구 · 줄)은 같은 거리만큼 통째로 옮긴다. 점마다 따로 늘이면 데스크가 링크에서 15m 떨어지고
   입구 · 나가기 자리가 어긋나 타다가 밖으로 튀어나왔다(12-10 대표 제보) */
{ const RK = d.rink, RZ = d.rinkZone; if (RK && typeof RK.z1 === 'number' && inX((RK.x1 + RK.x2) / 2)) {
    const cz = (RK.z1 + RK.z2) / 2, dz = mapZ(cz) - cz; RK.z1 += dz; RK.z2 += dz; seen.add(RK);
    if (RK.stand) { RK.stand.z += dz; seen.add(RK.stand); } (RK.skates || []).forEach(k => seen.add(k));
    if (RZ) { ['gate', 'home', 'entrance'].forEach(k => { if (RZ[k]) { RZ[k].z += dz; seen.add(RZ[k]); } }); if (typeof RZ.laneZ === 'number') RZ.laneZ += dz; seen.add(RZ); }
    /* 매대 다시 놓기(12-10 대표): 입구 바로 앞(동쪽으로 살짝 비켜 입구 길은 열어 둔다), 남쪽을 본다. 직원은 매대 뒤 */
    if (RK.stand && RZ && RZ.entrance) { const sx = RZ.entrance.x + 1.75, sz = RK.z2 + 1.45; RK.stand.x = sx; RK.stand.z = sz; RK.faceS = true;
      (RK.skates || []).forEach((k, i) => { k.x = sx + (i ? .42 : -.42); }); if (RZ.home) { RZ.home.x = sx - .42; RZ.home.z = sz + 1.15; }
      const stf = (d.crowd || []).find(c => c.act === 'staff'); if (stf) { stf.at = [sx, sz - .6, 0]; seen.add(stf.at); } }
    /* 링크 위 손님(act 'skate') 길도 같은 거리만큼: 점마다 늘이면 링크 밖(난간·매대·사람)으로 미끄러져 다녔다(12-10 대표 제보) */
    (d.crowd || []).filter(c => c.act === 'skate' && c.route).forEach(c => { c.route.forEach(t => { t[1] += dz; seen.add(t); }); seen.add(c.route); });
    HG.plazaMap.rinkDz = dz; } }
/* 전광판 건물과 판은 한 덩어리로(점마다 늘이면 판이 건물에서 떨어진다) */
{ const B = d.billboard; if (B && typeof B.bz === 'number' && inX(B.bx)) { const dz = mapZ(B.bz) - B.bz; B.bz += dz; B.z += dz; seen.add(B); } }
/* 12-10 밤 대표 '전광판 다시 나오게': 광장을 실제 길이로 늘린 뒤 첫 화면(이순신 동상 앞)에서 전광판이 약 110칸 떨어져 점처럼 보였다.
   늘리기 전처럼 첫 화면 왼쪽 앞 약 45칸(광장 서쪽 건물 모서리, 동남쪽을 봄)에 건물과 판을 한 덩어리로 둔다. 서쪽 녹지 띠 바깥 빈 땅이라 화분 · 나무는 그대로 */
{ const B = d.billboard; if (B && typeof B.bz === 'number') { B.bx = -16.6; B.bz = 91.2; B.x = +(B.bx + B.bw / 2 + .15).toFixed(3); B.z = +(B.bz + B.bd / 2 + .45).toFixed(3); } }
/* 12-11 대표 '이거 처음 건물에 설치'(첫 화면 캡처에 화살표): 판만 뒤쪽 높은 건물(world.js bldg(-22.5, 17) · 폭 13 · 높이 26)의 남쪽 벽,
   광장 쪽 남동 모서리에 원래처럼 45도(남동쪽을 봄)로 옮긴다. 남쪽 벽 한가운데는 첫 화면에서 앞 건물에 가려 모서리에 단다(앞 건물에 덜 가리게 모서리에서 0.7 띄움).
   판을 달던 작은 건물은 광장 모습 그대로 둔다. 멀리(약 110칸) 있으니 판을 키우고, 멀리서도 누를 수 있게 reach를 넓힌다. 12-11 밤 대표 '아래로 2cm' → 15.7, 이어서 '더 내려줘 시선에 닿게' → 8.5(첫 화면 나무 바로 위, 가리지 않음) */
{ const B = d.billboard; if (B && typeof B.bz === 'number') { const south = mapZ(17) + 6; B.w = 10; B.h = 5.625; B.x = -16 + .7; B.y = 8.5; B.z = +(south + .7).toFixed(3); B.yaw = Math.PI / 4; B.reach = 130; } }
const skip = new Set(['walk', 'camOpen', 'interiors', 'palaceTrail', 'nightWalk', 'outfits', 'tune', 'text', 'prices', 'partners']);
function mv(o) {
  if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
  if (Array.isArray(o)) {
    if (o.length >= 2 && o.length <= 3 && typeof o[0] === 'number' && typeof o[1] === 'number') { o[1] = +pz(o[0], o[1]).toFixed(3); if (inDS(o[0], o[1])) { o[0] = +dsx(o[0]).toFixed(3); o[1] = +dsz(o[1]).toFixed(3); } return; }
    o.forEach(mv); return;
  }
  if (o.indoor || o.inside || o.room) return;
  if (typeof o.x1 === 'number' && typeof o.x2 === 'number' && typeof o.z1 === 'number' && typeof o.z2 === 'number') { moveRect(o); dsRect(o); }
  if (typeof o.x === 'number' && typeof o.z === 'number') { o.z = +pz(o.x, o.z).toFixed(3); if (inDS(o.x, o.z)) { o.x = +dsx(o.x).toFixed(3); o.z = +dsz(o.z).toFixed(3); } }
  if (typeof o.ax === 'number' && typeof o.az === 'number') { o.az = +pz(o.ax, o.az).toFixed(3); if (inDS(o.ax, o.az)) { o.ax = +dsx(o.ax).toFixed(3); o.az = +dsz(o.az).toFixed(3); } }
  if (typeof o.bx === 'number' && typeof o.bz === 'number') o.bz = +pz(o.bx, o.bz).toFixed(3);
  Object.keys(o).forEach(k => { if (!skip.has(k)) mv(o[k]); });
}
mv(d);
/* 정동 · 덕수궁 길을 실제(OSM)대로: 예전 '정동길'(x -103 곧은 남북 길)은 실제에 없다 → 뺀다.
   실제: 돌담길 서쪽 끝 정동 로터리(정동제일교회 · 서울시립미술관 앞)에서 ① 정동길이 북서쪽으로 비스듬히 새문안로(경향신문 앞)까지,
   ② 덕수궁길이 궁 서쪽 담을 따라 북쪽으로 새문안로까지. 새문안로는 x -100에서 남서쪽(서대문)으로 꺾인다. 좌표는 OSM 선(새 좌표) */
if (d.walk.some(r => r.id === 'ddg')) {
  d.walk = d.walk.filter(r => r.id !== 'jdg');
  const ddg = d.walk.find(r => r.id === 'ddg'), rz = (ddg.z1 + ddg.z2) / 2, rx = ddg.x1 + 1.6;
  const line = (id, name, kind, hw, pts) => pts.slice(1).forEach((b, i) => { const a = pts[i]; d.walk.push({ id: id + i, seg: true, ax: a[0], az: a[1], bx: b[0], bz: b[1], hw, kind, name }); });
  line('jdl', '정동길', 2, 1.4, [[rx, rz], [-80, 279], [-88, 265.5], [-98, 257.5], [-109, 249.5], [-120, 241], [-129, 230], [-135, 217], [-140.5, 204.5]]);
  /* 덕수궁길: 궁 서쪽 담을 따라 북쪽으로, 북서 모퉁이(z 224)부터 실제처럼 북동쪽으로 휘어 새문안로(x -51.5)까지(OSM 1509409673 · 183272328 · 183272324) */
  const DGL = [[-75.6, 226], [-73.6, 219], [-66.4, 208], [-60, 197], [-56.6, 190], [-53.4, 175], [-51.6, 160], [-51.6, 153]];
  line('dsgl', '덕수궁길', 2, 1.15, [[rx, rz]].concat(DGL)); HG.plazaMap.dsglLine = DGL;
  const sm = d.walk.find(r => r.id === 'smr');
  line('smw', '새문안로', 1, 2.2, [[sm.x1 + 1.5, (sm.z1 + sm.z2) / 2], [-109.5, 161.5], [-120, 174], [-129, 185], [-136, 193.5], [-141, 202.5], [-146, 208]]);
  HG.plazaMap.jeongdong = { roundabout: [rx, rz] };
}
/* 전광판: 12-10 대표 '원래 그 자리 그대로' → KT 빌딩으로 옮겼던 것을 되돌림. 원래 자리(광장 서쪽 건물 모서리)는 위 묶음 이동에서 건물과 판을 함께 옮긴다 */
})();
