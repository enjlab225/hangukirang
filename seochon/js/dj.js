/* 한국이랑 · 대전이랑 첫 판 데이터(서촌 엔진에 붙이는 떨어진 자리). 거리는 town31.js가 짓는다
   - 대전 원도심 길은 서촌 지도와 이어지지 않으므로 멀리 떨어진 자리(O)에 짓는다(교보문고 · 흥례문 앞마당과 같은 방식)
   - 좌표: 아래 숫자는 O 기준 지역 좌표. x 동(+)·서(-), z 남(+)·북(-). 중앙로가 동서로 놓인다
     대전역 서광장(동쪽 끝) → 중앙시장 입구(북쪽 골목) → 대전천 · 목척교 → 중앙로역 → 으능정이 문화의 거리(북쪽 골목) → 옛 충남도청(서쪽 끝)
   - 실제 거리(약 1.1km)는 줄였다. 확인 상태는 daejeon/js/city.js(cards · verify)와 daejeon/README.md에 적는다
   - 주소 ?city=daejeon 으로 열면 대전역 서광장에서 시작하고, 오늘의 미션도 대전 것으로 바뀐다 */
(function () {
'use strict';
const d = HG.data, CY = HG.cities && HG.cities.daejeon;
if (!CY) return;
const O = { x: 0, z: 2400 }, PI = Math.PI;
const g = (x, z) => ({ x: O.x + x, z: O.z + z });
const rect = (o, x1, x2, z1, z2) => Object.assign(o, { dj: true, x1: O.x + x1, x2: O.x + x2, z1: O.z + z1, z2: O.z + z2 });
const DJ = /[?&]city=daejeon(&|$)/.test(location.search);
const L = {   // 지역 좌표의 주요 자리(town31.js가 같은 값으로 짓는다)
  road: { x1: -112, x2: 98, zN: -6.6, zS: 6.6, walk: 3.8 },   // 중앙로 왕복 6차로(2010 기사)를 줄여서
  plaza: { x1: 98, x2: 124, z1: -22, z2: 22 }, station: { x: 130 },
  market: { x1: 70, x2: 77, z1: -52 }, river: { x1: 36, x2: 48 }, subway: { x: -46 },   // 목척교는 대전역에서 약 1/3, 중앙로역은 약 2/3 지점(역간 0.83km / 중앙로 1.2km)
  eun: { x1: -24.5, x2: -15.5, z1: -66 }, dosi: { x1: -126, x2: -112, front: -128 },   // 으능정이 입구가 중앙로역 앞인지 뒤인지는 자료 없음 → 게임 배치
  stall: { x: 78.6, z: -30 }, cross: [73.5, -20, -72]
};
d.daejeon = { on: true, start: DJ, O: O, L: L, city: CY };

/* 걷는 길(f: 0 북쪽을 본다, 1 서쪽, -1 동쪽) */
d.walk.push(
  rect({ id: 'djplaza', name: '대전역 서광장', f: 1 }, L.plaza.x1, L.plaza.x2 - 12, L.plaza.z1, L.plaza.z2),
  rect({ id: 'djplazaE', name: '대전역 서광장 · 역 앞', f: -1 }, L.plaza.x2 - 12, L.plaza.x2, L.plaza.z1, L.plaza.z2),   // 역 앞에서는 역을 바라본다
  rect({ id: 'djN', name: '중앙로 북쪽 보도', f: 1 }, L.road.x1, L.road.x2 + .5, L.road.zN - L.road.walk, L.road.zN),
  rect({ id: 'djS', name: '중앙로 남쪽 보도', f: 1 }, L.road.x1, L.road.x2 + .5, L.road.zS, L.road.zS + L.road.walk),
  rect({ id: 'djmk', name: '대전중앙시장', f: 0 }, L.market.x1, L.market.x2, L.market.z1, L.road.zN - L.road.walk + .4),   // 보도와 조금만 겹친다(겹친 곳은 보도 쪽 시선)
  rect({ id: 'djeun', name: '으능정이 문화의 거리', f: 0 }, L.eun.x1, L.eun.x2, L.eun.z1, L.road.zN - L.road.walk + .4),
  rect({ id: 'djdosi', name: '옛 충남도청 앞', f: 1 }, L.dosi.x1, L.dosi.x2 + .5, -24, 24));
L.cross.forEach((x, i) => d.walk.push(rect({ id: 'djx' + i, name: '중앙로 횡단보도', f: 1 }, x - 2.4, x + 2.4, L.road.zN - .5, L.road.zS + .5)));

/* 시장 골목 의자(동서를 보고 앉는 긴 의자. 서촌 광장 벤치와 같은 모양으로 그린다). 시장에서 산 봉투를 여기 펼쳐 먹는다 */
[-22, -36].forEach((z, i) => { const p = g(L.market.x1 + .55, z); d.seats.push({ id: 'djb' + i, kind: 'bench', label: '시장 쉼터 의자', x: p.x, z: p.z, h: PI / 2, ax: p.x + 1, az: p.z }); });
/* 옛 충남도청 앞 의자 */
[-13, 13].forEach((z, i) => { const p = g(L.dosi.x1 + 1.6, z); d.seats.push({ id: 'djd' + i, kind: 'bench', label: '도청 앞 의자', x: p.x, z: p.z, h: PI / 2, ax: p.x + 1, az: p.z }); });

/* 시장 간식(게임 속 노점. 실제 가게 이름을 쓰지 않는다). cart: 'dj'라 서촌 포장마차 메뉴에는 안 나온다 */
d.cartFoods.push({ id: 'djtwist', cart: 'dj', item: '꽈배기', price: 20, pieces: 3, unit: '개', color: '#a8642a', look: { col: [0xd9a04e, 0xc98a3a], s: [.075, .028, .036] } });

/* 밤길 빛: 중앙로 양쪽 보도, 시장 골목, 으능정이 */
for (let x = L.road.x1 + 6; x < L.road.x2; x += 14) [L.road.zN - 1.9, L.road.zS + 1.9].forEach(z => { const p = g(x, z); d.nightPath.push([p.x, p.z, 2.2]); });
[-16, -30, -44].forEach(z => { const p = g(73.5, z); d.nightPath.push([p.x, p.z, 2.0]); });
[-18, -32, -46, -60].forEach(z => { const p = g(-20, z); d.nightPath.push([p.x, p.z, 2.2]); });

/* 복주머니: 옛 충남도청 앞 화단 */
{ const p = g(L.dosi.x1 + 5.0, -9.6), a = g(L.dosi.x1 + 6.1, -9.6); d.pouches.push({ id: 'dosi', name: '쪽빛', hex: 0x2f4b8a, x: p.x, z: p.z, y: .38, ax: a.x, az: a.z, ah: -PI / 2, where: '옛 충남도청 앞 화단' }); }

/* 장소(검색 · 지도 · 길 따라가기). 서촌에 있을 때 고르면 바로 가기(대전역)로 간다 */
const C = CY.cards;
const real = (k, extra) => ({ name: C[k].ko, text: (C[k].addrOk ? C[k].addr : C[k].addr + '(주소 확인 중)') + '. ' + extra });
d.places.push(
  { id: 'djstation', dj: true, major: true, name: '대전역 서광장', keys: ['대전역', '대전', 'KTX', '서광장', 'Daejeon Station', 'Daejeon'], desc: '대전이랑 출발점. 서울에서 KTX로 오면 여기서 시작해요', at: Object.assign(g(110, 0), { h: -PI / 2 }),
    real: real('station', '서광장은 원도심(중앙시장 · 중앙로) 쪽이에요. 게임 속 거리와 크기는 줄였어요.') },
  { id: 'djmarket', dj: true, major: true, name: '대전중앙시장', keys: ['중앙시장', '대전중앙시장', '시장', '꽈배기', 'Jungang Market'], desc: '대전역 서광장에서 중앙로 북쪽 보도를 따라 서쪽으로. 시장 골목에서 간식을 사서 쉼터 의자에 앉아 먹어요', at: Object.assign(g(73.5, -12), { h: PI }),
    real: real('market', '게임 속 노점과 간식은 분위기만 살린 가상 가게예요.') },
  { id: 'djeun', dj: true, major: true, name: '으능정이 문화의 거리', keys: ['으능정이', '으능정이 거리', '스카이로드', '은행동', 'Euneungjeongi'], desc: '대전천(목척교)을 건너 중앙로를 따라 서쪽, 중앙로역 조금 앞 북쪽 골목. 머리 위 빛 지붕 아래를 걸어요', at: Object.assign(g(-20, -15), { h: PI }),
    real: { name: '으능정이 문화의 거리', text: '실제 거리는 대전 중구 은행동, 중앙로역 근처예요. 빛 지붕(대전 스카이로드)은 길이 214m로 알려져 있어요. 골목이 중앙로 어느 쪽에서 시작하는지와 지금 운영 시간은 확인 중이라, 게임 속 위치와 빛 무늬는 분위기만 살렸어요.' } },
  { id: 'djdosi', dj: true, major: true, name: '옛 충남도청', keys: ['충남도청', '옛 충남도청', '도청', '근현대사전시관', '대전근현대사전시관'], desc: '중앙로 서쪽 끝. 1932년에 지은 옛 도청 건물을 바라보며 서요', at: Object.assign(g(-114.5, 0), { h: -PI / 2 }),
    real: real('dosi', '관람 시간과 휴관일은 공식 안내를 확인하세요.') });

if (!DJ) return;
/* 대전 주소로 열었을 때: 대전역 서광장에서 서쪽(중앙로)을 보고 시작, 오늘의 미션은 대전 것 */
const sp = g(117, 1.2); d.spawn = { x: sp.x, z: sp.z, h: PI / 2 };   // 역을 등지고 내린 자리에서 역을 바라본다(카메라가 역 쪽)
d.daily = CY.daily;
})();
