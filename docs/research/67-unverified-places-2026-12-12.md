# 조사표에 없던 실제 장소 10건 확인 시도 (Issue #67, 2026-12-12) — **미확인 기록**

> 이 문서는 **확인 완료 조사표가 아니다.** `tests/e2e/specs/10-launch-shops.spec.js`는 일부러 이 파일을 출처로 인정하지 않는다(확인 못 한 곳을 '확인'으로 통과시키지 않기 위해).
> 방법: 웹 검색 결과 요약만 봤다. mediahub.seoul.go.kr · newswire.co.kr 등 원문은 이 작업 환경 네트워크 정책으로 열리지 않았다. **9곳 모두 2026-12-12 현재 운영 여부를 확인하지 못했다.** 주소는 검색 결과의 출처 기준이며 공식 페이지·지도 앱으로 다시 확인해야 한다.

| 게임 id | 게임 속 이름 | 검색으로 나온 주소 | 운영 상태 | 출처(검색 요약) | 주의 |
|---|---|---|---|---|---|
| rs-starbucks | 스타벅스 경복궁역점 | 확인 못 함 | 확인 못 함 | [블로그 목록](https://goodinfo.leedolife.com/?p=17747), [Korea Times 2026-12-09](https://koreatimes.co.kr/business/companies/20261209/starbucks-korea-to-close-gwanghwamun-store-after-24-years) | **'경복궁역점' 이름의 매장이 검색되지 않음.** 블로그에 '경복궁점(사직로 1)'이 있으나 같은 곳인지 미확인. 근처 광화문점은 폐점(다른 매장) |
| rs-intelli | 인텔리젠시아 커피 서촌 | 자하문로 34 (1곳) | 확인 못 함 | [polle](https://polle.com/place/5fkMUE), [다음 뉴스 2024-02-28](https://v.daum.net/v/20240228093137050) | 2024-02 한국 1호점 개점 기사 |
| rs-nuha | 누하의숲 | 필운대로 31-1 | 확인 못 함 | [polle](https://polle.com/place/2rF69i), [NOL World](https://world.nol.com/en/content/pois/2bc17fee-515a-401b-874c-eec49f9ff526) | 공식 채널 없음 |
| rs-croquette | 서촌금상고로케 | 자하문로9길 24, 1층 | 확인 못 함 | [bolta](https://bolta.io/biz/1041752263), [polle](https://polle.com/place/1T5uLn) | 시장 점포 번호가 아닌 일반 상가 주소. '통인시장 안' 배치가 맞는지 미확인 |
| rs-sonmandu | 북촌손만두 경복궁점 | 확인 못 함 | 확인 못 함 | [polle](https://polle.com/place/55GNT9), [trazy](https://www.trazy.com/ko/spot/1674) | **'경복궁점' 지점이 검색되지 않음**(북촌점·인사본점 등만). 지점 이름부터 확인 필요 |
| rs-mk2 | MK2 | 자하문로10길 17 | 확인 못 함 | [Esquire](https://www.esquirekorea.co.kr/eee/3823), [heypop](https://heypop.kr/place/79821/) | 영업시간 출처마다 다름 |
| rs-adidas · adidas | 아디다스 퍼포먼스 서촌 | 확인 못 함 | 확인 못 함 | [스마트투데이](https://www.smarttoday.co.kr/ko-kr/articles/102940), [뉴스와이어](https://www.newswire.co.kr/newsRead.php?no=1028319) | **기간 한정 팝업**('내년 3월까지' 보도, 본문 미확인). 종료 뒤 자동으로 내려야 함 |
| rs-mmca | 국립현대미술관 서울관 | 삼청로 30 | 확인 못 함 | [mmca.go.kr PDF(2015)](https://www.mmca.go.kr/upload/board/201309040000011/2015/08/2015082105473784613448.pdf), [ktriptips](https://www.ktriptips.com/kor/culture/1934593) | 주소는 여러 출처 일치. 공공기관이라 운영 위험 낮음 |
| rs-gogung | 국립고궁박물관 | 효자로 12 | 확인 못 함 | [VisitSeoul](https://korean.visitseoul.net/attractions/국립고궁박물관-k/KOP020550), [미디어허브](https://mediahub.seoul.go.kr/archives/2012932) | 입장 무료. 휴관일·출구 번호 출처마다 다름 |

## 제안(대표 결정 대기, 코드 바꾸지 않음)
- 스타벅스 '경복궁역점'·북촌손만두 '경복궁점': 지점명이 실제와 다를 가능성이 높다 → 확인 전까지 문 잠금·지도 숨김 권장.
- 아디다스 퍼포먼스 서촌: 팝업 종료일 확인 뒤 종료일 데이터로 자동 숨김(후속).
- 국립현대미술관 서울관·국립고궁박물관: 공식 사이트로 사람이 확인하면 조사표(`RESEARCH.md`)에 올린다.
- 나머지 4곳: 지도 앱·전화로 확인 뒤 조사표에 올리거나 숨김.
