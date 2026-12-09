# 다른 프로젝트에 옮겨 쓰기

종로할매, 라이스찜질방, 부동산 앱, 새 프로젝트에도 같은 규칙을 쓴다.

## 옮기는 순서

1. 새 저장소에 아래 파일을 그대로 복사한다.
   - `collab/` 폴더 전체(우편함의 보낸 편지 파일은 빼고)
   - `.github/ISSUE_TEMPLATE/`, `.github/pull_request_template.md`
   - `.github/workflows/collab-outbox.yml`, `main-gate.yml`, `claude.yml`
   - `design-assets/README.md`
2. `collab/labels.json`의 `프로젝트: …` 라벨을 그 저장소에 맞게 고친다.
3. 정적 사이트를 저장소 전체로 배포하면(예: Cloudflare Workers assets) `.assetsignore`에 `.github`, `collab`, `design-assets`를 넣어 문서가 공개 주소로 나가지 않게 한다.
4. main 브랜치 보호와 `main 병합 관문` 필수 검사를 켠다(대표가 GitHub 설정에서 직접).
5. 시험용 Issue 하나로 왕복 시험을 한다.

## 프로젝트별 메모

| 프로젝트 | 저장소 | 미리보기 | 운영 배포 |
| --- | --- | --- | --- |
| 한국이랑 | enjlab225/hangukirang | Cloudflare 미리보기(작업 브랜치 push) | main 병합 시 Cloudflare 자동 배포 |
| 종로할매 | 확인 중 | 확인 중 | 확인 중 |
| 라이스찜질방 | 확인 중 | 확인 중 | 확인 중 |
| 부동산 앱 | 확인 중 | 확인 중 | 확인 중 |
