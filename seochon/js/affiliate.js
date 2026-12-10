/* 한국이랑 · 제휴(수수료) 링크 설정: 이 파일 한 곳만 고친다
   - 게임(서촌이랑)과 혜택 모음 페이지(seochon/benefits.html)가 같이 읽는다
   - 제휴 프로그램에 가입하고 받은 링크를 links에 붙여 넣고, 그 프로그램의 on을 true로 바꾸면
     해당 상품 옆 버튼이 '제휴 링크'로 바뀌고 '수수료를 받을 수 있음' 표시가 붙는다
   - 링크가 비어 있거나 on이 false면 공식 누리집 링크만 보이고 '제휴 아님 · 수수료 없음'으로 적는다
   - 제휴하지 않은 업체를 공식 제휴처럼 보이게 하지 않는다: 매장 간판 · 상품 진열은 '게임 속 진열'이고
     링크 버튼에는 어느 프로그램의 링크인지(쿠팡 파트너스 등) 항상 같이 적는다
   - 공정거래위원회 「추천·보증 등에 관한 표시·광고 심사지침」: 경제적 이해관계(수수료)를 링크 가까이, 알아보기 쉽게 적는다 */
window.HG = window.HG || {};
HG.affiliate = {
  programs: {
    /* 쿠팡 파트너스(partners.coupang.com): 상품마다 '링크 생성'으로 받은 짧은 주소(https://link.coupang.com/a/...)를 붙인다.
       쿠팡이 요구하는 문구를 그대로 쓴다 */
    coupang: { name: '쿠팡 파트너스', on: false,
      notice: '이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.',
      /* 상품 검색 · 수익 링크 자동 생성은 서버(/api/coupang, worker/coupang.js)가 한다. 키는 Worker 비밀 환경변수에만 있다.
         혜택 모음의 '쿠팡에서 찾아보기' 상자가 아래 검색어를 버튼으로 보여 준다(한 번 누를 때마다 검색 1회, 같은 검색어는 1시간 저장) */
      api: '/api/coupang',
      keywords: ['핫팩', '보조배터리', '접이식 우산', '여행용 멀티어댑터', '한국 전통 기념품'] },
    /* 올리브영 쇼핑 큐레이터(올리브영 앱 · m.oliveyoung.co.kr/m/mtn/affiliate/apply): 대시보드 '상품 링크 생성'으로 받은 링크만 수수료가 잡힌다.
       정산은 미리 등록해 승인받은 채널에서 생긴 구매만 된다(이 게임 주소를 채널로 등록해야 함) */
    oliveyoung: { name: '올리브영 쇼핑 큐레이터', on: false,
      notice: '이 링크로 구매하면 한국이랑이 올리브영 쇼핑 큐레이터 수수료를 받을 수 있어요.' }
  },
  /* 상품 키(shopgoods.js의 key) → { program, url }. 예: 'oy-anua': { program: 'oliveyoung', url: 'https://...' } */
  links: {
  }
};
/* 상품 하나의 링크: { kind: 'aff' | 'official' | 'none', url, label, notice } */
HG.affiliate.linkFor = function (item) {
  const A = HG.affiliate, L = item && A.links[item.key], pg = L && A.programs[L.program];
  if (L && L.url && pg && pg.on) return { kind: 'aff', url: L.url, label: pg.name + ' 링크로 보기', program: pg.name, notice: pg.notice };
  if (item && item.url) return { kind: 'official', url: item.url, label: item.urlLabel || '공식 누리집에서 보기', notice: '제휴 링크가 아니에요 · 한국이랑은 수수료를 받지 않아요' };
  return { kind: 'none' };
};
