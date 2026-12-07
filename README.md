# 한국이랑

동네를 걸어 다니는 3D 웹 게임 모음입니다. 빌드 없이 정적 파일만으로 동작합니다.

## 폴더 구조

```
index.html     도시 선택 화면
seochon/       서촌이랑 (index.html, js/, vendor/, README.txt)
daejeon/       대전이랑 (준비 중)
gangneung/     강릉이랑 (준비 중)
```

## 실행

```
python3 -m http.server 8000
```

http://localhost:8000 을 열고 도시를 고릅니다.

## 새 도시 추가

1. `seochon/`을 복사해 새 폴더(예: `daejeon/`)를 만듭니다.
2. 새 폴더의 `js/data.js`에서 `storageKey`를 도시별로 바꿉니다(예: `hangukirang.daejeon.v1`). 같은 주소 아래에서는 브라우저 저장소를 함께 쓰므로, 키가 같으면 저장 데이터가 섞입니다.
3. 루트 `index.html`의 "준비 중" 칸을 링크로 바꿉니다.

`game.js`, `world.js`, `interior.js`에는 아직 서촌 전용 내용이 섞여 있습니다. 두 번째 도시를 만들 때 겹치는 부분을 공통 폴더로 떼어낼 예정입니다.
