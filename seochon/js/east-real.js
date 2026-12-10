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
})();
