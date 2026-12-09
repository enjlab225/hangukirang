/* 대전이랑 첫 판 데이터(뼈대). 서촌이랑의 지도·장소 카드·오늘의 미션·엽전 보상 화면을 그대로 쓰고, 대전 장소와 길만 이 파일에 따로 둔다.
   - cards: 장소 카드(shared/placecard.js와 같은 모양). addrOk: false = 주소 확인 중, walk: 'checking' = 실제 걷는 길 확인 전
   - course: 짧은 도보 코스 한 개(순서만. 거리는 지도 앱 대조 전이라 '약'으로만 적는다)
   - daily: 오늘의 미션(서촌 seochon/js/town23.js와 같은 꼴: slots마다 하나씩 고른다)
   - verify: 공개 전에 지도 앱·거리뷰·현장으로 확인할 지점
   주소 출처(2026-12-09 공개 웹 조사, daejeon/README.md 표): 대전역 중앙로 215(위키백과), 대전중앙시장 대전로 783(관광 자료 여러 곳),
   성심당 본점 대종로480번길 15. 옛 충남도청은 자료마다 중앙로 101 · 85 · 155로 달라 addrOk: false */
window.HG = window.HG || {};
HG.cities = HG.cities || {};
HG.cities.daejeon = {
  id: 'daejeon', name: '대전이랑', en: 'Daejeon', status: 'draft',
  course: { id: 'wondosim', name: '원도심 시장·빵 골목 산책', en: 'Old Downtown Market Walk', km: '중앙로만 약 1.2km, 시장 · 으능정이 골목을 더하면 약 1.5~2km(추정)',
    order: ['station', 'market', 'dosi'],
    legs: [ ['station', 'market', '대전역 서광장에서 횡단보도를 건너면 시장. 대전역과 대전천 사이'], ['market', 'dosi', '목척교로 대전천을 건너 중앙로역을 지나 서쪽 끝, 대전역을 마주 보는 옛 충남도청'] ],
    landmarks: [ { ko: '성심당 본점', where: '대종로480번길 15(은행동), 으능정이 거리 근처', note: '실제 가게. 겉모습·간판만, 상호 사용과 입구 방향 확인 전' } ] },
  cards: {
    station: { ko: '대전역', en: 'Daejeon Station', line: 'KTX · 1호선 Line 1', addr: '대전 동구 중앙로 215', addrOk: true, addrEn: 'Jungang-ro, Dong-gu, Daejeon',
      exits: [ ['서광장 West Plaza', '원도심(중앙시장 · 중앙로) 쪽. 도시철도 출구 번호는 자료마다 달라 확인 중'] ], walk: 'checking',
      game: '대전이랑 출발점: 서광장', exp: null, map: '대전역' },
    market: { ko: '대전중앙시장', en: 'Daejeon Jungang Market', line: '대전역과 대전천 사이', addr: '대전 동구 대전로 783', addrOk: true, addrEn: '783 Daejeon-ro, Dong-gu, Daejeon',
      exits: [ ['대전역 서광장', '횡단보도를 건너면 시장. 정문은 동3문으로 알려져 있어요'] ], walk: 'checking',
      game: '중앙로 북쪽 시장 골목(게임 배치)', exp: '꽈배기 한 봉 사서 쉼터 의자에서 한입', map: '대전중앙시장' },
    dosi: { ko: '옛 충남도청 (대전근현대사전시관)', en: 'Daejeon Modern History Exhibition Hall', line: '1932년 청사 · 등록문화재', addr: '대전 중구 중앙로 101', addrOk: false, addrEn: '101 Jungang-ro, Jung-gu, Daejeon',
      exits: [ ['중앙로역 6번 출구', '걸어서 약 3분(대전시 관광 안내)'] ], exitNote: '자료마다 주소가 중앙로 101 · 85 · 155로 달라 확인 중이에요', walk: 'checking',
      game: '중앙로 서쪽 끝, 대전역을 마주 봐요', exp: '앞뜰 화단 복주머니', map: '대전근현대사전시관' }
  },
  /* 오늘의 미션(서촌 엔진 town23이 읽는다. 3D 거리는 seochon/js/dj.js · town31.js). 출발점이 대전역 서광장이라 첫 칸은 걸어가서 찾는 곳으로 */
  daily: { reward: 30, slots: [
    [ { id: 'find-eun', kind: 'arrive', place: 'djeun', name: '으능정이 문화의 거리 찾아가기', how: '지도에서 으능정이를 골라 길 따라가기로 빛 지붕 아래까지 걸어가요', guide: 'djeun' },
      { id: 'find-dosi', kind: 'arrive', place: 'djdosi', name: '옛 충남도청 찾아가기', how: '지도에서 옛 충남도청을 골라 중앙로 서쪽 끝까지 걸어가요', guide: 'djdosi' } ],
    [ { id: 'market-snack', kind: 'bagBite', name: '중앙시장 간식 한입', how: '시장 골목 노점에서 꽈배기를 사서 쉼터 의자에 앉아 한입 먹어요', guide: 'djmarket' } ],
    [ { id: 'pouch-dosi', kind: 'pouch', pouch: 'dosi', name: '옛 충남도청 앞 복주머니 찾기', how: '도청 앞 화단 가장자리에 숨은 복주머니를 열어 봐요', guide: 'djdosi' } ] ] },
  coupons: [],
  verify: [
    '도시철도 대전역 출구 번호(중앙시장 2번 · 서광장 4번 / 3번으로 자료가 갈림)와 서광장에서 시장으로 건너는 횡단보도 위치',
    '시장 출입구가 중앙로 북쪽 · 남쪽 어디에 있는지(게임은 북쪽 골목), 정문 동3문 자리',
    '으능정이 거리 입구가 중앙로역보다 동쪽인지 서쪽인지, 중앙로 북쪽인지(게임은 중앙로역 조금 동쪽 북쪽 골목)',
    '대전 스카이로드 지금 운영 여부와 시간',
    '옛 충남도청 주소(중앙로 101 / 85 / 155)',
    '성심당 상호를 게임에 써도 되는지(지금은 이름 없이 빵 골목 안내만)',
    '서광장에서 시장까지, 코스 전체 걷는 시간(지도 앱 길찾기 기준)'
  ]};
