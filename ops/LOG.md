# 작업 기록

| 시각(KST) | 누가 | 도구 | 파일 | 내용 |
|---|---|---|---|---|
| 2026-12-10 02:50 | Claude | Claude 클라우드 세션 | CLAUDE.md, ops/*, .github/workflows/check.yml | 무인 운영 원칙·대기열·보류·점검 워크플로 추가 |
| 2026-12-10 03:00 | Claude | git push(일반) | claude/issue-6-20261209-0148 | 78606d1→b6b430e 푸시. 기존 Workers Builds가 자동 배포. 실제 주소에서 town33.js·world.js 수정·새 제목 확인, 음원 5곡은 저장소에 없어 404(의도됨) |
| 2026-12-10 03:05 | Claude | 편집 | seochon/js/winter-music.js | 음원 위치를 한 줄(HG_AUDIO_BASE)로 바꿀 수 있게 준비. 기본값은 기존과 동일 |
| 2026-12-10 03:20 | Claude | 작업용 브라우저 시험(rt.js bk10) | (코드 변경 없음) | 따릉이 승하차 10회 반복(두 바퀴 5·이동 5): 전부 통과. 내린 뒤 y<0.06, z=0, 앉음 0, 바로 걷기 |
| 2026-12-10 03:22 | Claude | 예약 작업 2건 | (Claude 계정) | 한국 시간 08:44, 17:44 업무보고 예약 생성. Notion 비공개 페이지 + 요약 전송 |
| 2026-12-10 04:50 | Claude | Cloudflare 연결(R2 목록) | ops/HOLD.md | R2 사용 불가(10042, 계정에서 R2 꺼짐). 음원 보류 유지 |
| 2026-12-10 05:00 | Claude | 편집 | seochon/js/town33.js | 냄비가 폰 화면에서 작아 1.4배로 키움. 냄비 시험(kt1) 전부 통과 |
| 2026-12-10 05:25 | Claude | 편집+작업용 브라우저 시험 | seochon/js/town33.js | 구세군 냄비를 동글동글 귀여운 얼굴 냄비로 새로 그림(1.2배). 시험 kt1 통과 |
| 2026-12-10 05:25 | Claude | 편집+시험 | seochon/js/game.js | 화면 밀기: 길 방향 52도 안으로 제한, 밀기 민감도 낮춤, 12→16px. sw1 통과 |
| 2026-12-10 05:25 | Claude | 편집+시험 | seochon/js/game.js, town.js, town4.js | 손·젓가락 한 입이 입까지 닿게(손 9.5cm→1.1cm, 젓가락 6cm→0.9cm, 포장 2.8cm). 포장 먹거리 1.6배, 컵라면·김밥 1.4~1.7배. hm1·hm2·bag1·g3 통과 |
| 2026-12-10 11:15 | Claude | 편집+작업용 브라우저 시험(Galaxy S9+ 크기) | seochon/js/town30.js, data.js, town4.js, index.html | 교보문고 안 빈백 쉼터·신간 10권 2줄 진열·교보문고 링크(PR #10, 390a9da). 미리보기 36b3bf88 배포·새 코드 확인. 인왕산 안내 오표시 수정. 실기기 미검증 |
| 2026-12-10 13:30 | Claude | 편집+작업용 브라우저 시험(412×915) | seochon/js/affiliate.js·shopgoods.js·town38.js(새), benefits.html(새), data.js, town37.js, index.html, RESEARCH.md 14절 | 실제 가게 대표 메뉴 입간판 5곳, 다이소·올리브영(새) 두 줄 진열대, 살로몬 베스트 모델로 교체, 서촌 혜택 모음 안내판·페이지, 제휴 링크 설정 한 곳. 콘솔 오류 0. 실기기 미검증 |
| 2026-12-10 13:00 | Claude | 편집+node 시험+로컬 wrangler dev(견본)·Galaxy S9+ 크기 캡처 | worker/coupang.js(새)·index.js, wrangler.jsonc, shared/coupang.js(새), seochon/benefits.html·js/affiliate.js, docs/coupang-partners.md, tools/test-coupang.mjs | 쿠팡 파트너스 검색·수익 링크·가격·이미지·고지. 키는 Worker 비밀 환경변수(대표가 직접 입력, 미입력). 검색 시간당 8회·1시간 저장. 실제 쿠팡 응답·실기기 미검증 |
| 2026-12-10 14:20 | Claude | 편집+node 시험+Playwright(384×832) | seochon/js/affiliate.js·town39.js(새)·benefits.html·index.html, privacy.html(새), ad-disclosure.html(새), index.html, docs/affiliate-system.md(새), tools/test-affiliate.mjs(새) | 통합 제휴 구조: 13개 업체 상태·켜짐 스위치(승인+on만), 장소 카드 '광고' 칸(켜진 링크 없으면 안 보임), 쿠팡 상자도 같은 스위치, 개인정보처리방침·광고 고지. 시험 8개·화면 18항목 통과. 실기기 미검증 |
| 2026-12-10 13:25 | Claude | 편집+node 시험 | seochon/js/affiliate.js, tools/test-affiliate.mjs, docs/coupang-partners.md | 쿠팡 키 입력(테스트 주소) 확인돼 coupang.on=true로 켬. 혜택 모음 쿠팡 상자 다시 보이게 |
| 2026-12-10 14:05 | Claude | 편집+Playwright(384×832, 낮·밤)+node 시험 | seochon/js/props-cc0.js(새)·world.js·town21.js·index.html·MANIFEST.txt, tools/props/(새), docs/RESOURCES.md 5절 | CC0 소품: 가로등·화분(KayKit), 침엽수(Kenney GitHub 공식 저장소, kenney.nl 다운로드는 환경에서 막힘). 40KB, 드로콜 그대로. `?noprops=1`로 끔. 벤치는 기존 것 유지. 실기기 미검증 |
| 2026-12-10 15:40 | Claude | Playwright(384×832, 낮·밤) 전수 점검+편집 | seochon/benefits.html·index.html·MANIFEST.txt, tools/qa/(새) | 고정 주소 로딩 5.8초·콘솔 오류 0. __hg.things 265개 낮·밤 각각 새 컨텍스트에서 activate: 예외 0. 고침: 혜택 모음 돌아가기 버튼 글자가 배경과 같은 색이라 안 보임, 쿠팡 상자가 켜졌는데 고지가 "수수료 받지 않아요"로 나옴, 하단 안내 문구 단어 중간 줄바꿈. 실기기 미검증 |
| 2026-12-10 16:05 | Claude | 편집+Playwright(384×832, 낮·밤 12구역) | seochon/js/world.js·game.js·town2·7·9·10·11·12·13.js, data.js, MANIFEST.txt | 건물 유리띠에 창살·위아래 밝기(셰이더, 정점·드로콜 추가 없음), 밤 창불(칸 절반쯤 호박빛), 밑돌·옥상 난간 띠. 밤 길빛 원판을 가운데 밝고 가장자리 사라지는 번짐으로. 이름표·말풍선이 맨 위 검색창 밑으로만 오게. 드로콜 구역별 그대로. 실기기 미검증 |
| 2026-12-10 16:40 | Claude | 편집+Playwright(384×832, 낮·밤)+전수 점검 | seochon/js/world.js, MANIFEST.txt | 실측 지도 건물(보안여관·박노수미술관·석조전·덕수궁 길·실제 가게 2층 창 등, 창 색 0x5d6a6e)에 십자 창살과 밤 창불. 동네 기능 파일이 짓는 건물 묶음도 창 셰이더(판석 없이 창만). 드로콜 그대로. 물건 265개 밤 activate 오류 0. 실기기 미검증 |
| 2026-12-10 17:55 | Claude | 편집+Playwright(384×832) | seochon/js/shopsin.js(새), town38.js, index.html | 가게 앞 메뉴판·진열대·혜택 안내판·카드 '대표 메뉴 보기' 끔(데이터·제휴 설정은 그대로, 혜택 모음 페이지에만). 실제 가게 7곳(다이소·올리브영·토속촌·대오서점·영화루·효자베이커리·아디다스) 실내 구경, 다이소·올리브영 대표 상품 모형은 가게 안 진열대 위로. 들어가기·구경·나가기 7곳 자동 점검 통과. 다음: 대림미술관·서울공예박물관·주요 이정표 장소 실내 체험. 실기기 미검증 |
| 2026-12-10 18:30 | Claude | 편집+Playwright(384×832) | seochon/js/shopsin.js | 실제 장소 실내 관람: 서울공예박물관(도자기·보자기·나전 함·매듭), 박노수미술관·국립현대미술관·보안여관·청와대 사랑채(전시실), 정독도서관(열람실), 이상의 집·상촌재·북촌문화센터(한옥 방). 둘러본 곳 n/전체 표시. 대림미술관 문이 새 지도에서 예전 자리째 지워진 것 고침(겉모습 문 자리로). 관공서·학교·사람 사는 집(헌법재판소·덕성여고·윤보선가·홍종문 가옥)은 열지 않음. 열린 문 20곳 들어가기·구경·나가기 자동 점검 통과. 실기기 미검증 |
| 2026-12-10 20:10 | Claude | 편집+Playwright(384×832) | seochon/js/shopsin.js, town28.js(안내 글 한 줄) | 국립고궁박물관(흥례문 앞마당 서쪽) 실내 관람: 일월오봉도 병풍·어보·가마·해시계(자체 모형). 앞마당에서 문 눌러 걸어 들어가기·4곳 구경·나오기 확인. 실기기 미검증 |
| 2026-12-10 23:40 | Claude | 편집+Playwright(384×832) | seochon/js/streetfolk.js(새)·town9.js·town30.js·data.js·index.html·MANIFEST.txt | 따릉이가 광장에서 빙빙 돌지 않고 세종대로 서쪽 보도·사직로~율곡로를 한 번씩 달려 지나감(초록 0x3fae5a 그대로, 거치대·대여 그대로). 대로변 관광객 무리·직장인 걷기, 조계사 일주문 앞 줄 선 9명. 교보문고 안 책상 끝 독서·바닥 독서·빈백 잠·빈백 누워 읽기·책 고르는 사람. 로딩 오류 0, 조계사 문·빈백·의자·거치대 눌러 확인. 광장 드로콜 그대로(1023). 실기기 미검증 |
| 2026-12-10 24:20 | Claude | 편집+Playwright(384×832) | seochon/js/streetfolk.js·town9.js·town4.js·town2.js·data.js·MANIFEST.txt | 먼 길 흐림 줄임(안개 시작 70→130m, 끝 180→380m). 사람 갑자기 안 나타나게: 따릉이는 화면 밖에서만 나타나고 사라짐(길 끝이 보이면 돌아서 달림), 거리 사람 보이는 거리 45→110m, 광장 사람·거치대 보이는 범위 넓힘. 대한문 앞 보도·덕수궁 돌담길 따릉이 2명. 경복궁 5개 마당·덕수궁 4개 마당 한복 관광객 60명(카메라·둘씩 사진, 피부·머리색 다양). 드로콜: 광장 1022→1084, 경복궁 입구 143→785, 덕수궁 429→939. 로딩 오류 0. 실기기 미검증 |
