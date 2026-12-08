# 디자인 파일 받는 곳

ChatGPT(디자인팀장)가 만든 원본 파일을 받는 자리다. 앱에서 바로 쓰지 않는다. Claude가 크기를 줄여 앱 경로(예: `seochon/img/`)에 옮긴 뒤 쓴다.

## 경로

```
design-assets/<프로젝트>/<디자인 요청 Issue 번호>-<짧은 이름>/
  원본 파일들
  README.md   (요청 Issue 링크, 만든 도구, 사용 허락 범위, 버전)
```

예: `design-assets/hangukirang/41-kyobo-sign/kyobo-sign-v1.png`

## 받는 방법

1. 자동 전달이 연결되기 전: 대표가 디자인 요청 Issue에 파일을 첨부한다. Claude가 받아 이 경로에 넣고 PR에 연결한다.
2. ChatGPT 쪽 GitHub 쓰기가 연결된 뒤: ChatGPT가 `design/<이슈번호>-<이름>` 브랜치로 이 경로에 올리고 PR을 연다.

## 규칙

- 파일 이름: 영문 소문자와 `-`, 끝에 `-v1`, `-v2` 같은 버전.
- 임시 파일은 `TEMP-`로 시작한다. 최종 결과물에 남기지 않는다.
- 의료기관 인물 사진, 개인정보가 보이는 사진은 이 공개 저장소에 올리지 않는다.
- 이 폴더는 `.assetsignore`로 공개 사이트에 나가지 않는다.
