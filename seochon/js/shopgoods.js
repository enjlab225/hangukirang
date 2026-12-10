/* 한국이랑 · 실제 가게의 대표 메뉴 · 인기 상품 · 공개된 혜택(2026-12-10 웹 확인)
   - 게임(town38.js)과 혜택 모음 페이지(benefits.html)가 같이 읽는다
   - 값은 '확인한 날의 사실'로 원 단위 글자만 적는다. 게임 속 결제는 엽전(냥)이고 이 값과 관계없다
   - 상품 사진 · 로고는 쓰지 않는다. 게임 속 진열은 자체 그림(색 상자 · 병 모양)이다
   - 쿠폰 · 혜택은 공개된 출처가 있는 것만 적는다. 지어내지 않는다. 확인 못 하면 '없어요'로 둔다
   - 제휴 링크는 affiliate.js 한 곳에서 켠다(이 파일의 key로 찾는다)
   출처 · 확인 범위: RESEARCH.md 14절 */
window.HG = window.HG || {};
(function () {
const DC = rid => 'https://www.diningcode.com/profile.php?rid=' + rid;
const DSM = no => 'https://www.daisomall.co.kr/pd/pdr/SCR_PDR_0001?pdNo=' + no;
const OYG = no => 'https://www.oliveyoung.co.kr/store/goods/getGoodsDetail.do?goodsNo=' + no;
const SAL = h => 'https://salomon.co.kr/products/' + h;
HG.goods = {
  asOf: '2026-12-10',
  note: '값은 확인한 날 기준이라 바뀔 수 있어요. 실제 매장 메뉴판과 공식 누리집이 우선이에요.',
  /* 게임 안에 있는 실제 가게(id는 data.js realMap.shops · places와 같다) */
  shops: {
    camelcoffee: { name: '카멜커피 서촌점', kind: 'menu', addr: '종로구 효자로 31',
      src: [['다이닝코드 메뉴판 · 후기', DC('Yq0lCkDVAl0O')]],
      items: [
        { key: 'camel-camel', name: '카멜커피', price: '6,500원', note: '플랫화이트 위에 크림을 얇게 올린 대표 커피' },
        { key: 'camel-heritage', name: '헤리티지라떼', price: '6,500원', note: '코코넛 밀크 바탕에 에스프레소 크림' },
        { key: 'camel-vanilla', name: '바닐라라떼', price: '7,000원', note: '직접 만든 바닐라 시럽' },
        { key: 'camel-ccc', name: 'CCC(카멜클래식크림)', price: '6,500원', note: '우유 크림을 가득 넣은 빵' },
        { key: 'camel-msgr', name: 'MSGR(미숫가루)', price: '7,000원', note: '열두 가지 곡물' } ] },
    salomontr: { name: '살로몬 트레일런 서울', kind: 'shoes', addr: '종로구 통의동 4',
      src: [['살로몬 공식몰 베스트 목록', 'https://salomon.co.kr/collections/sal_best-seller']],
      lead: '공식몰 베스트 목록의 운동화 네 켤레. 매장 안 선반에서 비슷하게 만든 게임 모형(로고 없음)을 신어 볼 수 있어요',
      items: [
        { key: 'sal-xt6gtx', name: 'XT-6 GTX', price: '295,000원', note: '공식몰 베스트 2위(신발 중 1위)', url: SAL('l45416900'), urlLabel: '살로몬 공식몰에서 보기' },
        { key: 'sal-xtwgtx', name: 'XT-위스퍼 GTX', price: '250,000원', note: '공식몰 베스트 9위', url: SAL('l45397700'), urlLabel: '살로몬 공식몰에서 보기' },
        { key: 'sal-xapro', name: 'XA 프로 3D', price: '235,000원', note: '공식몰 베스트 13위', url: SAL('l41617400'), urlLabel: '살로몬 공식몰에서 보기' },
        { key: 'sal-xt6', name: 'XT-6', price: '280,000원', note: '공식몰 베스트 14위', url: SAL('l41086600'), urlLabel: '살로몬 공식몰에서 보기' } ] },
    daiso: { name: '다이소 경복궁역점', kind: 'goods', addr: '종로구 자하문로2길 4',
      src: [['다이소몰 검색 · 랭킹(겨울 상품)', 'https://www.daisomall.co.kr/ds/rank/C105']],
      lead: '다이소몰에서 많이 산 겨울 상품. 매장 앞 두 줄 진열대는 게임 속 그림이고, 경복궁역점 재고는 아니에요',
      items: [
        { key: 'dai-hotpack15', name: '손난로형 핫팩 대용량 15개입', price: '5,000원', note: '구매 2.1만+', url: DSM(1058047), urlLabel: '다이소몰에서 보기', look: { shape: 'pack', c: 0xd9302c } },
        { key: 'dai-minihot', name: '미니 핫팩 5개입', price: '1,000원', note: '구매 1.6만+', url: DSM(1012685), urlLabel: '다이소몰에서 보기', look: { shape: 'pack', c: 0xe58a2a } },
        { key: 'dai-socks', name: '꽈배기 털 안감 수면 양말', price: '3,000원', note: '겨울 신상품', url: DSM(1081534), urlLabel: '다이소몰에서 보기', look: { shape: 'sock', c: 0xf1e6cf } },
        { key: 'dai-neck', name: '도톰 플리스 넥워머', price: '2,000원', note: '겨울 신상품', url: DSM(1087596), urlLabel: '다이소몰에서 보기', look: { shape: 'roll', c: 0x2f3e5c } },
        { key: 'dai-glove', name: '방한장갑(L)', price: '3,000원', note: '별점 4.7', url: DSM(1001655), urlLabel: '다이소몰에서 보기', look: { shape: 'glove', c: 0x3a3f47 } },
        { key: 'dai-mug', name: '보온 머그 텀블러 520ml', price: '5,000원', note: '별점 4.7', url: DSM(1070405), urlLabel: '다이소몰에서 보기', look: { shape: 'cup', c: 0x8fae9a } },
        { key: 'dai-bottle', name: '스텐 대용량 보온병 700ml', price: '5,000원', note: '별점 4.7', url: DSM(1036160), urlLabel: '다이소몰에서 보기', look: { shape: 'bottle', c: 0xb9bec4 } },
        { key: 'dai-cocoa', name: '마시멜로 핫초코 224g', price: '5,000원', note: '랭킹 8위', url: DSM(982725204), urlLabel: '다이소몰에서 보기', look: { shape: 'box', c: 0x6b4430 } } ] },
    oliveyoung: { name: '올리브영 경복궁역점', kind: 'goods', addr: '종로구 자하문로 9',
      src: [['올리브영 온라인 랭킹(전체)', 'https://www.oliveyoung.co.kr/store/main/getBestList.do'], ['매장 주소: OSM node 13955983251 · 여행 안내(ktriptips 4014255)', 'https://www.openstreetmap.org/node/13955983251']],
      lead: '올리브영 온라인 랭킹 상위에서 고른 겨울 보습 · 장벽 상품. 값은 랭킹 화면의 할인가(기획 세트)라 매장과 다를 수 있어요',
      items: [
        { key: 'oy-anua', name: '아누아 피디알엔 히알루론산 캡슐 100 세럼 30ml 기획', price: '27,400원', note: '랭킹 1위', url: OYG('A000001004697'), urlLabel: '올리브영에서 보기', look: { shape: 'dropper', c: 0xd8e4ec } },
        { key: 'oy-mediheal', name: '메디힐 에센셜 마스크팩 10+2매', price: '10,000원부터', note: '랭킹 2위', url: OYG('A000000223414'), urlLabel: '올리브영에서 보기', look: { shape: 'pack', c: 0x7fb7c9 } },
        { key: 'oy-aestura', name: '에스트라 아토베리어365 크림 80ml 기획', price: '25,400원', note: '랭킹 3위', url: OYG('A000001004778'), urlLabel: '올리브영에서 보기', look: { shape: 'tube', c: 0xf4f1ea } },
        { key: 'oy-cica', name: '라로슈포제 시카플라스트 밤 B5+ 100ml', price: '29,400원', note: '랭킹 5위', url: OYG('A000001004805'), urlLabel: '올리브영에서 보기', look: { shape: 'tube', c: 0xe6eef4 } },
        { key: 'oy-snature', name: '에스네이처 아쿠아 스쿠알란 수분크림 60ml 기획', price: '21,900원', note: '랭킹 7위', url: OYG('A000001003698'), urlLabel: '올리브영에서 보기', look: { shape: 'jar', c: 0x9cc7e0 } },
        { key: 'oy-torriden', name: '토리든 다이브인 저분자 히알루론산 세럼 50ml 기획', price: '34,900원', note: '랭킹 10위', url: OYG('A000001005333'), urlLabel: '올리브영에서 보기', look: { shape: 'dropper', c: 0x9fd0e6 } },
        { key: 'oy-lip', name: '브링그린 대나무히알루 립에센스 3입', price: '9,500원부터', note: '랭킹 46위 · 겨울 입술', url: OYG('A000001005874'), urlLabel: '올리브영에서 보기', look: { shape: 'stick', c: 0x8fbf7a } },
        { key: 'oy-illiyoon', name: '일리윤 세라마이드 아토 로션 600ml 기획', price: '25,000원부터', note: '랭킹 49위 · 건조한 몸', url: OYG('A000001005421'), urlLabel: '올리브영에서 보기', look: { shape: 'pump', c: 0xf2f2ee } } ] },
    tosok: { name: '토속촌 삼계탕', kind: 'menu', addr: '종로구 자하문로5길 5',
      src: [['다이닝코드 메뉴판', DC('WofxzkNtWGj8')]],
      items: [
        { key: 'tosok-samgye', name: '토속촌 삼계탕', price: '20,000원', note: '대표 메뉴' },
        { key: 'tosok-ogol', name: '오골계 삼계탕', price: '25,000원' },
        { key: 'tosok-ot', name: '옻계탕', price: '20,000원' },
        { key: 'tosok-chicken', name: '전기구이 통닭', price: '19,000원' },
        { key: 'tosok-pajeon', name: '해물파전', price: '17,000원' } ] },
    yeonghwa: { name: '영화루', kind: 'menu', addr: '종로구 자하문로7길 65',
      src: [['다이닝코드 메뉴판', DC('bvamuae5Ksaq')], ['엘르 소개 기사(고추간짜장)', 'https://www.elle.co.kr/article/54427']],
      items: [
        { key: 'yh-gochu', name: '고추간짜장', price: '12,000원', note: '청양고추로 낸 매운맛. 덜 맵게 부탁할 수 있다는 소개가 있어요' },
        { key: 'yh-gochujjam', name: '고추짬뽕', price: '12,000원' },
        { key: 'yh-ganjja', name: '간짜장', price: '10,000원' },
        { key: 'yh-jjajang', name: '짜장면', price: '9,000원' },
        { key: 'yh-jjamppong', name: '짬뽕', price: '10,000원' } ] },
    hyoja: { name: '효자베이커리', kind: 'menu', addr: '종로구 필운대로 54',
      src: [['다이닝코드 메뉴판 · 후기', DC('hlnzJ0LASJQc')]],
      items: [
        { key: 'hyoja-corn', name: '콘브레드', price: '8,000원', note: '가장 유명한 빵. 나오는 시간에 맞춰 가는 후기가 많아요' },
        { key: 'hyoja-walnut', name: '양과자 호두타르트', price: '6,500원', note: '이른 오후에 떨어지는 날이 많다는 안내' },
        { key: 'hyoja-onion', name: '어니언크림치즈소보로', price: '6,500원' },
        { key: 'hyoja-almond', name: '아몬드센베이', price: '8,000원' },
        { key: 'hyoja-fig', name: '발효무화과빵', price: '6,500원' } ] }
  },
  /* 게임에는 아직 없는 동네 대표 가게(다이닝코드 지역 순위 상위 · 메뉴판). 혜택 모음 페이지에만 보인다 */
  areas: [
    { area: '광화문', shops: [
      { name: '광화문 미진 본점', addr: '종로구 종로 19', src: DC('QlMrlKl3A6ry'), items: [['냉메밀', '12,000원'], ['비빔메밀', '12,000원'], ['보쌈정식', '12,000원'], ['메밀 김치전', '17,000원']] },
      { name: '우육면관 광화문점', addr: '종로구 종로7길 29-14', src: DC('1kHkmNbMRcB4'), items: [['우육면', '12,000원'], ['우육면 진', '15,000원'], ['수교(물만두)', '8,000원']] },
      { name: '테일러커피 서촌 경복궁점', addr: '종로구 효자로 15', src: DC('15evzde0Yv4B'), items: [['아인스페너', '7,000원'], ['카페 라떼', '6,300원'], ['코코프레도', '7,000원']] } ] },
    { area: '덕수궁 · 정동', shops: [
      { name: '덕수정', addr: '중구 정동길 41', src: DC('ynFnW1GEpEBA'), items: [['부대찌개', '10,000원'], ['오징어볶음', '14,000원'], ['삼치구이', '14,000원']] },
      { name: '허수아비돈까스', addr: '중구 정동길 2-2', src: DC('Mcpv69rJDWm7'), items: [['히레까스', '14,000원'], ['로스까스', '13,000원'], ['코돈부르', '16,000원']] },
      { name: '광화문국밥', addr: '중구 세종대로21길 53', src: DC('l0id7CmcvjwY'), items: [['돼지국밥', '12,000원'], ['평양냉면', '15,000원'], ['피순대', '17,000원']] } ] },
    { area: '조계사 · 인사동', shops: [
      { name: '오레노라멘 인사점', addr: '종로구 율곡로 49-4', src: DC('BA73fQd8nXzJ'), items: [['토리빠이탄', '13,000원'], ['카라빠이탄', '13,000원']] } ] },
    { area: '북촌 · 안국', shops: [
      { name: '깡통만두 안국', addr: '종로구 북촌로2길 5-6', src: DC('Te0e56ZL6lxA'), items: [['손만둣국', '14,000원'], ['칼만두', '12,000원'], ['비빔국수', '13,000원'], ['찐만두', '12,000원']] },
      { name: '호이식 안국역', addr: '종로구 북촌로2길 10', src: DC('q8thMGfw9yay'), items: [['닭구이 칼국수', '12,000원'], ['미나리 해물파전', '18,000원'], ['삼계칼국수', '15,000원']] },
      { name: '런던 베이글 뮤지엄 안국', addr: '종로구 북촌로4길 20', src: DC('xOAPSFIxvqdP'), items: [['감자 치즈 베이글', '5,500원'], ['바질 베이글', '4,700원'], ['플레인 베이글', '3,800원']] },
      { name: '소금집 델리 안국점', addr: '종로구 북촌로4길 19', src: DC('UrmDCDERY6Hi'), items: [['잠봉뵈르', '10,800원'], ['루벤', '13,800원']] } ] }
  ],
  /* 공개된 혜택(누구나 쓰는 것). 매장 쿠폰은 확인된 것이 생기면 coupons에 넣는다 */
  benefits: [
    { id: 'hanbok', title: '한복을 입으면 고궁 무료 관람', where: '경복궁 · 덕수궁 등 궁궐(궁능유적본부)',
      how: '저고리와 치마(또는 바지)를 갖춰 입으면 돼요. 원피스형은 여미는 깃의 저고리 모양이어야 인정돼요',
      when: '상시(궁궐 휴궁일 제외)', src: [['궁능유적본부 자주 묻는 질문 기준을 다룬 팩트체크 기사(2026-05-08)', 'https://v.daum.net/v/20260508063202285']] },
    { id: 'yeopjeon', title: '통인시장 엽전 도시락', where: '통인시장 고객만족센터 2층(도시락카페)',
      how: '엽전을 사서 시장 가게를 돌며 반찬을 담아요. 엽전 1개 500원(2025-05 기사)',
      when: '화요일 · 셋째 일요일 쉼', src: [['서울시 미디어허브', 'https://mediahub.seoul.go.kr/archives/2014553']] }
  ],
  coupons: [],
  couponNote: '지금 확인된 매장 쿠폰은 없어요. 가게와 협의되거나 공식 쿠폰이 확인되면 출처와 기간을 붙여 여기에 올려요.'
};
})();
