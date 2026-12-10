/* 한국이랑 · 안국 · 북촌을 실제 동서 거리로(2026-12-10 대표 '안국·북촌 길도 실제 위치로 넓히기')
   예전 판은 동십자각 ~ 안국동사거리(실제 약 62칸)를 26칸으로 줄여, 감고당길(실제 x ≈ 98) · 윤보선길(≈ 116) · 북촌로(≈ 142)가
   한 칸씩 서쪽(74.7 · 88.4 · 98)에 몰려 있었다. 삼청로(x 55) 동쪽만 구간별로 늘린다(OSM 대조, /channel 메모 path-audit).
     - 걷는 길: 남북 길은 통째로 옮기고(폭 그대로), 동서 길은 양 끝을 옮겨 늘인다
     - 장소 · 이정표 · 표지 · 한옥 · 건물 · 나무 · 출구 · 강아지런 코스는 자리만 옮긴다(모양 그대로)
     - 조계사 묶음(일주문 · 골목 · 실내 문)은 한 덩어리로 우정국로 서쪽, 실제처럼 율곡로에서 조금 남쪽으로
     - 숫자를 직접 적은 그림(town21 · 27 · 32 일부)은 PM.eaOn 동안 world.js가 같은 식으로 옮긴다 */
(function () {
'use strict';
const d = HG.data, R = d && d.realMap; if (!R || !R.on || !R.east || !HG.plazaMap) return;
const PM = HG.plazaMap;
const K = [[55, 55], [74.7, 98], [88.4, 116], [98, 142], [124, 168]];
function f(x) {
  if (x <= K[0][0]) return x;
  for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const a = K[i - 1], b = K[i]; return a[1] + (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); }
  return x + K[K.length - 1][1] - K[K.length - 1][0];
}
const inE = (x, z) => x > 55 && z > -265 && z < 80;
PM.eaF = f; PM.inEA = inE; PM.eaOn = false; PM.eaX = (x, z) => inE(x, z) ? f(x) : x;
const r3 = v => +v.toFixed(3);
const EA = R.east, J = R.jogyesa, I = d.interiors && d.interiors.joyongsa;
const jalley = d.walk.find(r => r.id === 'jalley');
const mmca = (R.links && R.links.sites || []).find(s => s.id === 'mmca');   // 삼청로 동쪽에 붙은 미술관은 그대로
const jpl = d.places.find(p => p.id === 'joyongsa');
const seen = new Set([J, J && J.gate, J && J.old, I, jalley, mmca, EA.hanok, EA.bldgs, jpl && jpl.at]);
const rect = o => { const cx = (o.x1 + o.x2) / 2, cz = (o.z1 + o.z2) / 2; if (!(cz > -265 && cz < 80) || o.x2 <= 55) return;
  const wide = (o.x2 - o.x1) > 6 && (o.x2 - o.x1) > (o.z2 - o.z1);
  if (wide) { o.x1 = r3(f(o.x1)); o.x2 = r3(f(o.x2)); } else if (cx > 55) { const dx = f(cx) - cx; o.x1 = r3(o.x1 + dx); o.x2 = r3(o.x2 + dx); } };
/* 걷는 길 */
[d.walk, R.links && R.links.walk, EA.walk].forEach(L => (L || []).forEach(r => { if (r.indoor || r.seg || r.x1 === undefined || seen.has(r)) return; rect(r); seen.add(r); }));   // 그림(town27)은 realMap.links.walk 원본을 읽는다
/* 나머지 데이터: 점 · 네모 · [x, z] */
const skip = new Set(['walk', 'interiors', 'palaceTrail', 'outfits', 'tune', 'text', 'prices', 'partners', 'forecourt', 'temple']);
function mv(o) {
  if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
  if (Array.isArray(o)) {
    if (o.length >= 2 && o.length <= 3 && typeof o[0] === 'number' && typeof o[1] === 'number') { if (inE(o[0], o[1])) o[0] = r3(f(o[0])); return; }
    o.forEach(mv); return;
  }
  if (o.indoor || o.inside || o.room) return;
  if (typeof o.x1 === 'number' && typeof o.x2 === 'number' && typeof o.z1 === 'number' && typeof o.z2 === 'number') rect(o);
  if (typeof o.x === 'number' && typeof o.z === 'number' && inE(o.x, o.z)) o.x = r3(f(o.x));
  if (typeof o.ax === 'number' && typeof o.az === 'number' && inE(o.ax, o.az)) o.ax = r3(f(o.ax));
  Object.keys(o).forEach(k => { if (!skip.has(k)) mv(o[k]); });
}
mv(d);
/* 한옥 · 건물 줄([x, z, 폭, 깊이, ...]): 자리만 */
[EA.hanok, EA.bldgs].forEach(L => (L || []).forEach(a => { if (inE(a[0], a[1])) a[0] = r3(f(a[0])); }));
/* 안국동사거리와 두 길, 공원 · 박물관, 율곡로 끝 */
const wk = id => d.walk.find(r => r.id === id), gmg = wk('gmg'), ujg = wk('ujg'), ybs = wk('ybs'), yul = wk('yul');
EA.cross = r3(f(EA.cross));
EA.yulEnd = 150; if (yul) yul.x2 = EA.yulEnd;
if (gmg && EA.park) EA.park.x2 = r3(gmg.x1 - 1.4);
if (gmg && ybs && EA.museum) { EA.museum.x1 = r3(gmg.x2 + 1.4); EA.museum.x2 = r3(ybs.x1 - 1.8); EA.museum.z2 = -5; }   // 남쪽 앞은 안국역 1번 출구
/* 조계사(우정국로 55): 일주문은 우정국로 서쪽 보도에 붙고, 율곡로에서 남쪽으로 조금 내려간 자리(실제 OSM z ≈ 30). 묶음을 한 번에 */
if (J && ujg) {
  const nx = ujg.x1 - .7, nz = 30, dx = nx - J.gate.x, dz = nz - J.gate.z;
  J.gate.x = r3(nx); J.gate.z = nz;
  if (I && I.street) { I.street.x += dx; I.street.z += dz; I.street.ax += dx; I.street.az += dz; }
  if (jalley) { jalley.x1 += dx; jalley.x2 += dx; jalley.z1 += dz; jalley.z2 += dz; }
  const jp = d.places.find(p => p.id === 'joyongsa'); if (jp && jp.at) { jp.at.x += dx; jp.at.z += dz; }
  ujg.z2 = 50;   // 우정국로를 조계사 앞을 지나 남쪽으로(실제는 종로까지)
  const sj = d.signposts.find(s => s.id === 'jogye'); if (sj) { sj.x = r3(ujg.x2 + .5); sj.z = 23; }
}
{ const ag = d.signposts.find(s => s.id === 'anguk'); if (ag) ag.x = r3(EA.cross - 4.0); }
{ const sh = d.signposts.find(s => s.id === 'songhyeon'); if (sh && gmg) sh.x = r3(gmg.x1 - .5); }
/* 안국역: 출구는 사거리 동쪽 율곡로 양옆(1번 공예박물관 앞, 6번 조계사 쪽), 2번은 북촌로 서쪽. 역 이름은 그 사이 */
/* 윤보선길 양옆 실제 장소는 길에 붙여 둔다(늘린 만큼 떨어지지 않게): 동쪽 헌법재판소 뒤편 · 윤보선가, 서쪽 덕성여고 */
/* 남북 자리도 OSM 대조(12-10): 덕성여고 z≈-52(남쪽 한옥을 비켜 -56), 윤보선가 z≈-77(게임 -79), 헌법재판소는 북촌로 쪽 z≈-49라 뒤편을 -45에 */
const SZ = { deoksung: -56, yunbo: -79, ccourt: -45 };
if (ybs && R.links) R.links.sites.forEach(s => { if (s.id === 'ccourt' || s.id === 'yunbo') s.x = r3(ybs.x2 + s.d / 2 + .2); else if (s.id === 'deoksung') s.x = r3(ybs.x1 - s.d / 2 - .2); if (SZ[s.id] !== undefined) s.z = SZ[s.id]; });
{ const an = d.places.find(p => p.id === 'anguk'); if (an && an.at) { an.at.x = 122; an.at.z = 4.5; } }
{ const cr = d.places.find(p => p.id === 'craft'); if (cr && cr.at && gmg) { cr.at.x = r3(gmg.x2 - .4); } }
{ const bk = d.places.find(p => p.id === 'bukchon'); if (bk && bk.at && gmg) { bk.at.x = r3((gmg.x1 + gmg.x2) / 2); } }
/* 북촌 북쪽(12-10 OSM 대조): 정독도서관은 실제 건물 자리(z ≈ -140)로, 감고당길 끝에서 앞마당 길로 오른다.
   가회동 한옥길은 북촌로 동쪽(예전 모형)이 아니라 실제처럼 북촌로11길: 북촌로를 z -143까지 올린 뒤 서쪽 · 남서로 내려가
   가회동 31번지 내리막(x ≈ 108, z -164 ~ -190)이 한옥 사진 거리다 */
{
  const LW = (R.links && R.links.walk) || [];
  const both = (id, fn) => [d.walk, LW].forEach(L => L.filter(r => r.id === id).forEach(fn));
  const jd = R.links && R.links.sites.find(s => s.id === 'jeongdok');
  if (jd && gmg) {
    jd.x = r3((gmg.x1 + gmg.x2) / 2); jd.z = -139.6; jd.w = 19; jd.d = 7;
    const ap = { id: 'jdk', name: '정독도서관 앞마당 길', x1: gmg.x1, x2: gmg.x2, z1: r3(jd.z + jd.d / 2 - .4), z2: -109, f: 0 };
    d.walk.push(ap); if (LW !== d.walk) LW.push(Object.assign({}, ap));
  }
  const bk = wk('bkr');
  if (bk) {
    const bx = r3((bk.x1 + bk.x2) / 2);
    both('bkr', r => { r.z1 = -145.2; });
    both('hok', r => { r.x1 = 106.6; r.x2 = 110.4; r.z1 = -190.4; r.z2 = -163; });
    const pts = [[bx, -143], [129, -143], [126.4, -149.2], [123, -152.2], [114, -157], [110.6, -161.4], [108.5, -164]];
    pts.slice(1).forEach((b, i) => { const a = pts[i]; d.walk.push({ id: 'hkl' + i, seg: true, ax: a[0], az: a[1], bx: b[0], bz: b[1], hw: 1.3, kind: 2, name: '북촌로11길 · 가회동 한옥길 가는 길' }); });
    /* 강아지런 귀: 가회동 한옥길 입구(내리막 남쪽 끝). 길은 북촌로 → 북촌로11길 */
    const DR = R.dogrun;
    if (DR) {
      const ear = DR.cps.find(c => /가회동/.test(c.name)); if (ear) { ear.x = 108.5; ear.z = -168; }
      const P = DR.path, i0 = P.findIndex(q => q[1] === -132);
      if (i0 > 1) {
        const go = [[bx, -108], [bx, -143], [129, -143], [126.4, -149.2], [123, -152.2], [114, -157], [110.6, -161.4], [108.5, -164], [108.5, -168]];
        const back = go.slice(0, -1).reverse();
        const head = P.slice(0, i0 - 2), tail = P.slice(i0 + 3);   // 예전: [.., (bx,-108), (150,-108), (150,-132), (150,-108), (bx,-108), ..]
        const np = head.concat(go, back, tail);
        const oldEar = P.length; DR.path.length = 0; np.forEach(q => DR.path.push(q));
        const diff = DR.path.length - oldEar, k = DR.cps.indexOf(ear);
        DR.cpAt.forEach((v, j) => { if (j === k) DR.cpAt[j] = head.length + go.length - 1; else if (j > k) DR.cpAt[j] = v + diff; });
      }
    }
  }
}
/* 안국역 사거리 · 율곡로 굽이 · 북촌로 남쪽 · 북촌로4길 · 계동길(12-10 길 2차 대조, OSM).
   실제 안국역 사거리(율곡로 · 북촌로 · 삼일대로)는 (157, -21.5): 율곡로는 윤보선길 앞(x 124)에서 북동쪽으로 굽고, 북촌로는 사거리에서 북북서로 올라간다.
   예전 판은 율곡로를 x 150까지 곧게, 북촌로를 z 0에서 곧게 올려 사거리가 약 25칸 남서쪽에 있었다.
   북촌로4길은 북촌로(z -80)에서 동쪽 계동길로, 북촌문화센터(계동길 37)는 계동길 서쪽에서 동쪽을 본다 */
{
  const LW = (R.links && R.links.walk) || [];
  const both = (id, fn) => [d.walk, LW].forEach(L => L.filter(r => r.id === id).forEach(fn));
  const seg = (id, name, kind, hw, pts) => pts.slice(1).forEach((b, i) => { const a = pts[i]; d.walk.push({ id: id + i, seg: true, ax: a[0], az: a[1], bx: b[0], bz: b[1], hw, kind, name }); });
  const bk = wk('bkr'), bx = bk ? r3((bk.x1 + bk.x2) / 2) : 142, YX = 126, AN = [157, -21.5];
  EA.yulEnd = YX; both('yul', r => { r.x2 = YX; });
  seg('ylE', '율곡로 · 안국역 사거리', 1, 2.4, [[YX - 2, 3.5], [132, -3], [144, -12.5], [151, -17], AN, [163.4, -25.6]]);
  EA.yulBar = { x: 164.2, z: -26.1 };   // 율곡로 동쪽(창덕궁 쪽)은 범위 밖
  both('bkr', r => { r.z2 = -56; });
  seg('bkS', '북촌로 · 안국역 쪽', 1, 2.6, [[bx, -57.5], [144, -55], [147, -48], [150, -39], [154, -26], AN]);
  seg('b4g', '북촌로4길 · 계동길 가는 길', 2, 1.4, [[bx, -80], [148, -83], [161, -86], [166.9, -86]]);
  both('gyd', r => { r.x1 = 165.2; r.x2 = 168.6; r.z1 = -92; r.z2 = -62; r.name = '계동길 · 북촌문화센터'; });
  const bc = R.links && R.links.sites.find(q => q.id === 'bcc'); if (bc) { bc.face = 'E'; bc.x = r3(165.2 - bc.d / 2 - .3); bc.z = -76.5; }
  const ex2 = (d.subwayExits || []).find(e => e.station === '안국역' && e.no === 2); if (ex2) { ex2.x = 150.3; ex2.z = -31; ex2.dir = 'S'; }
  /* 새 길에 걸치는 한옥 두 채를 비킨다 */
  (EA.hanok || []).forEach(a => { if (Math.abs(a[0] - 160) < 1 && a[1] === -28) { a[0] = 166; a[1] = -44; a[2] = 6; a[3] = 12; } else if (Math.abs(a[0] - 147.8) < 1 && a[1] === -13) { a[0] = 138; a[1] = -22; a[2] = 6; a[3] = 10; } });
  /* 강아지런: 코는 북촌로4길 끝(계동길), 턱은 진짜 안국역 사거리. 경유지 수 · 순서는 그대로 */
  const DR = R.dogrun;
  if (DR) {
    const P = DR.path, nose = DR.cps.find(c => /계동길/.test(c.name)), chin = DR.cps.find(c => /안국역/.test(c.name));
    const i1 = P.findIndex(q => q[0] === bx && q[1] === -64), i2 = P.findIndex(q => q[0] === bx && q[1] === 3.5);
    if (nose && chin && i1 > 0 && i2 > i1) {
      const kN = DR.cps.indexOf(nose), kC = DR.cps.indexOf(chin);
      const go = [[bx, -80], [148, -83], [161, -86], [164.5, -86]], back = go.slice(0, -1).reverse();
      const down = [[bx, -57.5], [144, -55], [147, -48], [150, -39], [154, -26], AN.slice()], west = [[151, -17], [144, -12.5], [132, -3], [YX - 2, 3.5]];
      const head = P.slice(0, i1), tail = P.slice(i2 + 1), mid = go.concat(back, down, west);
      const nOld = P.length; P.length = 0; head.concat(mid, tail).forEach(q => P.push(q));
      const diff = P.length - nOld;
      nose.x = 164.5; nose.z = -86; chin.x = AN[0]; chin.z = AN[1];
      DR.cpAt.forEach((v, j) => { if (j === kN) DR.cpAt[j] = head.length + go.length - 1; else if (j === kC) DR.cpAt[j] = head.length + go.length + back.length + down.length - 1; else if (j > kC) DR.cpAt[j] = v + diff; });
      if (DR.eyes) DR.eyes.forEach(e => { if (Math.abs(e[1] + 64) < .1) { e[0] = 164.5; e[1] = -86; } });
    }
  }
}
/* 비스듬한 길을 실제 선대로(12-10 3차 대조): 감고당길 · 북촌로5길 · 북촌로5가길(정독도서관) · 윤보선길.
   예전엔 네모 길이라 곧게 폈다(실제와 40~50m 차이). 네모는 입구 한 토막만 남기고(그 길에 붙은 체험이 쓰는 자리), 나머지는 OSM 꺾은선.
   길가 장소(덕성여고 · 헌법재판소 뒤편 · 윤보선가 · 백송)는 비스듬한 길에 닿게 자리 · 길이를 맞추고, 앞에 짧은 들어가는 길을 낸다 */
{
  const lists = [d.walk, (R.links && R.links.walk) || [], EA.walk || []];
  const both = (id, fn) => lists.forEach(L => L.filter(r => r.id === id).forEach(fn));
  const drop = id => lists.forEach(L => { for (let i = L.length - 1; i >= 0; i--) if (L[i].id === id) L.splice(i, 1); });
  const seg = (id, name, kind, hw, pts) => pts.slice(1).forEach((b, i) => { const a = pts[i]; d.walk.push({ id: id + i, seg: true, ax: a[0], az: a[1], bx: b[0], bz: b[1], hw, kind, name }); });
  const xAt = (pl, z) => { for (let i = 1; i < pl.length; i++) { const a = pl[i - 1], b = pl[i]; if ((z - a[1]) * (z - b[1]) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return null; };
  const span = (pl, z1, z2, fn) => { let v = fn === Math.max ? -1e9 : 1e9; for (let z = z1; z <= z2 + 1e-6; z += .5) { const x = xAt(pl, Math.min(z, z2)); if (x !== null) v = fn(v, x); } return v; };
  const HW = 1.6;
  /* 감고당길(율곡로3길): 율곡로 쪽 한 토막은 네모(송현공원 낮잠 벤치 · 공예박물관이 쓰는 자리), 그 위는 꺾은선 */
  const GMN = [[96.6, -12], [95, -15], [93, -23], [92, -33], [90, -47], [86, -64], [85, -68], [85, -78], [86, -84], [86, -89], [87, -93]];
  both('gmg', r => { r.x1 = 95.6; r.x2 = 99.6; r.z1 = -17; r.z2 = -.8; });
  seg('gmn', '감고당길 · 정독도서관 가는 길', 2, HW, GMN);
  if (EA.park) EA.park.x2 = r3(95.6 - 1.4);
  /* 북촌로5길(삼청로 → 감고당길 끝 → 윤보선길 끝 → 북촌로) */
  drop('bc5a'); drop('bc5b');
  const BC5 = [[51.4, -105.2], [61, -102], [74, -98], [80, -96], [87, -93], [90, -91], [105, -90], [112, -89], [118, -88], [129, -86], [132, -85], [141, -83.6]];
  seg('bc5', '북촌로5길 · 정독도서관 앞', 2, HW, BC5);
  /* 정독도서관 가는 길(북촌로5가길): 감고당길 끝에서 북쪽으로 올라 도서관 정문 */
  drop('jdk');
  const JDK = [[87, -93], [89, -102], [91.5, -111], [94.5, -121], [98, -129], [98, -136.3]];
  seg('jdk', '북촌로5가길 · 정독도서관 가는 길', 2, 1.3, JDK); EA.jdkLine = JDK;
  /* 윤보선길: 율곡로 쪽 입구만 네모(town32가 찾는 자리), 나머지는 꺾은선. 끝에서 동쪽으로 꺾여 북촌로5길 */
  const YBS = [[124, 1.5], [122, -5], [121, -10], [120, -16], [119, -22], [118, -24], [116, -31], [114, -38], [113, -42], [110, -56], [103, -76], [112, -89]];
  both('ybs', r => { r.x1 = 122.2; r.x2 = 125.6; r.z1 = -4.5; r.z2 = -.8; });
  seg('ybl', '윤보선길 · 헌법재판소 옆', 2, HW, YBS);
  if (EA.museum) { EA.museum.x1 = r3(99.6 + 1.4); EA.museum.x2 = r3(span(YBS, -16.4, -5, Math.min) - HW - .3); }
  /* 길가 장소: 서쪽(덕성여고)은 동쪽 끝을, 동쪽(헌법재판소 · 윤보선가)은 서쪽 끝을 길가에 */
  const S = id => R.links && R.links.sites.find(q => q.id === id), spur = (z, x2, name) => { const x1 = xAt(YBS, z); if (x1 !== null) seg('ybsp' + name, '윤보선길 · ' + name, 2, .9, [[x1, z], [x2, z]]); };
  const ds = S('deoksung'), cc = S('ccourt'), yb = S('yunbo');
  if (ds) { ds.w = 18; ds.z = -56; ds.x = r3(span(YBS, ds.z - 9, ds.z + 9, Math.min) - HW - .3 - ds.d / 2); spur(ds.z, ds.x + ds.d / 2 - .2, '덕성여고'); }
  if (cc) { cc.w = 20; cc.z = -45; cc.x = r3(span(YBS, cc.z - 10, cc.z + 10, Math.max) + HW + .3 + cc.d / 2); spur(cc.z, cc.x - cc.d / 2 + .2, '헌법재판소'); }
  if (yb) { yb.z = -79; yb.x = r3(span(YBS, yb.z - yb.w / 2, yb.z + yb.w / 2, Math.max) + HW + .3 + yb.d / 2); spur(yb.z, yb.x - yb.d / 2 + .2, '윤보선가'); }
  if (cc) spur(-65, cc.x + .2 - 3.6, '백송');   // town32: 백송 보는 자리 x = CC.x + .2 - 4
  const yp = d.places.find(p => p.id === 'yunboseon'); if (yp && yp.at) { const x = xAt(YBS, yp.at.z); if (x !== null) yp.at.x = r3(x); }
  /* 꺾은선 길 · 늘린 북촌로에 걸치는 한옥(EA.hanok, 늘린 뒤 자리)을 비킨다 */
  const MV = [[107.6, -36, 106.8, -36], [107.6, -93, 107.6, -98.5], [158, -90, 158, -94.2], [139.3, -124, 133, -124]];
  (EA.hanok || []).forEach(a => MV.forEach(m => { if (Math.abs(a[0] - m[0]) < .3 && a[1] === m[1]) { a[0] = m[2]; a[1] = m[3]; } }));
  /* 강아지런 정수리: 감고당길 끝(북촌로5길 · 북촌로5가길 갈림) */
  const DR = R.dogrun;
  if (DR) {
    const P = DR.path, top = DR.cps.find(c => /정수리/.test(c.name)), k = DR.cps.indexOf(top);
    const iA = P.findIndex(q => q[0] === 52.2 && q[1] === -108), iB = P.findIndex(q => q[1] === -108 && Math.abs(q[0] - top.x) < .01);
    if (top && iA > 0 && iB === iA + 1 && P[iB + 1] && P[iB + 1][1] === -108) {
      const nOld = P.length, run = BC5.slice(1), cpPos = iA + 1 + run.findIndex(q => q[0] === 87 && q[1] === -93);
      P.splice(iA, 3, [52.2, -105.2], ...run.map(q => q.slice()), [142, -83.6]);
      top.x = 87; top.z = -93;
      const diff = P.length - nOld;
      DR.cpAt.forEach((v, j) => { if (j === k) DR.cpAt[j] = cpPos; else if (j > k) DR.cpAt[j] = v + diff; });
    }
  }
}
/* 경복궁 동쪽 담 · 삼청로 · 동십자각 · 건춘문을 실제 모양으로(12-10 밤 대표 'ㅇㅋ' — 궁 담을 실제처럼 다시 그려 삼청로도 맞추기).
   실제 동쪽 담은 동십자각 모퉁이(35, -13)에서 북쪽으로 x 35~37, 건춘문 지나 북동쪽으로 벌어져 x 48(z -160), 북동 모퉁이에서 둥글게 북쪽 담으로.
   예전 판은 x 48.6에 곧게 세워 남쪽 절반이 약 12칸 동쪽에 있었다. 궁 안 체험(관람 길 · 물건 찾기)은 x 30 서쪽이라 그대로.
   삼청로는 담 바깥을 따라 OSM 꺾은선, z -130부터 실제처럼 북동쪽(삼청동)으로 올라가 청와대로 동쪽 끝(삼청로7길)과 만난다 */
{
  const lists = [d.walk, (R.links && R.links.walk) || [], EA.walk || []];
  const both = (id, fn) => lists.forEach(L => L.filter(r => r.id === id).forEach(fn));
  const drop = id => lists.forEach(L => { for (let i = L.length - 1; i >= 0; i--) if (L[i].id === id) L.splice(i, 1); });
  const seg = (id, name, kind, hw, pts) => pts.slice(1).forEach((b, i) => { const a = pts[i]; d.walk.push({ id: id + i, seg: true, ax: a[0], az: a[1], bx: b[0], bz: b[1], hw, kind, name }); });
  const WL = R.links && R.links.wall;
  if (WL) {
    WL.eastLine = [[27, -7], [34.8, -14.5], [35.3, -30], [36, -53], [36.8, -78], [37, -91], [37.4, -100], [39, -103], [42, -104], [47, -131], [48, -160], [47, -172], [43, -181], [35, -190.6]];
    WL.eastX = z => { const L = WL.eastLine; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if ((z - a[1]) * (z - b[1]) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return 48.6; };
    const gc = (R.links.gates || []).find(g => g.id === 'geonchun'); if (gc) { gc.x = 36.9; gc.z = -93.5; }
  }
  const SCR = [[40.2, -.6], [39.6, -10], [39.1, -27], [39, -55], [39.4, -60], [40, -62], [40, -76], [41, -83], [43, -92], [45, -102], [45.6, -105.6], [47, -110], [51, -127], [52, -130], [58, -134], [63, -138], [69, -146], [72, -154], [76, -161], [79, -168], [80, -174], [79, -185], [81, -193], [80.6, -198]];
  drop('scr');
  seg('scr', '삼청로 · 경복궁 동쪽 담', 1, 2.2, SCR); EA.scrLine = SCR;
  both('cwr', r => { r.x2 = 82.8; });   // 청와대로 → 삼청로7길(삼청로까지)
  const b0 = d.walk.find(r => r.id === 'bc50'); if (b0) { b0.ax = 45.6; b0.az = -105.6; }
  /* 국립현대미술관 · 건춘문 앞으로 들어가는 짧은 길 */
  seg('scrm', '국립현대미술관 마당', 2, 1.1, [[39.5, -66], [54.8, -66]]);
  seg('scrg', '건춘문 앞', 2, .9, [[43.3, -93.5], [40.2, -93.5]]);
  /* 강아지런: 목은 실제 동십자각 앞, 뒤통수는 삼청로. 경유지는 그대로, 순서 번호는 다시 센다 */
  const DR = R.dogrun;
  if (DR) {
    const P = DR.path, i1 = P.findIndex(q => q[0] === 52.2 && q[1] === 3.5), i2 = P.findIndex(q => q[0] === 45.6 || (q[0] === 52.2 && q[1] === -105.2));
    const neck = DR.cps.find(c => /동십자각/.test(c.name)), back = DR.cps.find(c => /뒤통수/.test(c.name));
    if (i1 > 0 && i2 > i1 && neck && back) {
      const run = [[37, 3.5], [40.2, 3.5]].concat(SCR.slice(0, 11));
      P.splice(i1, i2 - i1 + 1, ...run.map(q => q.slice()));
      neck.x = 37; neck.z = 3.5; back.x = 39.4; back.z = -60;
      let k = 0; DR.cps.forEach((c, j) => { if (j === DR.cps.length - 1) { DR.cpAt[j] = P.length - 1; return; } const at = P.findIndex((q, i) => i >= k && Math.abs(q[0] - c.x) < .01 && Math.abs(q[1] - c.z) < .01); if (at >= 0) { DR.cpAt[j] = at; k = at; } });
    }
  }
}
})();
