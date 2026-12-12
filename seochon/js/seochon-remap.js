/* 한국이랑 · 서촌 실측 지도 다시 깔기(2026-12-10)
   왜: 예전 서촌은 남북을 절반쯤 줄인 축소판이었고, 경복궁 둘레(효자로 · 청와대로)는 실제 비율이라 두 지도가 맞물리지 않았다
       (자하문로가 창성동에서 끊기고, 통인시장이 자하문로10길보다 남쪽에 있는 등 순서가 뒤집혔다).
   어떻게: 서촌 길 · 건물 · 장소를 OpenStreetMap에서 경복궁과 같은 식 하나로 옮긴 seochon-real.js로 다시 깐다.
     - 예전 축소판에 있던 길 칸 · 그림 · 누르는 물건은 HG.cullOld 구역 안에서 짓지 않는다(world.js · game.js가 이 함수를 본다)
     - 체험이 있는 묶음(통인시장 · 수성동계곡과 인왕산 길)은 통째로 실제 자리로 옮긴다(data.js의 market · links.shift)
     - 실제 가게 · 장소(다이소, 올리브영, 토속촌, 대오서점, 영화루, 대림미술관, 카멜커피, 살로몬, 아디다스 …)는 OSM 위치에 놓는다
     - 실제로 없는 게임 속 가게(서촌 천원숍 · 서촌 편의점 · 나인기 · 아디다슈 · 살로만 · 카라멜커피 · 음식문화거리 가상 가게 · 서촌 마루)는 뺀다
   이 파일은 data.js 다음, world.js 앞에 읽는다. 지도 데이터 © OpenStreetMap contributors, ODbL 1.0 */
(function () {
'use strict';
const d = HG.data, SR = HG.seochonReal, R = d.realMap;
if (!SR || !R || !R.on) return;
const B = SR.box;   // [x1, x2, z1, z2]: 다시 깐 서촌 범위

/* ---------- 1. 예전 축소판 구역 ---------- */
/* A: 경복궁 서쪽 담(x -60.6) 바깥, 청와대로 남쪽 ~ 사직로 남쪽 한 줄. B: 예전 효자로 남쪽 반(담이 x -47.4까지 나와 있던 띠) */
const OLD = (x, z) => (x < -60.6 && x > -262 && z > -196 && z < 13) || (x >= -60.6 && x < -47.3 && z > -57.5 && z < 13);
/* 통째로 옮겨 지은 묶음과 새로 놓는 실제 가게 자리는 지우지 않는다(나중에 채운다) */
const KEEP = [];
HG.cullOld = (x, z) => OLD(x, z) && !KEEP.some(k => x >= k.x1 && x <= k.x2 && z >= k.z1 && z <= k.z2);
HG.seochonKeep = KEEP;
/* 큰 덩어리(건물)는 가운데 한 점이 아니라 바닥 네 모서리로 본다: 예전 축소판 건물의 가운데가 우연히 실제 가게 자리(KEEP) 안에 들면
   지워지지 않고 남아 실측 골목 위를 덮었다(2026-12-12 충돌 점검: 체부동 쪽 9×27m 옛 상가가 자하문로5가길 · 자하문로1길을 덮음) */
HG.cullOldBox = (x1, z1, x2, z2) => OLD((x1 + x2) / 2, (z1 + z2) / 2) && !KEEP.some(k => x1 >= k.x1 && x2 <= k.x2 && z1 >= k.z1 && z2 <= k.z2);
HG.cullOldBoxHits = [];

/* ---------- 2. 선분 도우미 ---------- */
const segs = SR.segs.map(s => ({ ax: s[0], az: s[1], bx: s[2], bz: s[3], hw: s[4], kind: s[5], name: SR.names[s[6]] || '' }));
function nearestSeg(x, z, minKind) {
  let best = null, bd = 1e9;
  segs.forEach(s => { if (minKind !== undefined && s.kind > minKind) return; const dx = s.bx - s.ax, dz = s.bz - s.az, L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / L)) : 0, qx = s.ax + dx * t, qz = s.az + dz * t, dd = Math.hypot(qx - x, qz - z); if (dd < bd) { bd = dd; best = { s, x: qx, z: qz, d: dd }; } });
  return best;
}
/* 건물 점(x,z)에서 가장 가까운 길을 보는 정면: face와 길가 앞 선(정면 가운데) */
function faceTo(x, z, minKind, gap) {
  const n = nearestSeg(x, z, minKind); if (!n) return { face: 'S', x, z };
  const dx = n.x - x, dz = n.z - z, face = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'E' : 'W') : (dz > 0 ? 'S' : 'N');
  const off = n.s.hw + (gap === undefined ? .35 : gap);
  const fx = face === 'E' ? n.x - off : face === 'W' ? n.x + off : x, fz = face === 'S' ? n.z - off : face === 'N' ? n.z + off : z;
  return { face, x: +fx.toFixed(2), z: +fz.toFixed(2), road: n.s.name };
}
SR.nearestSeg = nearestSeg; SR.faceTo = faceTo;
const poi = name => SR.pois.find(p => p.name === name);
const keepBox = (x, z, r) => KEEP.push({ x1: x - r, x2: x + r, z1: z - r, z2: z + r });

/* ---------- 3. 통째로 옮기는 묶음 ---------- */
/* 통인시장(자하문로15길 18): 시장 골목 동쪽 입구가 자하문로에 닿는다. 시장 바탕 좌표의 입구 아치는 x -98.9, 골목 가운데 z 3.5 */
const MK0 = { dx: d.market.dx, dz: d.market.dz };   // data.js가 이미 이 값으로 옮겼다(아래에서 차이만큼 더 민다)
const MK = { dx: -12.6, dz: -125.8 };
/* 수성동계곡 묶음(옥인길 끝 → 계곡 → 인왕산): data.js links.shift(dx, dz)가 이미 옮겼다. 계곡 입구 칸 가운데 ≈ (-205, -136) */

/* ---------- 4. 걷는 칸 정리 ---------- */
const moved = new Set(['market', 'court', 'courtDoor', 'courtW', 'courtS']);
const keepWalk = new Set(['hyN', 'cwr', 'fnt', 'cwf', 'sajik']);
d.walk = d.walk.filter(r => {
  if (r.palace || r.indoor || moved.has(r.id) || keepWalk.has(r.id)) return true;
  if (/^(valley|tr1|tr1c|tr2|tr2c|tr3|peak)$/.test(r.id)) return true;   // 계곡 · 인왕산(옮긴 묶음)
  const cx = (r.x1 + r.x2) / 2, cz = (r.z1 + r.z2) / 2; return !OLD(cx, cz);
});
/* 시장 칸을 새 자리로(차이만큼) */
d.walk.filter(r => moved.has(r.id)).forEach(r => { r.x1 += MK.dx - MK0.dx; r.x2 += MK.dx - MK0.dx; r.z1 += MK.dz - MK0.dz; r.z2 += MK.dz - MK0.dz; });
/* 사직로 칸은 효자로 모퉁이까지만(서쪽은 실측 사직로 선분) */
{ const sj = d.walk.find(r => r.id === 'sajik'); if (sj) { sj.x1 = -57.5; sj.name = '사직로 · 경복궁 앞'; } }
/* 실측 길 선분 */
/* 2026-12-12 충돌 점검: 그려진 담 · 벽을 가로지르는 지도 길은 걷는 길에서 뺀다(길찾기가 그 길로 담을 뚫고 가지 않게)
   - 경복궁 서쪽 담 안쪽(궁 터)의 이름 없는 OSM 오솔길: 게임 궁 안 길과 따로 놀고, 담을 넘어서만 닿았다
   - 통인시장 · 공동 식탁 마당 건물 안으로 들어가는 골목 끝: 건물 벽 앞 0.4m에서 끊는다(시장 안은 market · court 칸, 들어가는 곳은 동쪽 입구) */
const inPalaceW = (x, z) => x > -59.45 && x < 20 && z > -170 && z < -60;
const MB = { x1: -140.4 + MK.dx, x2: -98.4 + MK.dx, z1: -3.5 + MK.dz, z2: 10.5 + MK.dz };
function clipOut(s) {   // 상자 밖 조각만(0~2개)
  const dx = s.bx - s.ax, dz = s.bz - s.az; let t0 = 0, t1 = 1;
  const ed = [[-dx, s.ax - MB.x1], [dx, MB.x2 - s.ax], [-dz, s.az - MB.z1], [dz, MB.z2 - s.az]];
  for (const [pp, q] of ed) { if (Math.abs(pp) < 1e-9) { if (q < 0) return [s]; continue; } const r = q / pp; if (pp < 0) { if (r > t1) return [s]; if (r > t0) t0 = r; } else { if (r < t0) return [s]; if (r < t1) t1 = r; } }
  if (t0 >= t1) return [s];
  const at = t => [s.ax + dx * t, s.az + dz * t], out = [];
  if (t0 > 1e-3) { const e = at(t0); out.push(Object.assign({}, s, { bx: e[0], bz: e[1] })); }
  if (t1 < 1 - 1e-3) { const e = at(t1); out.push(Object.assign({}, s, { ax: e[0], az: e[1] })); }
  return out;
}
HG.seochonCut = [];
segs.forEach((s, i) => {
  if (!s.name && (inPalaceW(s.ax, s.az) || inPalaceW(s.bx, s.bz))) { HG.seochonCut.push(['palace', i]); return; }
  /* 대림미술관 모퉁이(자하문로4길 꺾이는 곳)는 골목이 0.4m뿐이라 바깥쪽으로 조금 넓힌다 */
  if (Math.hypot(s.ax + 69.05, s.az + 34.14) < .1 && Math.hypot(s.bx + 66.97, s.bz + 36.81) < .1) s.hw = Math.max(s.hw, .8);
  const parts = s.kind >= 2 ? clipOut(s) : [s]; if (parts.length !== 1 || parts[0] !== s) HG.seochonCut.push(['market', i, parts.length]);
  parts.forEach((q, k) => d.walk.push({ id: 'osm' + i + (k ? 'b' : ''), seg: true, ax: q.ax, az: q.az, bx: q.bx, bz: q.bz, hw: q.hw, kind: q.kind, name: q.name || '서촌 골목' }));
});

/* 시장 · 계곡 묶음과 길 잇기: 시장 동쪽 입구 ↔ 자하문로, 계곡 입구 ↔ 옥인길 끝 */
const mkt = d.walk.find(r => r.id === 'market');
if (mkt) { const ex = mkt.x2, ez = (mkt.z1 + mkt.z2) / 2, n = nearestSeg(ex, ez, 0); if (n) d.walk.push({ id: 'mkJoin', seg: true, ax: ex - .5, az: ez, bx: n.x, bz: n.z, hw: 1.6, kind: 3, name: '통인시장 입구' });
  keepBox((mkt.x1 + mkt.x2) / 2, ez, 0); KEEP.push({ x1: mkt.x1 - 7.5, x2: mkt.x2 + 1.2, z1: mkt.z1 - 7, z2: mkt.z2 + 7 }); }
const vly = d.walk.find(r => r.id === 'valley');
if (vly) { const vx = vly.x2, vz = (vly.z1 + vly.z2) / 2, n = nearestSeg(vx, vz); if (n) d.walk.push({ id: 'vlJoin', seg: true, ax: vx - .5, az: vz, bx: n.x, bz: n.z, hw: 1.4, kind: 3, name: '수성동계곡 가는 길' });
  KEEP.push({ x1: -400, x2: vly.x2 + 1.5, z1: vly.z1 - 60, z2: vly.z2 + 12 }); }

/* ---------- 5. 실제 가게 · 장소 ---------- */
/* realMap.shops(town21.js가 겉모습을 짓는다): OSM 위치에서 가장 가까운 길을 보게 놓는다 */
const SHOPS = [
  { id: 'daiso', mk: 0, osm: '다이소', name: '다이소 경복궁역점', w: 5.2, style: 'flat', wall: 0xf4f1ea, trim: 0xd9302c, sign: [0xd9302c, 0xffffff] },
  { id: 'oliveyoung', osm: '올리브영', name: '올리브영 경복궁역점', w: 4.4, style: 'flat', wall: 0xf4f1ea, trim: 0xd8cbb7, sign: [0x5d7a2a, 0xffffff] },
  { id: 'tosok', osm: '토속촌삼계탕', name: '토속촌 삼계탕', since: '1983', w: 3.6, style: 'hanok', wall: 0xefe6d2, trim: 0x5f3f2b, sign: [0x3b2a20, 0xf1d9a0] },
  { id: 'daeo', osm: '대오서점', name: '대오서점', since: '1951', w: 3.0, style: 'hanok', wall: 0xe9dcc0, trim: 0x6b4a33, sign: [0x2a3b31, 0xf1e6cf] },
  { id: 'yeonghwa', osm: '영화루', name: '영화루', since: '1970년대', w: 3.6, style: 'flat', wall: 0xe9dcc6, trim: 0x9c2b22, sign: [0xa3261d, 0xf6d98a] },
  /* 효자베이커리(필운대로 54): OSM에 점이 없어 통인시장 서쪽 입구 건너편 필운대로 쪽에 둔다(확인 필요) */
  { id: 'hyoja', at: { x: -152.6, z: -112.2 }, name: '효자베이커리', since: '1980년대', w: 3.6, style: 'flat', wall: 0xf2e3c2, trim: 0x8a5a33, sign: [0x8a5a33, 0xfff3d6] },
  { id: 'gallery', osm: '대림미술관', name: '대림미술관', w: 6.0, style: 'flat', wall: 0xe9e6df, trim: 0x3a3f47, sign: [0xe9e6df, 0x2a2018] },
  /* 12-10 대표 '실제 유명 가게 다 넣어줘': OSM에 이름 · 위치가 있는 서촌 대표 가게. 상호 글자와 색만(로고 · 메뉴판 · 사진 없음), 제휴 아님 */
  { id: 'janchi', osm: '체부동잔치집', name: '체부동잔치집', w: 3.6, style: 'hanok', wall: 0xefe6d2, trim: 0x5f3f2b, sign: [0x7b2d22, 0xfff3d6] },
  { id: 'gyedan', osm: '서촌계단집', name: '서촌계단집', w: 3.4, style: 'flat', wall: 0xe6ddcc, trim: 0x2f4b6e, sign: [0x2f4b6e, 0xffffff] },
  { id: 'starbucks', osm: '스타벅스 경복궁역점', name: '스타벅스 경복궁역점', w: 4.4, style: 'flat', wall: 0xf1efea, trim: 0x1e3932, sign: [0x00704a, 0xffffff] },
  { id: 'intelli', osm: '인텔리젠시아커피서촌', name: '인텔리젠시아 커피 서촌', w: 4.0, style: 'hanok', wall: 0xefe6d2, trim: 0x3a3f47, sign: [0x2a2a2a, 0xf4ecd8] },
  { id: 'memil', osm: '메밀꽃필무렵', name: '메밀꽃필무렵', w: 3.6, style: 'hanok', wall: 0xefe6d2, trim: 0x5f3f2b, sign: [0x3b2a20, 0xf1e6cf] },
  { id: 'nuha', osm: '누하의숲', name: '누하의숲', w: 3.4, style: 'hanok', wall: 0xe9dcc0, trim: 0x3f6b4f, sign: [0x3f6b4f, 0xf4ecd8] },
  { id: 'croquette', mk: 2, osm: '서촌금상고로케', name: '서촌금상고로케', w: 3.0, style: 'flat', wall: 0xf2e3c2, trim: 0xc98a2e, sign: [0xc98a2e, 0xffffff] },
  { id: 'sonmandu', osm: '북촌손만두 경복궁점', name: '북촌손만두 경복궁점', w: 3.4, style: 'flat', wall: 0xf1efea, trim: 0x9c2b22, sign: [0x9c2b22, 0xffffff] },
  { id: 'mk2', osm: 'MK2', name: 'MK2', w: 3.4, style: 'flat', wall: 0xe9e6df, trim: 0x3a3f47, sign: [0xe9e6df, 0x2a2018] },
  { id: 'adidas', osm: '아디다스 퍼포먼스 서촌', name: '아디다스 퍼포먼스 서촌', w: 5.0, style: 'flat', wall: 0xf1efea, trim: 0x23262b, sign: [0x23262b, 0xffffff] }
];
R.shops = SHOPS.map(o => {
  const p = o.osm ? poi(o.osm) : null, at = p ? { x: p.x, z: p.z } : o.at; if (!at) return null;
  const f = faceTo(at.x, at.z, o.mk === undefined ? 3 : o.mk);
  const s = Object.assign({}, o, { x: f.x, z: f.z, face: f.face, road: f.road }); delete s.osm; delete s.at; delete s.mk; keepBox(f.x, f.z, 3.2); return s;
}).filter(Boolean);
/* 장소 카드(검색 · 길 안내)도 같은 자리로 */
const front = s => { const k = 1.3, fx = s.x + (s.face === 'E' ? k : s.face === 'W' ? -k : 0), fz = s.z + (s.face === 'S' ? k : s.face === 'N' ? -k : 0), n = nearestSeg(fx, fz), c = n && n.d > n.s.hw - .15 ? n : null; return { x: c ? +n.x.toFixed(2) : fx, z: c ? +n.z.toFixed(2) : fz, h: s.face === 'E' ? -Math.PI / 2 : s.face === 'W' ? Math.PI / 2 : s.face === 'S' ? Math.PI : 0 }; };
const place = id => d.places.find(p => p.id === id);
R.shops.forEach(s => { const p = place(s.id); if (p) p.at = front(s); });
if (!place('adidas')) d.places.push({ id: 'adidas', name: '아디다스 퍼포먼스 서촌', keys: ['아디다스', 'adidas', '러닝', '운동화', '자하문로10길'],
  desc: '자하문로10길 7. 아디다스 러닝 매장(장기 팝업, 2026-02 문 엶). 게임에서는 겉모습과 간판만 있어요 · 제휴 아님', at: front(R.shops.find(s => s.id === 'adidas')) });
{ const g = place('gallery'); if (g) { const s = R.shops.find(s => s.id === 'gallery'); g.at = front(s); g.desc = '자하문로4길 21. 경복궁역 3번 출구에서 자하문로를 따라 북쪽으로 가다 오른쪽 골목. 문으로 들어가면 게임 속 전시실을 둘러볼 수 있어요(실제 전시와 달라요)'; } }

/* 실제 장소(town27.js links.sites): 이름으로 OSM 위치를 찾아 정면을 길 쪽으로 */
const SITE = { boan: { x: -65.1, z: -79.9 }, sarang: { x: -77.5, z: -170.6 }, leesang: '이상의집', hong: '채부동 홍종문 가옥', parkns: '종로구립 박노수미술관', sangchon: { x: -136.7, z: -152.2 } };
(R.links.sites || []).forEach(o => {
  const v = SITE[o.id]; if (!v) return; const at = typeof v === 'string' ? poi(v) : v; if (!at) return;
  const d0 = o.d; if (o.id === 'sangchon') o.d = 3.4;   // 2026-12-12: 앞(동쪽) 길과 뒤 자하문로19길 사이가 4m 남짓이라 깊이를 줄여 뒤 골목을 덮지 않게
  const f = faceTo(at.x, at.z, 3, .4), k = o.d / 2; o.face = f.face;
  o.x = +(f.x + (f.face === 'E' ? -k : f.face === 'W' ? k : 0)).toFixed(2); o.z = +(f.z + (f.face === 'S' ? -k : f.face === 'N' ? k : 0)).toFixed(2);
  if (o.id === 'sarang') { o.w = 9; o.z = +(o.z - .3).toFixed(2); }   // 2026-12-12: 앞(서쪽) 남쪽 모서리가 효자로13길을 덮어서 폭을 줄이고 북쪽으로 0.3m(문 앞 서는 자리는 길 위에 남게)
  delete o.keep; if (o.id === 'sangchon') o.keep = false; keepBox(o.x, o.z, Math.max(o.w, o.d) / 2 + .6);
  if (d0 !== o.d) { const dk = (d0 - o.d) / 2, kx = o.face === 'E' ? -dk : o.face === 'W' ? dk : 0, kz = o.face === 'S' ? -dk : o.face === 'N' ? dk : 0; keepBox(o.x + kx, o.z + kz, Math.max(o.w, d0) / 2 + .6); }   // 깊이를 줄여도 예전 자리의 OSM 건물이 앞에 솟지 않게(비워 두는 범위는 그대로)
});

/* 카멜커피 서촌점(효자로 31) · 살로몬 트레일런 서울(통의동 4): 겉모습 묶음(town37.js)을 실제 자리로 민다 */
const CAMEL = poi('카멜커피'), SALO = poi('살로몬');
R.camelShift = CAMEL ? { dx: 0, dz: +(CAMEL.z - (-112) + 1.1).toFixed(2) } : { dx: 0, dz: 0 };   // +1.1: 북쪽 효자로7길(z ≈ -75.3)을 덮지 않게 1.1m 남쪽으로(2026-12-12 충돌 점검)
R.saloShift = { dx: 4.3, dz: 38.7 };   // 자하문로10길 남쪽 가장자리(z ≈ -85.6)에 앞면을 맞춘다
[['camelcoffee', R.camelShift], ['salomontr', R.saloShift]].forEach(([id, m]) => {
  const I = d.interiors[id]; if (!I) return; ['x', 'ax'].forEach(k => { if (typeof I.street[k] === 'number') I.street[k] += m.dx; }); ['z', 'az'].forEach(k => { if (typeof I.street[k] === 'number') I.street[k] += m.dz; });
  const p = place(id); if (p && p.at) { p.at.x += m.dx; p.at.z += m.dz; }
});
KEEP.push({ x1: -74.6, x2: -63.6, z1: -116.9 + R.camelShift.dz, z2: -107 + R.camelShift.dz });
KEEP.push({ x1: -80.6 + R.saloShift.dx, x2: -70 + R.saloShift.dx, z1: -125.2 + R.saloShift.dz, z2: -116.8 + R.saloShift.dz });

/* ---------- 6. 경복궁역 출구 · 안내소 · 이정표 ---------- */
const EX = {}; SR.pois.filter(p => p.t === 'exit').forEach(p => { EX[p.ref] = p; });
const exitInfo = { 1: '사직로 북쪽 · 세종마을 음식문화거리', 2: '통인시장 · 세종마을 음식문화거리', 3: '다이소 · 통의동 · 대림미술관', 4: '정부서울청사 별관', 6: '정부서울청사', 7: '사직로 남쪽 · 내자동' };
d.subwayExits = d.subwayExits.filter(e => e.station !== '경복궁역');
Object.keys(exitInfo).forEach(no => { const p = EX[no]; if (!p) return; const n = nearestSeg(p.x, p.z, 1), dx = n ? n.x - p.x : 0, dz = n ? n.z - p.z : 1;
  /* 출구 계단은 길 쪽으로 열린다(dir: 들어가는 사람이 보는 쪽의 반대) */
  const dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'W' : 'E') : (dz > 0 ? 'N' : 'S');
  d.subwayExits.push({ station: '경복궁역', no: +no, line: 3, x: p.x, z: p.z, dir, sub: exitInfo[no] }); keepBox(p.x, p.z, 1.6); });
/* 안내소 · 해치 길잡이: 2번 출구 옆 자하문로 보도 */
if (EX[2]) { const k = d.kiosk, dx = EX[2].x + 1.6 - k.x, dz = EX[2].z - 2.2 - k.z; k.x += dx; k.z += dz; k.ax += dx; k.az += dz; keepBox(k.x, k.z, 2.4); }
{ const sp = d.signposts.find(s => s.id === 'station'); if (sp && EX[3]) { sp.x = EX[3].x + .2; sp.z = 1.0; sp.face = 'E'; keepBox(sp.x, sp.z, 1); } }
(d.pouches || []).forEach(p => { if (p.id === 'sejong' && EX[2]) { p.x = EX[2].x - 1.2; p.z = EX[2].z + 1.6; p.ax = p.x; p.az = p.z + .8; keepBox(p.x, p.z, .8); } });
d.pouches = (d.pouches || []).filter(p => p.id !== 'maru');
d.returns.forEach(r => { if (r.id === 'market' && mkt) { r.x = mkt.x2 + 1.2; r.z = (mkt.z1 + mkt.z2) / 2; } });

/* 따릉이: 301 경복궁역 7번 출구 앞, 4721 통인시장 정자(OSM 대여소 점) */
(R.bikeStations || []).forEach(b => {
  if (b.no === 301 && EX[7]) { b.x = EX[7].x - 2.2; b.z = EX[7].z; keepBox(b.x, b.z, 1.6); }
  if (b.no === 4721) { const p = poi('통인시장 정자'); if (p) { const f = faceTo(p.x, p.z, 3, -.2); b.x = f.x; b.z = f.z; keepBox(b.x, b.z, 1.6); } }
});

/* ---------- 7. 실제로 없는 게임 속 가게는 뺀다(2026-12-10 대표) ---------- */
const FAKE = ['hanbok', 'nine', 'adis', 'salo', 'caramel', 'bogeul', 'samgye', 'bakery', 'chinese', 'maru'];   // 2026-12-12 #61: 편의점(mart) · 천원숍(thousand) · 서촌탕(bath)은 data.js에서 아예 지웠다
FAKE.forEach(id => { const I = d.interiors[id]; if (I) I.closed = true; const p = place(id); if (p) { p.hidden = true; p.nomap = true; } });
d.shops = d.shops.filter(s => FAKE.indexOf(s.partner) < 0 && !OLD(s.x, s.z === undefined ? 3.5 : s.z));
d.windowWork = (d.windowWork || []).filter(w => FAKE.indexOf(w.shop) < 0);
d.seats = d.seats.filter(s => s.indoor || !OLD(s.x, s.z) || s.kind === 'table' || s.id === 'mb1');
{ const mb = d.seats.find(s => s.id === 'mb1'); if (mb) { const ddx = MK.dx - 28, ddz = MK.dz + 48.5;   // 이 의자는 data.js가 옮기지 않고 예전 시장 자리(dx 28, dz -48.5)에 맞춰 적혀 있다
    mb.x += ddx; mb.z += ddz; mb.ax += ddx; mb.az += ddz; } }
/* 월간 도장 '카라멜커피 휘핑라떼'는 게임 속 가게라 이달은 쉰다(실제 카멜커피 체험으로 바꾸는 건 다음 작업) */
d.monthly.missions.forEach(m => { if (m.id === 'latte') { m.ready = false; m.how = '게임 속 가게를 정리하는 중이라 이달은 쉬어요'; } });

/* ---------- 8. 장소 카드: 옛 자리에 남은 것은 숨기고, 큰 장소는 실제 자리로 ---------- */
const setAt = (id, x, z, h) => { const p = place(id); if (p) p.at = { x, z, h: h === undefined ? Math.PI : h }; };
if (mkt) setAt('market', mkt.x2 + .8, (mkt.z1 + mkt.z2) / 2, -Math.PI / 2);
if (EX[2]) setAt('station', EX[3] ? (EX[2].x + EX[3].x) / 2 : EX[2].x, 2.6, Math.PI);
{ const p = poi('세종마을음식문화거리') || null; const n = nearestSeg(-112, -9, 2); if (n) setAt('food', n.x, n.z, -Math.PI / 2); }
{ const v = vly; if (v) setAt('valley', (v.x1 + v.x2) / 2, (v.z1 + v.z2) / 2, -Math.PI / 2); }
d.places.forEach(p => { if (!p.at || p.hidden) return; const keepIds = ['market', 'station', 'food', 'valley', 'gallery', 'adidas', 'camelcoffee', 'salomontr'].concat(R.shops.map(s => s.id));
  if (keepIds.indexOf(p.id) >= 0 || p.inside) return; if (OLD(p.at.x, p.at.z)) { const n = nearestSeg(p.at.x, p.at.z); if (n && n.d < 6) { p.at.x = n.x; p.at.z = n.z; } else { p.hidden = true; p.nomap = true; } } });

/* ---------- 9. 그 밖에 옛 자리 좌표 ---------- */
d.blocks = (d.blocks || []).filter(b => !HG.cullOld((b.x1 + b.x2) / 2, (b.z1 + b.z2) / 2));
d.camOpen = (d.camOpen || []).filter(b => !OLD((b.x1 + b.x2) / 2, (b.z1 + b.z2) / 2));
d.signposts = d.signposts.filter(s => !HG.cullOld(s.x, s.z));
d.guide = [[-2.6, 36], [-2.6, 12], [-3, 6.5], [-10, 3.8], [-40, 3.5]];   // 발자국은 광장 → 사직로까지(그 뒤는 길 안내 선이 실제 길을 따라간다)
/* 밤길 빛: 실측 큰길(자하문로 · 필운대로 · 사직로 · 골목 이름 있는 길) 선분마다 10칸 간격 */
d.nightPath = (d.nightPath || []).filter(a => !HG.cullOld(a[0], a[1]));
segs.forEach(s => { if (s.kind > 2) return; const L = Math.hypot(s.bx - s.ax, s.bz - s.az); for (let t = 5; t < L; t += 10) d.nightPath.push([s.ax + (s.bx - s.ax) * t / L, s.az + (s.bz - s.az) * t / L, s.kind === 0 ? 2.6 : 2.0]); });
if (d.daily && d.daily.pool) d.daily.pool.forEach(m => { if (m.guide && typeof m.guide === 'object' && OLD(m.guide.x, m.guide.z)) m.guide = 'station'; });

/* ---------- 10. 이정표: 꼭 필요한 곳만, 걷는 길 한가운데가 아니라 길가(가장자리 안쪽 .5)에 ---------- */
{
  const sp = id => d.signposts.find(s => s.id === id);
  const pl = sp('plaza'); if (pl) { pl.to = ['palace', 'deoksu', 'kyobo']; pl.arrow = ['↑', '↓', '↘']; }   // 2026-12-10 대표: 광장 안내판 정리(역 화살표는 뺌)
  const st = sp('station'); if (st) { st.to = ['food', 'market', 'valley', 'gallery', 'plaza']; st.arrow = ['↑', '→', '↗', '→', '↓']; }
  /* 세종대로 대한문 앞: 남쪽으로 걸어온 사람이 읽는다(얼굴은 남쪽, 오른쪽이 서쪽) */
  if (d.walk.some(r => r.id === 'dsgF') && !sp('daehan')) d.signposts.push({ id: 'daehan', x: -7.5, z: 231.5, face: 'N', to: ['deoksu', 'doldam', 'plaza', 'kyobo'], arrow: ['→', '↗', '↓', '↓'] });
  /* 남은 이정표마다 서 있는 길을 찾아 가장자리로 민다. 넓은 광장 · 궁 안 마당은 그대로 */
  /* 깊이: 그 점이 걷는 길 안쪽으로 얼마나 들어가 있나(겹친 길 중 가장 깊은 값). 0.35~0.8이면 길가 */
  const depth = (x, z) => { let m = -1; d.walk.forEach(r => { if (r.indoor) return; let k;
    if (r.seg) { const dx = r.bx - r.ax, dz = r.bz - r.az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - r.ax) * dx + (z - r.az) * dz) / L)); k = r.hw - Math.hypot(r.ax + dx * t - x, r.az + dz * t - z); }
    else if (r.x1 !== undefined) k = Math.min(x - r.x1, r.x2 - x, z - r.z1, r.z2 - z); else return;
    if (k > m) m = k; }); return m; };
  d.signposts.forEach(s => {
    if (/^p/.test(s.id) && s.id !== 'plaza') return;
    const d0 = depth(s.x, s.z); if (d0 < 0 || d0 > 7) return;   // 넓은 광장 한가운데(7 넘게 깊은 곳)는 그대로
    let best = null;
    for (let dx = -6; dx <= 6; dx += .25) for (let dz = -6; dz <= 6; dz += .25) { const x = s.x + dx, z = s.z + dz, k = depth(x, z); if (k < .4 || k > .75) continue; const c = Math.hypot(dx, dz); if (!best || c < best.c) best = { x, z, c }; }
    if (best) { s.x = +best.x.toFixed(2); s.z = +best.z.toFixed(2); s.edge = true; }
  });
}
})();
