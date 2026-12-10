# 한글 폰트 모음 (상업·인쇄·간판·웹 모두 가능)

여기 있는 폰트는 전부 **SIL Open Font License 1.1(OFL)** 이다. 2026-12-10 각 저장소의 라이선스 원문을 `licenses/`에 받아 두었다.

## OFL로 할 수 있는 것과 없는 것

- 할 수 있음: 상업적 사용, 인쇄물·간판·전광판·포스터, 웹사이트에 올려 쓰기(웹폰트 임베딩), 앱·게임 안에 넣기, 영상·이미지 제작, 서브셋(필요한 글자만 잘라 쓰기).
- 할 수 없음: 폰트 파일만 따로 **판매**하기. 고친 폰트를 원래 이름(예약 이름: Pretendard, Nanum 등)으로 배포하기.
- 폰트 파일을 함께 배포할 때는 `licenses/`의 원문을 같이 둔다. 화면이나 인쇄물에 출처를 적을 의무는 없다.

## 추천 폰트

| 폰트 | 어디에 | 굵기 | 저장소 | 라이선스 원문 |
|---|---|---|---|---|
| Pretendard 1.3.9 | 기본 글꼴. UI·전광판 제목(800)·보조 문구(600) | 가변 45–920 | [orioncactus/pretendard](https://github.com/orioncactus/pretendard) ★3.7k | `licenses/Pretendard-OFL.txt` |
| Wanted Sans | Pretendard 대체 후보(한 화면에 둘을 섞지 않음) | 가변 | [wanteddev/wanted-sans](https://github.com/wanteddev/wanted-sans) | `licenses/WantedSans-OFL.txt` |
| Noto Sans KR (본고딕) | 긴 안내문·인쇄용 본문 | 100–900 | [google/fonts](https://github.com/google/fonts/tree/main/ofl/notosanskr) ★20.9k | `licenses/NotoSansKR-OFL.txt` |
| Noto Serif KR (본명조) | 전통·궁궐 안내, 고급스러운 인쇄물 | 200–900 | [google/fonts](https://github.com/google/fonts/tree/main/ofl/notoserifkr) | `licenses/NotoSerifKR-OFL.txt` |
| Black Han Sans | 간판·큰 제목(굵고 짧은 문구) | 1종 | [google/fonts](https://github.com/google/fonts/tree/main/ofl/blackhansans) | `licenses/blackhansans-OFL.txt` |
| Do Hyeon | 간판·버튼(둥글고 굵음) | 1종 | [google/fonts](https://github.com/google/fonts/tree/main/ofl/dohyeon) | `licenses/dohyeon-OFL.txt` |
| Jua (게임에서 사용 중) | 귀여운 간판·말풍선 | 1종 | [google/fonts](https://github.com/google/fonts/tree/main/ofl/jua) | `licenses/jua-OFL.txt` |
| Gaegu (게임에서 사용 중) | 손글씨 메모·칠판 | 3종 | [google/fonts](https://github.com/google/fonts/tree/main/ofl/gaegu) | `licenses/gaegu-OFL.txt` |
| Gowun Dodum (게임에서 사용 중) | 부드러운 본문 | 1종 | [google/fonts](https://github.com/google/fonts/tree/main/ofl/gowundodum) | `licenses/gowundodum-OFL.txt` |
| Gowun Batang | 부드러운 명조 본문 | 2종 | [google/fonts](https://github.com/google/fonts/tree/main/ofl/gowunbatang) | `licenses/gowunbatang-OFL.txt` |
| 나눔고딕 / 나눔명조 / 나눔손글씨 펜 | 인쇄물·문서 호환(설치된 PC가 많음) | 여러 종 | [google/fonts](https://github.com/google/fonts/tree/main/ofl/nanumgothic) | `licenses/nanum*-OFL.txt` |

## 웹에서 가볍게 쓰는 법 (지금 게임 방식)

폰트 파일을 저장소에 넣지 않고, 쓰는 글자만 내려받는 CDN 서브셋을 쓴다. 한 화면에 웹폰트 계열은 1~2개만.

```html
<!-- Pretendard: 쓰는 글자 묶음만 받는 dynamic subset (woff2) -->
<link rel="stylesheet" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<!-- 구글 폰트: 필요한 것만 family= 로 추가 -->
<link href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Jua&display=swap" rel="stylesheet">
```

## 인쇄·간판용 원본(OTF/TTF) 받는 곳

- Pretendard: 저장소 Releases의 `Pretendard-1.3.9.zip`
- Wanted Sans: 저장소 Releases
- 구글 폰트 계열: https://fonts.google.com 에서 폰트 이름 검색 → Get font → Download

원본 파일은 용량이 커서(가족당 수 MB~수십 MB) 이 공개 저장소에 넣지 않는다.

## 쓰지 않는 것

- "무료 폰트"라도 OFL이 아닌 회사 자체 약관 폰트(배민·지마켓·카페24 등)는 간판·재배포 조건이 폰트마다 달라 이 목록에서 뺐다. 쓰려면 약관을 따로 확인한다.
