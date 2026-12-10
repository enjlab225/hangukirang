# 한국이랑 오픈소스·무료 에셋 목록

상업적으로 써도 법적 문제가 없는 것만 모았다(2026-12-10 조사, 별점은 그날 GitHub 기준).
라이선스가 바뀔 수 있으니 새로 가져올 때는 링크의 LICENSE를 한 번 더 본다.

게임 구조: `seochon/vendor/three.min.js` = three.js r128(MIT). 단순 재질(MeshLambert)+정점색, 그림자·톤매핑 없음. 갤럭시 휴대폰이 주 대상이라 **추가 용량과 화면 전체 후처리를 최소로** 한다.

## 1. 색 (시안·컬러 매칭)

| 이름 | 하는 일 | 라이선스 | 별점 | 저장소에 넣은 것 |
|---|---|---|---|---|
| [Radix Colors](https://github.com/radix-ui/colors) | 12단계 색표. 단계마다 용도(배경·면·테두리·글자)가 정해져 있어 조화와 대비가 자동으로 맞음. 낮/밤 세트 | MIT | 1.8k | `design-assets/palettes/` 의 JSON·시안 보드 |
| [Open Color](https://github.com/yeun/open-color) | 한국 디자이너가 만든 UI 색표(10단계 13색) | MIT | 5.6k | 링크만 |
| [Adobe Leonardo](https://github.com/adobe/leonardo) | 원하는 대비율을 넣으면 그에 맞는 색 단계를 만들어 줌(밤 화면 가독성 맞출 때) | Apache-2.0 | 2.2k | 링크만 (웹 도구: leonardocolor.io) |
| [chroma.js](https://github.com/gka/chroma.js) | 색 섞기·밝기 조절·색 단계 만들기 JS 라이브러리(약 14KB gzip) | BSD-3-Clause | 10.6k | 링크만 |
| [culori](https://github.com/Evercoder/culori) | 색 공간 변환·대비 계산 JS 라이브러리 | MIT | 1.3k | 링크만 |

**컬러 시안 보드**: `design-assets/palettes/index.html` 을 브라우저로 열면 기준 조합 6색과 Radix 단계표(Sand·Olive·Bronze·Amber·Gold·Brown·Grass·Tomato, 낮/밤)가 나온다. 배경색과 글자색을 차례로 누르면 "메뉴명/가게명" 미리보기와 WCAG 대비율(4.5 이상 본문, 3 이상 큰 제목)이 바로 보인다. 이 폴더는 공개 사이트에 나가지 않는다.

## 2. 폰트

`design-assets/fonts/README.md` 참고. 전부 SIL OFL 1.1(상업·인쇄·간판·웹 임베딩 가능, 폰트 단독 판매만 금지). Pretendard, Wanted Sans, Noto Sans/Serif KR, Black Han Sans, Do Hyeon, Jua, Gaegu, Gowun Dodum/Batang, 나눔 계열. 라이선스 원문은 `design-assets/fonts/licenses/`.

## 3. 3D 소품·아바타·배경 (가볍고 무료)

| 이름 | 무엇 | 라이선스 | 메모 |
|---|---|---|---|
| [Kenney](https://kenney.nl/assets) | 도시·가구·음식·자연 저폴리 소품 수천 개 | CC0 | 출처 표시 불필요. 한옥 건물은 없음 |
| [Quaternius](https://quaternius.com) | 저폴리 캐릭터(모듈형 아바타·애니메이션 포함)·자연·도시 팩 | CC0 | 아바타 교체 후보 |
| [KayKit (Kay Lousberg)](https://kaylousberg.itch.io/) | 캐릭터·소품 번들 | CC0 | 작가가 "원본 그대로 재판매는 하지 말아 달라"고 요청 |
| [Poly Haven](https://polyhaven.com/license) | 하늘 HDRI·바닥/벽 텍스처·소품 | CC0 | 텍스처는 1K 이하로 줄여서 사용 |
| [ambientCG](https://ambientcg.com) | 돌·나무·기와 느낌 텍스처 | CC0 | 1K 이하로 줄여서 사용 |
| [glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets) | 시험용 모델 | 모델마다 다름(CC-BY 등) | 게임에 넣지 말고 시험용만 |

들여올 때 규칙: 모델은 `.glb` 하나에 100KB 이하를 목표로 하고, [glTF-Transform](https://github.com/donmccurdy/glTF-Transform)(MIT, ★2.1k)으로 줄인다. 원본은 공개 저장소에 넣지 않고 줄인 파일만 넣으며, 파일 옆에 출처·라이선스를 적는다. 불러오려면 three.js 예제의 GLTFLoader(MIT)를 r128 판으로 맞춰 함께 넣어야 한다.

## 4. 그래픽 효과 (조명·후처리)

| 이름 | 효과 | 라이선스 | 별점 | 휴대폰 부담 | 판단 |
|---|---|---|---|---|---|
| three.js 기본 기능 | 발밑 가짜 그림자, 정점 음영, 안개·하늘 그라데이션 | MIT | 120.8k | 거의 없음 | **우선 추천** |
| [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing) | 밤 조명 번짐(Bloom), 비네트, LUT 색보정을 한 번에 | Zlib | 3.1k | 화면 전체 1회 더 그림 | 가오픈 뒤. 최신판은 three ≥ r168 필요(r128은 옛 6.23만 맞음) |
| [Lucide](https://github.com/lucide-icons/lucide) | UI 아이콘(SVG) | ISC | 26.4k | 없음 | 아이콘 통일할 때 |

제외: N8AO(SSAO, 휴대폰엔 무거움), LYGIA 셰이더(Prosperity 라이선스라 상업 사용 불가), r128에서 ACES 톤매핑만 켜기(화면이 회색으로 바램, 휴대폰 폭 캡처로 확인).

## 5. 게임에 실제로 넣은 CC0 소품 (2026-12-10)

| 게임 속 소품 | 원본 모델 | 만든 이 · 받은 곳 | 라이선스 |
|---|---|---|---|
| 가로등(광장·큰길·자하문로·필운대로) | `streetlight.gltf` | KayKit City Builder Bits 1.0 (Kay Lousberg) · [GitHub](https://github.com/KayKit-Game-Assets/KayKit-City-Builder-Bits-1.0) 커밋 6397691 | CC0 1.0 (저장소 LICENSE.txt) |
| 화분(율곡로 동쪽 끝·필운대로) | `bush.gltf` | 같은 팩 | CC0 1.0 |
| 침엽수(`pine()`: 광화문 앞마당·덕수궁 등) | `grass-trees-tall.glb` 안의 나무 한 그루(줄기+잎 두 층) | Kenney · [Starter Kit City Builder](https://github.com/KenneyNL/Starter-Kit-City-Builder) 커밋 4535092 | 모델은 CC0 1.0 (README: "Assets included in this package … are CC0 licensed"), 코드는 MIT |

- kenney.nl 사이트의 다운로드 링크는 이 작업 환경에서 열 수 없어서, 같은 제작자들이 GitHub에 직접 올린 공식 저장소에서 받았다.
- 들여온 방식: 원본 glTF·텍스처는 저장소에 넣지 않는다. `tools/props/emit.py`가 원본을 꼭짓점 배열로 구워 `seochon/js/props-cc0.js`(약 40KB) 하나로 만든다. 색은 원본 텍스처 대신 게임 컬러표(data.js palette)에서 고르고 원본의 밝기 차이만 남긴다. 그래서 GLTFLoader가 필요 없고, 구역 묶음에 합쳐져 드로콜이 늘지 않는다(광장 첫 화면 298회 그대로, 삼각형 약 +1%).
- 다시 만들기: `git clone --depth 1`로 두 저장소를 받은 뒤 `KAYKIT=<경로> KENNEY_CITY=<경로> python3 tools/props/emit.py seochon/js/props-cc0.js`.
- 끄기: 주소에 `?noprops=1`(또는 `?flat=1`)을 붙이거나 props-cc0.js가 없으면 예전 코드 소품을 그린다.
- 벤치(KayKit `bench`)도 시험했지만 등받이 없는 판자라 기존 등받이 벤치보다 못해 넣지 않았다.
- CC0라 출처 표시 의무는 없지만, 작가 요청에 따라 원본 그대로 재판매는 하지 않는다.
