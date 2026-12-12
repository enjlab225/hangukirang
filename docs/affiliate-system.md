# 통합 제휴 · 수익화 구조 (한국이랑 · 여행이랑 공용)

2026-12-10 작성. 오픈(12-14) 전에 만든 것과, 오픈 뒤 순서대로 만들 것을 나눠 적는다.

## 0. 원칙 (대표 지시)

- 승인된 업체의 링크만 켠다. 켜는 스위치는 `seochon/js/affiliate.js` 하나: `status: 'approved'` **그리고** `on: true`.
- 링크는 업체가 준 도구(대시보드 · 공식 API · 허용된 데이터 피드)로만 만든다. 약관이 막는 자동 링크 변환 · 크롤링 · 가격 긁기는 하지 않는다.
- 광고 팝업 없음. 사용자가 직접 연 장소 카드 · 혜택 모음 · 여행 일정 안에서만 `광고` 칸으로 보인다. 일반 정보와 섞지 않는다.
- 수수료 관계는 링크 바로 옆에. 제휴하지 않은 업체를 제휴처럼 보이게 하지 않는다.
- API 키는 Worker 비밀 환경변수(`npx wrangler secret put …`)에만. 공개 저장소 · 웹 소스에 넣지 않는다.
- 추가 유료 결제 없음. 가입 · 승인 · 계좌 등록은 대표가 직접.

## 1. 오픈 전에 만든 것 (이 PR)

| 파일 | 하는 일 |
|---|---|
| `seochon/js/affiliate.js` | 13개 업체 목록(상태 · 켜짐 · 가입 주소 · 링크 도메인 · 자동화 방식 · 고지 문구), 상품별 링크(`links`), 지역 · 장소별 추천(`offers`), 장소 → 추천 종류(`places`). 함수: `isOn` · `urlOk` · `linkFor` · `offersFor` · `offerOk` · `render` · `table` |
| `seochon/js/town39.js` | 게임 장소 카드 맨 아래 `광고 · 여행 준비` 칸. 켜진 링크가 없으면 아무것도 안 그림 |
| `seochon/benefits.html` | 혜택 모음에 서촌 추천 칸. 쿠팡 상자도 같은 스위치를 따름(켜기 전엔 숨김) |
| `privacy.html` | 개인정보처리방침(실제 구조: 회원가입 없음 · localStorage · Cloudflare · 글꼴 CDN · 쿠팡 검색어 · 제휴 쿠키 · 문의 메일) |
| `ad-disclosure.html` | 광고 · 제휴 고지. 지금 켜진 프로그램 목록을 `affiliate.js`에서 바로 만들어 화면과 늘 일치 |
| `tools/test-affiliate.mjs` | 켜짐 규칙 시험(심사 중 · 다른 도메인 · http · 기간 지남 · 오류 · 판매 종료는 안 보임) |

### 승인 뒤 링크 켜는 법 (대표 또는 Claude)

1. 업체 대시보드에서 링크를 만든다(예: 클룩 `경복궁 한복 체험`).
2. `affiliate.js`에서 그 업체 `status: 'approved'`, `on: true`.
3. `offers`에 한 줄: `{ id: 'klook-hanbok', program: 'klook', kind: 'tour', title: '경복궁 근처 한복 대여', url: 'https://www.klook.com/…', regions: ['seochon'], places: ['palace'], checked: '2026-12-20', until: '2027-03-31' }`
4. `node tools/test-affiliate.mjs` → 미리보기 주소에서 장소 카드 확인 → 대표 확인 뒤 운영.

링크 도메인이 업체 `hosts`에 없으면 켜지지 않는다. 새 단축 도메인을 쓰는 업체면 `hosts`에 먼저 추가.

### 장소 → 추천 종류

경복궁역 · 안국역 → 교통 · eSIM / 경복궁 · 덕수궁 · 미술관 · 시장 → 관광 · 체험 / 한옥(상촌재 등) · 북촌 → 숙소 / 다이소 → 여행 준비물(천원숍은 2026-12-12 #61로 삭제) / 올리브영 → 화장품 / 교보문고 · 대오서점 → 책.
편의점 · 기차역(서울역 등)은 지도에 생기면 `places`에 id만 더한다.

### 여행이랑에서 쓰기

```html
<script src="https://hangukirang.com/seochon/js/affiliate.js"></script>
<script>
  const A = HG.affiliate;
  // 일정의 각 날짜 칸에서: 숙박 · 관광 · 교통 · 렌터카 · eSIM · 준비물
  const box = A.render(A.offersFor({ kind: ['stay', 'tour'], region: 'seoul', limit: 3 }), { title: '이 일정에 맞는 예약 · 광고', disclosure: 'https://hangukirang.com/ad-disclosure.html' });
  if (box) document.querySelector('#day1').appendChild(box);
</script>
```

쿠팡 상품 상자(`shared/coupang.js`)는 `docs/coupang-partners.md`. 여행이랑 쪽 개인정보처리방침에도 "제휴 링크를 누르면 업체가 쿠키를 둠" 항목을 같은 문구로 넣는다.

## 2. 오픈 뒤 단계 (설계만, 순서대로)

### 2-1. 관리자 화면 (1단계, 무료 범위)

- 위치: `/admin/` 정적 페이지 + Worker `/api/admin/*`. **Cloudflare Access(무료 50명)** 로 대표 이메일만 들어오게 막는다(비밀번호를 직접 만들지 않음). 새 서비스 연결이라 켜기 전에 대표 승인.
- 저장: 처음엔 `affiliate.js`를 그대로 진실의 원천으로 두고, 관리자 화면은 **GitHub PR을 만드는 편집기**(업체 상태 · 링크 · 추천을 고치면 브랜치 + PR 생성 → 대표 승인 → 병합)로 시작. DB 없이 기록이 남고 되돌리기 쉽다.
- 2단계에서 데이터가 커지면 D1(무료 한도) 테이블로 옮김: `programs`, `offers`, `links`, `checks`, `earnings`. 새 DB 생성이라 대표 승인 필요.
- 화면: 업체별 상태(미가입 · 심사 중 · 승인 · 거절 · 중지), 켜기/끄기, 공개 추적 ID(키 아님), 상품별 링크, 지역별 추천, API 연동 여부, 추가 · 삭제(삭제는 `paused`로 먼저).

### 2-2. 클릭 · 전환 실적

- 클릭: 링크를 `/go/<offerId>`로 감싸 Worker가 302로 보낸다. 저장은 **Workers Analytics Engine**(무료 한도) 또는 D1에 `offerId · 날짜 · 장소 · 기기종류`만. IP · 쿠키 · 개인 식별 정보는 저장하지 않음 → 개인정보처리방침에 "클릭 수 집계(개인 식별 불가)" 한 줄 추가 후 켠다.
- 전환 · 수익: 업체가 주는 **공식 리포트 API**만 하루 1회 Cron으로 가져온다(쿠팡 파트너스 리포트 API, 애드픽 `/conversion`, Travelpayouts 통계 API). 리포트 API가 없는 업체(올리브영 · 오늘의집 · 네이버)는 대표가 대시보드 숫자를 월 1회 입력.
- 수익 구분: `expected`(예상: 주문 발생, 취소 가능) / `confirmed`(확정: 업체 정산 확정) / `paid`(입금). 화면에서 따로 합계.

### 2-3. 링크 오류 · 판매 종료 점검

- 주 1회 Cron이 켜진 `offers`의 링크에 `HEAD`(안 되면 `GET` 1회) 요청 → 4xx/5xx · 업체 '판매 종료' 리디렉트면 `state: 'broken' | 'ended'` 제안(PR 또는 D1). 업체 페이지 내용을 긁어 저장하지 않는다(상태 코드만).
- `until`이 7일 안에 끝나는 추천은 관리자 화면 위에 표시.
- 쿠팡처럼 공식 API가 있으면 API로 상품 상태를 확인(검색 한도 안에서).

### 2-4. 추가 API 연동 (승인 순서대로)

1. 쿠팡 파트너스 — 이미 연결(`worker/coupang.js`), 키 입력만 남음.
2. 애드픽 비즈 — 공식 REST API(링크 발급 · 검색 · 실적). IP 허용 목록 때문에 Worker 고정 IP가 없으면 리포트 API만 먼저.
3. Travelpayouts — 무료 Data API(가격 캐시) · 통계 API. 항공 검색 API는 월 5만 명 기준이라 나중.
4. 클룩 · 트립닷컴 · 아고다 — 데이터 피드 · API는 대형 파트너 협의 대상. 그 전엔 대시보드 링크로.

### 2-5. 고객 유입 (콘텐츠, 광고 아님)

- 여행 일정 공유 링크(여행이랑), 지역별 관광 정보 페이지(서촌 · 광화문 · 북촌), 여행 준비물 체크리스트, 영어 · 일본어 · 중국어 검색 페이지. 각 페이지의 제휴 칸은 같은 `render()`로, 맨 아래에 고지 링크.

### 2-6. 구글 애드센스 (도입할 때)

- 게임 화면(3D)에는 넣지 않는다. 혜택 모음 · 관광 정보 페이지에만.
- 순서: 개인정보처리방침 9절을 광고 쿠키 내용으로 개정 → 7일 공지 → 애드센스 신청 → `/ads.txt`(pub ID) 추가 → 유럽 · 영국 방문자용 Google 인증 동의 도구(애드센스 '개인정보 보호 및 메시지', 무료) 켬. 이 동의 창은 유럽 방문자에게만 뜨는 법적 필수 창이라 '팝업 없음' 원칙의 예외로 대표 확인 필요.
