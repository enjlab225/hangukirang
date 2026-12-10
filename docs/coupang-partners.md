# 쿠팡 파트너스 상품 추천 (한국이랑 · 여행이랑 공용)

## 무엇을 하나

- `worker/coupang.js` (Cloudflare Worker `ancient-bush-0790` 안에서 돎)
  - `GET /api/coupang/status` → `{ configured }` (키가 들어 있는지만. 키 값은 절대 내보내지 않음)
  - `GET /api/coupang/search?keyword=핫팩&limit=6` → 상품명 · 가격 · 쿠팡 이미지 주소 · **수익 링크**(검색 결과의 링크가 이미 파트너스 추적 링크)
  - `POST /api/coupang/deeplink` `{ "urls": ["https://www.coupang.com/vp/products/..."] }` → 쿠팡 상품 주소를 파트너스 짧은 링크(`link.coupang.com/a/...`)로. 한 번에 20개까지
- `shared/coupang.js`: 화면 상자(검색어 버튼 · 검색창 · 상품 카드 · 공정위 문구). 혜택 모음(`seochon/benefits.html`)에 붙어 있음
- `seochon/js/affiliate.js`: 쿠팡 문구와 추천 검색어(`programs.coupang.keywords`)를 여기서 고침

## 키 넣기 (대표가 직접. 키를 채팅 · 파일 · 커밋에 붙여 넣지 않는다)

키 확인: [파트너스](https://partners.coupang.com) 로그인 → 상단 **추가기능 → 파트너스 API** → Access Key · Secret Key (예전 육아 블로그 때 쓰던 그 키. 노트북에는 저장돼 있지 않았음: 예전 `coupang_link_test.py`는 실행할 때마다 키를 입력받는 방식).

이 저장소 폴더의 PowerShell에서 (각 명령이 키를 물어보면 붙여 넣고 Enter):

```powershell
npx wrangler login
```

```powershell
npx wrangler preview base-config secret put COUPANG_ACCESS_KEY
```

```powershell
npx wrangler preview base-config secret put COUPANG_SECRET_KEY
```

위 두 줄은 앞으로 **새로 생기는** 미리보기용 공통 값이다. Cloudflare 문서: 공통 값을 바꿔도 이미 있는 미리보기에는 들어가지 않는다. 이미 있는 고정 테스트 주소(preview-integrated)에는 따로 넣는다(wrangler 4.172.1에서 명령 확인):

```powershell
npx wrangler preview secret put COUPANG_ACCESS_KEY --name preview-integrated
```

```powershell
npx wrangler preview secret put COUPANG_SECRET_KEY --name preview-integrated
```

이 명령은 그 미리보기에 새 배포를 하나 만든다. 그래서 저장소 폴더가 아니라 preview/integrated를 그대로 풀어 둔 깨끗한 폴더(git에 안 올라가는 `_deploy-clean/`)에서 실행한다. 저장소 폴더에는 25MB 넘는 남의 파일(FlowSunoEditor_Windows)이 있어 올리기가 실패한다.

**운영**(대표 최종 승인 뒤에만):

```powershell
npx wrangler secret put COUPANG_ACCESS_KEY
```

```powershell
npx wrangler secret put COUPANG_SECRET_KEY
```

선택: `COUPANG_SUB_ID`(예 `hangukirang`, 여행이랑은 `yeohaengirang`. 파트너스 리포트에서 채널 구분), `COUPANG_SEARCH_PER_HOUR`(기본 8, 최대 10), `COUPANG_ALLOWED_ORIGINS`(다른 사이트에서 부를 때).

## 이용 조건에 맞춘 것

- 검색 API 호출 한도가 작다. 공개 자료마다 '1시간 10회'와 '1분 50회'로 다르고 공식 가이드는 로그인해야 보인다 → 보수적으로 **1시간 8회**만 부른다(같은 데이터센터 기준). 같은 검색어는 **1시간** 동안 저장해 둔 결과를 쓰고, 한도를 넘으면 마지막 결과(최대 24시간)를 '지난 결과' 표시와 함께 보여 준다. 저장해 둔 결과도 없으면 '잠시 쉬어요'를 보여 준다.
- 가격은 바뀌므로 카드 아래에 '○월 ○일 ○시 ○분 기준, 구매 전 쿠팡 화면에서 확인'을 적는다.
- 상품 이미지는 쿠팡이 준 주소(coupangcdn)를 그대로 불러온다. 서버에 내려받아 저장하지 않는다.
- 딥링크는 바뀌지 않으므로 30일 저장한다.
- 링크에는 `rel="sponsored nofollow"`. 상자 맨 위에 "이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.", 각 버튼 아래에 '광고 · 쿠팡 수수료 제공'.
- 새 KV · DB는 만들지 않았다(Cloudflare 기본 캐시만 씀).
- 공식 가이드를 보면 [파트너스 API 가이드](https://partners.coupang.com) 의 한도 수치로 `COUPANG_SEARCH_PER_HOUR`만 고치면 된다.

## 여행이랑에서 쓰기

같은 Worker 엔드포인트를 부르거나, `worker/coupang.js`를 여행이랑 Worker에 그대로 복사해 `handleCoupang(request, env)`로 `/api/coupang/*`를 넘긴다(키는 그 Worker의 비밀 환경변수로 따로 넣음).

```html
<div id="cp"></div>
<script src="https://<한국이랑 주소>/shared/coupang.js"></script>
<script>HGCoupang.mount(document.getElementById('cp'), { endpoint: 'https://<한국이랑 주소>/api/coupang', keywords: ['캐리어', '여행용 파우치'] });</script>
```

다른 주소에서 부를 때는 한국이랑 Worker에 `COUPANG_ALLOWED_ORIGINS=https://<여행이랑 주소>`를 넣는다. 검색 한도는 두 서비스가 같이 쓰므로, 많이 쓰면 여행이랑 Worker에 같은 모듈을 따로 두는 편이 낫다(키는 같은 키, 한도는 계정 단위일 수 있음).

## 시험

- `node tools/test-coupang.mjs`: 서명(예전 파이썬 스크립트와 같은 HMAC 식) · 저장 · 시간당 한도 · 쿠팡 밖 주소 거르기 · 키 미노출
- 로컬 화면: `.dev.vars`에 `COUPANG_MOCK=1`(커밋 안 됨) → `npx wrangler dev` → `/seochon/benefits` (localhost에서만 견본 상품)
- 실제 쿠팡 응답 확인은 키를 넣은 뒤 테스트 주소에서 한다.
