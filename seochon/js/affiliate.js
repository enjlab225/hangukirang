/* 한국이랑 · 제휴(수수료) 설정: 이 파일 한 곳만 고친다
   - 서촌이랑 게임, 혜택 모음(seochon/benefits.html), 광고·제휴 고지(/ad-disclosure.html)가 같이 읽는다.
     여행이랑도 이 파일을 <script>로 불러 같은 목록 · 같은 규칙을 쓸 수 있다(docs/affiliate-system.md).
   - 켜지는 조건은 하나다: 업체 status가 'approved'이고 on이 true인 것만 수수료 링크로 보인다.
     그 밖(미가입 · 심사 중 · 거절 · 중지)은 링크가 있어도 보이지 않고, 상품 버튼은 공식 누리집 링크('제휴 아님')로 남는다.
   - 링크 주소는 업체가 준 도구(대시보드 · 공식 API)로 만든 것만 넣는다. 다른 회사 주소를 마음대로 바꿔 수수료 링크를 만들지 않는다.
     주소의 도메인이 그 업체의 hosts에 없으면 켜지지 않는다(잘못 붙여 넣은 링크 막기).
   - 키 · 비밀번호는 여기에 절대 넣지 않는다(공개 저장소). API 키는 Worker 비밀 환경변수에만(wrangler secret put).
     여기에 적는 id는 링크 주소에 원래 보이는 공개 추적 번호(예: Travelpayouts marker)뿐이다.
   - 표시 원칙(공정거래위원회 「추천·보증 등에 관한 표시·광고 심사지침」): 수수료 관계를 링크 바로 옆에, 알아보기 쉽게 적는다.
     제휴하지 않은 업체를 공식 제휴처럼 보이게 하지 않는다. 팝업 광고는 쓰지 않는다(사용자가 연 카드 · 페이지 안에만 보인다).
   상태 값: none(미가입) · applied(심사 중) · approved(승인 · 링크 발급 가능) · rejected(거절) · paused(대표가 잠시 끔) */
window.HG = window.HG || {};
HG.affiliate = {
  checked: '2026-12-10',   // 아래 상태를 마지막으로 확인한 날(대표가 바꾸면 같이 고친다)
  programs: {
    /* ---- 쇼핑 ---- */
    coupang: { name: '쿠팡 파트너스', group: 'shopping', status: 'approved', on: true,
      join: 'https://partners.coupang.com', hosts: ['link.coupang.com'],
      auto: 'api', apiNote: '공식 Open API(상품 검색 · 딥링크). 서버 /api/coupang, 키는 Worker 비밀 환경변수',
      memo: '가입됨. API 키 입력 완료(테스트 주소, 2026-12-10). 운영 키는 최종 컨펌 뒤',
      notice: '이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.',
      /* 혜택 모음의 '쿠팡에서 찾아보기' 상자가 아래 검색어를 버튼으로 보여 준다(한 번 누를 때마다 검색 1회, 같은 검색어는 1시간 저장) */
      api: '/api/coupang',
      keywords: ['핫팩', '보조배터리', '접이식 우산', '여행용 멀티어댑터', '한국 전통 기념품'] },
    /* 올리브영 쇼핑 큐레이터: 대시보드 '상품 링크 생성'으로 받은 링크만 수수료가 잡힌다. 미리 등록해 승인받은 채널(이 게임 주소)에서 생긴 구매만 정산 */
    oliveyoung: { name: '올리브영 쇼핑 큐레이터', group: 'shopping', status: 'applied', on: false,
      join: 'https://m.oliveyoung.co.kr/m/mtn/affiliate/apply', hosts: ['oliveyoung.co.kr', 'm.oliveyoung.co.kr', 'www.oliveyoung.co.kr', 'oy.run'],
      auto: 'manual', apiNote: '공개 API 없음. 대시보드에서 상품 링크를 하나씩 만든다',
      memo: '심사 신청함(결과 대기). 채널로 hangukirang.com 등록 필요',
      notice: '이 링크로 구매하면 한국이랑이 올리브영 쇼핑 큐레이터 수수료를 받을 수 있어요.' },
    naver: { name: '네이버 쇼핑커넥트', group: 'shopping', status: 'none', on: false,
      join: 'https://brandconnect.naver.com', hosts: ['naver.me', 'smartstore.naver.com', 'brand.naver.com', 'shopping.naver.com'],
      auto: 'manual', apiNote: '공개 API 없음. 브랜드 커넥트에서 상품별 전용 링크 발급',
      memo: '등록 채널로 일반 웹사이트가 되는지 공식 확인 필요(공개 자료는 블로그 · 인스타 · 유튜브 위주)',
      notice: '이 링크는 네이버 쇼핑커넥트 제휴 링크로, 구매 시 한국이랑이 판매 수수료를 받을 수 있어요.' },
    ohouse: { name: '오늘의집 큐레이터', group: 'shopping', status: 'none', on: false,
      join: 'https://ohou.se', hosts: ['ohou.se', 'store.ohou.se'],
      auto: 'manual', apiNote: '공개 API 없음. 앱 · 웹 마이페이지에서 공유 링크 생성',
      memo: '오늘의집 회원이면 신청 가능. 한옥 · 생활 소품 연결용(우선순위 낮음)',
      notice: '이 링크는 오늘의집 큐레이터 제휴 링크로, 구매 시 한국이랑이 수수료를 받을 수 있어요.' },
    /* ---- 제휴 네트워크(여러 쇼핑몰 · 여행사를 한 계정으로) ---- */
    linkprice: { name: '링크프라이스', group: 'network', status: 'none', on: false,
      join: 'https://www.linkprice.com', hosts: ['click.linkprice.com'],
      auto: 'tool', apiNote: '광고주(쇼핑몰)마다 따로 제휴 신청 · 승인. 딥링크 생성 도구 제공(API는 가입 후 확인)',
      memo: '면세점 · 여행 · 쇼핑몰이 광고주로 많음. 광고주별 승인 상태를 offers에 적는다',
      notice: '이 링크는 링크프라이스를 통한 제휴 링크로, 구매 시 한국이랑이 수수료를 받을 수 있어요.' },
    adpick: { name: '애드픽 비즈(쇼핑메이트)', group: 'network', status: 'none', on: false,
      join: 'https://biz.adpick.co.kr', hosts: ['link.adpick.co.kr'],
      auto: 'api', apiNote: '공식 REST API(링크 자동 발급 · 상품 검색 · 성과 조회), 키는 서버에만 · IP 허용 목록',
      memo: '개인도 가입 가능(사업자등록증 없으면 통장 사본). 40여 개 쇼핑몰',
      notice: '이 링크는 애드픽 제휴 링크로, 구매 시 한국이랑이 수수료를 받을 수 있어요.' },
    travelpayouts: { name: 'Travelpayouts', group: 'network', status: 'none', on: false,
      join: 'https://www.travelpayouts.com', hosts: ['tp.media', 'tpk.lu', 'tp.st'],
      auto: 'tool', apiNote: '링크 생성 도구 · 검색 위젯 · Data API(무료). 항공 검색 API는 월 5만 명 이상만',
      memo: '아고다 · 트립닷컴 · 클룩 · Airalo 등 여러 브랜드를 한 계정으로. 브랜드마다 참여 신청',
      notice: '이 링크는 Travelpayouts를 통한 제휴 링크로, 예약 시 한국이랑이 수수료를 받을 수 있어요.' },
    '3hours': { name: '세시간전', group: 'network', status: 'none', on: false,
      join: 'https://www.3hoursahead.com', hosts: ['3hoursahead.com', 'www.3hoursahead.com', 'link.3hoursahead.com'],
      auto: 'tool', apiNote: '공개 API 없음. 스튜디오에 상품 주소를 붙여 넣어 링크 생성',
      memo: '국내 여행 제휴 모음(아고다 · 클룩 · 트립닷컴 · 마이리얼트립 등 30여 곳)',
      notice: '이 링크는 세시간전을 통한 제휴 링크로, 예약 시 한국이랑이 수수료를 받을 수 있어요.' },
    /* ---- 여행(직접 가입) ---- */
    agoda: { name: '아고다 파트너스', group: 'travel', status: 'none', on: false,
      join: 'https://partners.agoda.com', hosts: ['www.agoda.com', 'agoda.com'],
      auto: 'tool', apiNote: '링크 · 배너 · 검색창. 숙소 API는 상업 협의 뒤에만',
      memo: '숙소(한옥 스테이 · 서촌 숙소)', notice: '이 링크는 아고다 제휴 링크로, 예약 시 한국이랑이 수수료를 받을 수 있어요.' },
    tripcom: { name: '트립닷컴 제휴', group: 'travel', status: 'none', on: false,
      join: 'https://www.trip.com/partners/', hosts: ['www.trip.com', 'trip.com', 'kr.trip.com'],
      auto: 'tool', apiNote: '원클릭 링크 생성 · 검색창 · 배너(API는 별도 문의)',
      memo: '숙소 · 항공 · 기차 · 투어. 웹 쿠키 30일', notice: '이 링크는 트립닷컴 제휴 링크로, 예약 시 한국이랑이 수수료를 받을 수 있어요.' },
    klook: { name: '클룩 제휴', group: 'travel', status: 'none', on: false,
      join: 'https://affiliate.klook.com', hosts: ['www.klook.com', 'klook.com', 'klook.tpo.li'],
      auto: 'tool', apiNote: '링크 · 위젯 · 검색창. 데이터 피드 · API는 대형 파트너 협의',
      memo: '체험 · 입장권 · 교통패스', notice: '이 링크는 클룩 제휴 링크로, 예약 시 한국이랑이 수수료를 받을 수 있어요.' },
    airalo: { name: 'Airalo 제휴', group: 'travel', status: 'none', on: false,
      join: 'https://partners.airalo.com/solutions/affiliates', hosts: ['airalo.pxf.io', 'www.airalo.com', 'airalo.com'],
      auto: 'tool', apiNote: 'Impact 네트워크에서 추적 링크 생성(Travelpayouts로도 가능)',
      memo: '외국인 방문객 eSIM', notice: '이 링크는 Airalo 제휴 링크로, 구매 시 한국이랑이 수수료를 받을 수 있어요.' },
    /* ---- 광고(제휴 링크가 아니라 광고 지면) ---- */
    adsense: { name: '구글 애드센스', group: 'ads', status: 'none', on: false,
      join: 'https://adsense.google.com', hosts: [],
      auto: 'none', apiNote: '광고 코드 삽입형. 사이트 심사 · ads.txt 필요. 게임 화면엔 넣지 않고 안내 페이지에만',
      memo: '도입 전 개인정보처리방침에 광고 쿠키 항목을 먼저 넣는다(유럽 방문자 동의 도구 필요)',
      notice: '이 영역은 Google 광고예요.' }
  },
  /* 상품 키(shopgoods.js의 key) → { program, url }. 예: 'oy-anua': { program: 'oliveyoung', url: 'https://...' } */
  links: {
  },
  /* 추천 묶음(지역 · 장소 · 종류별). 대표가 승인된 업체의 링크를 하나씩 넣는다. 승인 · 켜짐 · 기간 · 상태가 맞는 것만 보인다
     { id, program, title, url, kind, regions: ['seochon'], places: ['station'], note, until: 'YYYY-MM-DD', checked: 'YYYY-MM-DD', state: 'ok'|'broken'|'ended' }
     kind: stay(숙박) · tour(관광지 · 체험) · transport(교통) · car(렌터카) · esim · goods(준비물 · 상품) · book(책) · beauty(화장품) */
  offers: [
  ],
  /* 게임 장소 → 어울리는 추천 종류(장소 카드 아래 '여행 준비 · 광고' 칸). 여행이랑 일정 칸도 같은 kind를 쓴다 */
  places: {
    station: ['transport', 'esim'], anguk: ['transport', 'esim'],
    palace: ['tour'], deoksu: ['tour'], doldam: ['tour'], gallery: ['tour'], valley: ['tour'], bukchon: ['tour', 'stay'],
    market: ['tour'], food: ['tour'], tosok: ['tour'],
    sangchon: ['stay'], hong: ['stay'], leesang: ['stay'], bcc: ['stay', 'tour'],
    daiso: ['goods'], thousand: ['goods'], oliveyoung: ['beauty'], kyobo: ['book'], daeo: ['book']
  },
  kindName: { stay: '숙소', tour: '관광 · 체험', transport: '교통', car: '렌터카', esim: 'eSIM · 데이터', goods: '여행 준비물', book: '책', beauty: '화장품' }
};

(function (A) {
  'use strict';
  const hostOf = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.hostname.toLowerCase() : ''; } catch (e) { return ''; } };
  const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);   // 한국 날짜
  /* 업체가 켜져 있는가: 승인 + on */
  A.isOn = key => { const p = A.programs[key]; return !!(p && p.status === 'approved' && p.on === true); };
  /* 이 주소를 이 업체 링크로 써도 되는가: https + 업체 도메인 */
  A.urlOk = (key, url) => { const p = A.programs[key], h = hostOf(url); return !!(p && h && (p.hosts || []).some(d => h === d || h.endsWith('.' + d))); };
  /* 상품 하나의 링크: { kind: 'aff' | 'official' | 'none', url, label, notice } (shopgoods.js 상품용) */
  A.linkFor = function (item) {
    const L = item && A.links[item.key], pg = L && A.programs[L.program];
    if (L && L.url && pg && A.isOn(L.program) && A.urlOk(L.program, L.url)) return { kind: 'aff', url: L.url, label: pg.name + ' 링크로 보기', program: pg.name, notice: pg.notice };
    if (item && item.url) return { kind: 'official', url: item.url, label: item.urlLabel || '공식 누리집에서 보기', notice: '제휴 링크가 아니에요 · 한국이랑은 수수료를 받지 않아요' };
    return { kind: 'none' };
  };
  /* 보여도 되는 추천만: 업체 승인 · 켜짐, 주소 도메인 맞음, 기간 안, 오류 · 판매 종료 아님 */
  A.offerOk = o => !!(o && o.url && A.isOn(o.program) && A.urlOk(o.program, o.url) && (!o.until || today() <= o.until) && (!o.state || o.state === 'ok'));
  /* 추천 찾기: { place, region, kind, limit }. 장소를 주면 그 장소에 어울리는 kind만 */
  A.offersFor = function (q) {
    q = q || {};
    const kinds = q.kind ? [].concat(q.kind) : q.place ? (A.places[q.place] || []) : null;
    if (q.place && !kinds.length) return [];
    const list = A.offers.filter(o => A.offerOk(o) &&
      (!q.region || !o.regions || o.regions.indexOf(q.region) >= 0) &&
      (!kinds || kinds.indexOf(o.kind) >= 0) &&
      (!q.place || !o.places || o.places.indexOf(q.place) >= 0));
    return list.slice(0, q.limit || 3);
  };
  /* 지금 수수료 링크를 쓰는 업체가 하나라도 있나 */
  A.anyOn = () => Object.keys(A.programs).some(A.isOn);
  /* 점검용 표(고지 페이지 · 관리 문서에서 씀). 키 · 비밀값은 원래 없다 */
  A.table = () => Object.keys(A.programs).map(k => { const p = A.programs[k];
    return { key: k, name: p.name, group: p.group, status: p.status, on: A.isOn(k), auto: p.auto, api: p.apiNote, memo: p.memo,
      links: Object.keys(A.links).filter(x => A.links[x].program === k).length, offers: A.offers.filter(o => o.program === k).length }; });

  /* 화면 상자: 추천 목록을 '광고 · 제휴' 칸으로 그린다(사용자가 연 카드 · 페이지 안에서만. 팝업 아님).
     opt: { title, compact, demo }. 목록이 비면 아무것도 그리지 않고 null */
  const CSS = '.hgaf{margin:10px 0 4px;padding:10px 12px;border-radius:14px;border:1px solid rgba(53,58,56,.2);background:#fffaf0;color:#353A38;font-size:13.5px;line-height:1.5}' +
    '.hgaf h4{margin:0 0 2px;font-size:14px;font-weight:700;display:flex;gap:6px;align-items:center;flex-wrap:wrap}' +
    '.hgaf .hgaf-ad{display:inline-block;padding:0 7px;border-radius:999px;background:#9D5144;color:#fff;font-size:11.5px;font-weight:700}' +
    '.hgaf .hgaf-demo{display:inline-block;padding:0 7px;border-radius:999px;border:1px dashed #9D5144;color:#9D5144;font-size:11.5px}' +
    '.hgaf ul{list-style:none;margin:6px 0 0;padding:0}.hgaf li{padding:6px 0;border-top:1px dashed rgba(53,58,56,.18)}.hgaf li:first-child{border-top:0}' +
    '.hgaf a{display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:999px;background:#F8F2E7;border:1px solid rgba(53,58,56,.22);color:#353A38;text-decoration:none;font-weight:600}' +
    '.hgaf small{display:block;opacity:.78;font-size:12px}.hgaf .hgaf-foot{margin:6px 0 0;font-size:12px;opacity:.8}';
  A.render = function (list, opt) {
    opt = opt || {};
    if (!list || !list.length) return null;
    if (!document.getElementById('hgaf-css')) { const s = document.createElement('style'); s.id = 'hgaf-css'; s.textContent = CSS; document.head.appendChild(s); }
    const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
    const box = mk('section', 'hgaf'); box.setAttribute('aria-label', '광고 · 제휴 링크');
    const h = mk('h4'); h.appendChild(mk('span', 'hgaf-ad', '광고')); h.appendChild(document.createTextNode(opt.title || '여행 준비 · 제휴 링크'));
    if (opt.demo) h.appendChild(mk('span', 'hgaf-demo', '시험용 · 미리보기에서만'));
    box.appendChild(h);
    const ul = mk('ul');
    list.forEach(o => { const p = A.programs[o.program] || {}, li = mk('li');
      const a = mk('a', '', o.title); a.href = o.url; a.target = '_blank'; a.rel = 'sponsored nofollow noopener noreferrer'; li.appendChild(a);
      li.appendChild(mk('small', '', (A.kindName[o.kind] || '') + ' · ' + (p.name || '') + (o.note ? ' · ' + o.note : '')));
      li.appendChild(mk('small', '', p.notice || '제휴 링크예요. 구매 · 예약 시 한국이랑이 수수료를 받을 수 있어요.'));
      ul.appendChild(li); });
    box.appendChild(ul);
    const f = mk('p', 'hgaf-foot', '게임 속 엽전(냥)과 관계없는 실제 상품이에요. 가격 · 조건은 업체 화면에서 확인해 주세요. ');
    const l = mk('a', '', '광고 · 제휴 안내'); l.href = opt.disclosure || '/ad-disclosure.html'; l.style.cssText = 'display:inline;min-height:0;padding:0;border:0;background:none;text-decoration:underline;font-weight:400';
    f.appendChild(l); box.appendChild(f);
    return box;
  };
  /* 미리보기 · 내 컴퓨터에서 '?affdemo=1'을 붙였을 때만 쓰는 시험 추천(실제 제휴 링크 아님 · 수수료 없음). 운영 주소에서는 절대 안 쓴다 */
  A.demo = function () {
    const okHost = /^preview-|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
    return okHost && /[?&]affdemo=1\b/.test(location.search);
  };
})(HG.affiliate);
