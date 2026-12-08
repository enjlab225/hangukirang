/* 대전이랑 첫 판 데이터(뼈대). 서촌이랑의 지도·장소 카드·오늘의 미션·엽전 보상 화면을 그대로 쓰고, 대전 장소와 길만 이 파일에 따로 둔다.
   - cards: 장소 카드(shared/placecard.js와 같은 모양). addrOk: false = 주소 확인 중, walk: 'checking' = 실제 걷는 길 확인 전
   - course: 짧은 도보 코스 한 개(순서만. 거리는 지도 앱 대조 전이라 '약'으로만 적는다)
   - daily: 오늘의 미션(서촌 seochon/js/town23.js와 같은 꼴: slots마다 하나씩 고른다)
   - verify: 공개 전에 지도 앱·거리뷰·현장으로 확인할 지점
   주소 출처(2026-12-08 공개 웹 검색): 옛 충남도청 중앙로 101(한 자료는 85), 성심당 본점 대종로480번길 15.
   대전역·대전중앙시장 도로명 주소는 아직 확인하지 못했다(addrOk: false) */
window.HG = window.HG || {};
HG.cities = HG.cities || {};
HG.cities.daejeon = {
  id: 'daejeon', name: '대전이랑', en: 'Daejeon', status: 'draft',
  course: { id: 'wondosim', name: '원도심 시장·빵 골목 산책', en: 'Old Downtown Market Walk', km: '약 1.5km (확인 전)',
    order: ['station', 'market', 'dosi'],
    legs: [ ['station', 'market', '대전역 서광장에서 서쪽 중앙로 쪽으로, 대전천을 건너기 전 시장 골목'], ['market', 'dosi', '대전천을 건너 중앙로를 따라 서쪽 끝, 옛 충남도청 정문'] ],
    landmarks: [ { ko: '성심당 본점', where: '대종로480번길 15(은행동), 으능정이 거리 근처', note: '실제 가게. 겉모습·간판만, 상호 사용과 입구 방향 확인 전' } ] },
  cards: {
    station: { ko: '대전역', en: 'Daejeon Station', line: 'KTX · 1호선 Line 1', addr: '대전 동구 중앙로 215', addrOk: false, addrEn: 'Jungang-ro, Dong-gu, Daejeon',
      exits: [ ['서광장 West Plaza', '원도심(중앙시장 · 중앙로) 쪽. 지하철 출구 번호는 확인 중'] ], walk: 'checking',
      game: '게임 길은 아직 만들지 않았어요', exp: null, map: '대전역' },
    market: { ko: '대전중앙시장', en: 'Daejeon Jungang Market', line: '대전역과 대전천 사이', addr: '대전 동구 중앙시장 일대', addrOk: false, addrEn: 'Jungang Market, Dong-gu, Daejeon',
      exits: [ ['대전역 서광장', '서쪽으로 걸어서 몇 분(거리 확인 중)'] ], walk: 'checking',
      game: '게임 길은 아직 만들지 않았어요', exp: '엽전 간식 한입(서촌 포장마차 체험 재사용 예정)', map: '대전중앙시장' },
    dosi: { ko: '옛 충남도청 (대전근현대사전시관)', en: 'Daejeon Modern History Exhibition Hall', line: '1932년 청사 · 등록문화재', addr: '대전 중구 중앙로 101', addrOk: false, addrEn: '101 Jungang-ro, Jung-gu, Daejeon',
      exits: [ ['중앙로역', '중앙로를 따라 서쪽 끝(출구 번호 확인 중)'] ], exitNote: '자료마다 주소가 중앙로 101과 85로 달라 확인 중이에요', walk: 'checking',
      game: '게임 길은 아직 만들지 않았어요', exp: null, map: '대전근현대사전시관' }
  },
  daily: { reward: 30, slots: [
    [ { id: 'find-station', kind: 'arrive', place: 'station', name: '대전역 서광장 찾아가기', how: '지도에서 대전역을 골라 서광장까지 걸어가요' } ],
    [ { id: 'market-snack', kind: 'bagBite', name: '중앙시장 간식 한입', how: '시장 노점에서 간식을 사서 앉아 한입 먹어요' } ],
    [ { id: 'pouch-dosi', kind: 'pouch', pouch: 'dosi', name: '옛 충남도청 앞 복주머니 찾기', how: '정문 앞 화단 근처에 숨은 복주머니를 열어 봐요' } ] ] },
  coupons: [],
  verify: [
    '대전역 서광장 출구와 지하철 1호선 대전역 출구 번호, 서광장에서 중앙시장으로 가는 첫 횡단보도',
    '대전중앙시장 도로명 주소와 대표 입구(동문·서문 이름), 대전천 다리 이름',
    '중앙로를 따라 옛 충남도청까지의 순서: 중앙로역 출구, 으능정이 거리 입구, 성심당 본점 골목',
    '옛 충남도청 주소(중앙로 101 / 85)와 정문 방향, 관람 시간(공식 안내)',
    '성심당 상호를 게임에 써도 되는지(겉모습·간판만), 입구 방향',
    '코스 전체 거리와 걷는 시간(지도 앱 길찾기 기준)'
  ]
};
