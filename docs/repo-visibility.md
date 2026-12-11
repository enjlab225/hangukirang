# 저장소를 비공개로 바꿀 때

> 조사·확인: 2026-12-11 (Claude). 전환은 대표가 직접 한다. 되돌리기(다시 공개)는 가능하지만 지워진 별표·지켜보기는 돌아오지 않는다.

## 결론

- **테스트 주소 자동 배포(Cloudflare Workers Builds)는 계속 된다.** Workers Builds는 비공개 저장소를 지원하고, 연결은 저장소에 설치된 GitHub 앱 "Cloudflare Workers and Pages"로 이루어진다. 공개 범위를 바꿔도 앱이 볼 수 있는 저장소 목록은 바뀌지 않는다. 최신 커밋 `776438a`에 이 앱의 체크(`Workers Builds: ancient-bush-0790`)가 성공으로 남아 있어 앱이 이 저장소에 설치되어 있음을 확인했다.
- **운영 주소와 테스트 주소의 화면은 그대로다.** 두 주소는 GitHub가 아니라 Cloudflare가 내보낸다.
- **주의할 것은 GitHub Actions 사용량 하나다.** 공개 저장소는 Actions가 무료지만, 비공개가 되면 개인 무료 요금제의 월 포함량(약 2,000분, 표준 리눅스 기준 12달러어치) 안에서만 돈다. 2026-12-10 하루에 Actions가 400번 돌았고, 그중 40번을 재 보니 59분(올림 기준)이었다. 이 속도면 포함량이 3~4일이면 끝난다.
  - 결제 수단이 GitHub에 등록돼 있지 않으면: 포함량이 끝나면 Actions만 멈춘다(요금 없음). 자동 배포는 Actions가 아니라 계속 된다.
  - 결제 수단이 등록돼 있으면: 넘친 만큼 요금이 나갈 수 있다. 전환 전에 예산을 0달러로 걸어 둔다(아래 1단계).

## 다른 영향

| 항목 | 영향 |
| --- | --- |
| 별표·지켜보기 | 지워진다(지금 별표 0개) |
| 포크 | 공개 포크는 공개로 남고 분리된다(지금 포크 0개) |
| GitHub Pages | 쓰지 않음 → 영향 없음 |
| 브랜치 보호 규칙 | 지금 없음 → 영향 없음. 무료 요금제 비공개 저장소에서는 새로 걸 수 없다 |
| main 병합 관문 워크플로 | 계속 돌지만 Actions 사용량을 쓴다 |
| PR 본문의 캡처 이미지(raw 링크) | 로그인한 저장소 권한자에게만 보인다 |
| Claude·ChatGPT의 GitHub 접근 | 저장소에 설치된 앱 권한으로 접근하므로 그대로(전환 뒤 Claude가 푸시로 확인) |
| 코드 스캔 등 보안 기능 | 무료 요금제 비공개 저장소에서는 일부 꺼진다(지금 쓰지 않음) |

## 대표가 할 일 (클릭 순서)

### 1단계. Actions 예산 0달러 확인 (2분, 결제 수단이 등록돼 있을 때만 필요)

1. GitHub 오른쪽 위 프로필 사진 → **Settings**
2. 왼쪽 **Billing and licensing** → **Budgets and alerts**
3. Actions 예산이 없으면 **New budget** → 제품 **Actions**, 금액 **0**, "Stop usage when budget limit is reached" 켜기 → 저장
4. 확인: 목록에 Actions 예산 0달러가 보이면 된다

### 2단계. 저장소 비공개 전환 (1분)

1. https://github.com/enjlab225/hangukirang 열기
2. 위쪽 탭 **Settings**(톱니바퀴)
3. **General** 화면 맨 아래 **Danger Zone** → **Change repository visibility** 옆 **Change visibility**
4. **Change to private** 선택
5. 안내 창에서 **I want to make this repository private** → **I have read and understand these effects** → 저장소 이름 `enjlab225/hangukirang` 입력 → **Make this repository private**
6. 비밀번호나 2단계 인증을 물으면 입력
7. 확인: 저장소 이름 옆에 **Private** 표시

### 3단계. Cloudflare 앱 권한 확인 (1분)

1. https://github.com/settings/installations 열기
2. **Cloudflare Workers and Pages** 옆 **Configure**
3. **Repository access**가 **All repositories**이거나, **Only select repositories** 목록에 `hangukirang`이 있으면 된다
4. 없으면 **Select repositories**에서 `hangukirang`을 추가하고 **Save**

### 4단계. Claude에게 "비공개로 바꿨어"라고 알리기

Claude가 할 일: 작업 브랜치에 일반 푸시 → GitHub 커밋 체크에 `Workers Builds: ancient-bush-0790` 성공 확인 → 고정 테스트 주소가 새 커밋으로 열리는지 확인 → 결과 보고.

## 사용량을 줄이는 방법 (제안, 대표 승인 뒤 적용)

비공개로 바꾼 뒤에도 Actions를 계속 쓰려면 실행 조건을 줄인다.

- `check.yml`: 모든 작업 브랜치 푸시 → PR과 `preview/integrated` 푸시에만
- `main-gate.yml`: 모든 브랜치 푸시 → `main` 대상 PR에만
- 예상: 하루 400번 → 수십 번 수준. 이 변경은 기존 자동화를 바꾸는 일이라 대표 승인 뒤 한다.

## 비공개 전환으로 풀리는 것

- 공개 저장소라 올리지 못했던 비공개 에셋 관리가 쉬워진다. 다만 음원은 이미 비공개 KV(`AUDIO`)로 내보내도록 준비돼 있어, 저장소에 음원을 넣을 필요는 없다.
- 저장소에 올린 파일 중 사이트로 나가는 것은 `.assetsignore`가 정한다. 비공개가 되어도 사이트로 나가는 파일은 누구나 볼 수 있으니 민감 파일은 계속 `.assetsignore`로 뺀다.

## 출처

- Cloudflare Workers Builds GitHub 연동: https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/
- GitHub 저장소 공개 범위 변경: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility
- GitHub Actions 요금: https://docs.github.com/en/billing/concepts/product-billing/github-actions
