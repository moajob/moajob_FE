# CLAUDE.md

이 파일은 Claude Code가 이 프로젝트를 이해하기 위한 안내서입니다. 작업 전에 반드시 읽고 따르세요.

## 프로젝트 한 줄 요약

**모아잡(moajob)**: 개발자 취업 준비생을 위한 취업 준비 에이전트 웹 서비스. 여러 채용 사이트의 공고를 매일 모아 사용자 이력에 맞게 추천하고, 공고에 맞춰 이력서를 고쳐 주며, 포트폴리오 피드백과 마감 알림을 제공한다.

- 한림대학교 클라우드 컴퓨팅 기말 프로젝트 (3인 팀, 보강 기간에 10분 발표)
- 이 저장소는 **프론트엔드만** 담당한다. 백엔드·AWS·AI는 다른 팀원이 만든다.

## 팀 역할

| 역할 | 담당 범위 |
|---|---|
| 프론트엔드 (이 저장소) | 화면 10개, 가짜 API(MSW), 실제 API 연동, S3+CloudFront 배포 |
| 백엔드 + AWS | API 서버, DB, 로그인, 파일 업로드(S3), 메일 알림(SES), 인프라 |
| AI | 공고 적합도 계산, 이력서 맞춤 수정, 포트폴리오 피드백, 희망 기업 분석 (LLM) |

## 기술 스택

- React 19 + TypeScript + Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite` 플러그인, 설정 파일 없이 `src/index.css`의 `@theme` 사용)
- react-router-dom 7 (`createBrowserRouter`)
- TanStack Query 5 (서버 데이터 조회)
- axios (`src/api/client.ts`의 인스턴스 하나만 사용)
- MSW 3 (백엔드 완성 전 가짜 API). **주의:** v3에서는 `onUnhandledRequest`가 아니라 `onUnhandledFrame` 옵션을 쓴다.
- 린터: oxlint (`npm run lint`)

## 명령어

```bash
npm install       # 의존성 설치
npm run dev       # 개발 서버 (http://localhost:5173)
npm run build     # 타입 검사 + 배포용 빌드 (dist/)
npm run lint      # 코드 검사
```

## 폴더 구조

```
src/
├── api/          # 요청 함수. client.ts(axios 인스턴스), dto.ts(서버 응답 타입), adapters.ts(서버→화면 변환), 기능별 파일(jobs.ts 등)
├── components/   # 공통 컴포넌트 (Layout, 버튼, 카드, 태그 등)
├── mocks/        # MSW 가짜 API. data.ts(가짜 데이터), handlers.ts(가짜 응답), browser.ts
├── pages/        # 화면 단위 컴포넌트
├── types/        # 화면용 데이터 타입. 백엔드 필드명이 바뀌어도 여기는 고치지 않는다 (api/dto.ts·adapters.ts만 고침)
├── router.tsx    # 화면 주소 정의
├── main.tsx      # 앱 시작점 (MSW 켜기, QueryClient, Router)
└── index.css     # Tailwind 불러오기 + @theme 디자인 토큰
```

## 화면 목록 (구현 우선순위 순서)

| # | 화면 | 주소 | 기능 ID | 상태 |
|---|---|---|---|---|
| 1 | 로그인 / 회원가입 | `/login` | F-01 | 준비 중 |
| 2 | 내 정보 등록·수정 | `/profile` | F-01 | 준비 중 |
| 3 | 맞춤 공고 목록 | `/jobs` | F-03 | 디자인 적용 완료 (가짜 API) |
| 4 | 공고 상세 | `/jobs/:id` | F-02, F-03 | 화면 완료 (가짜 API, A7) |
| 5 | 이력서 수정 결과 | `/resumes/:id` | F-04 | 준비 중 |
| 6 | 포트폴리오 피드백 | `/portfolio` | F-05 | 준비 중 |
| 7 | 관심 공고 관리 | `/saved` | F-08 | 준비 중 |
| 8 | 알림 설정 | `/settings/notifications` | F-06 | 준비 중 |
| 9 | 희망 기업 맞춤 설계 | `/companies` | F-07 | 준비 중 |
| 10 | 메인 대시보드 | `/` | 종합 | 디자인 적용 완료 (가짜 API, A23) |

화면을 완성하면 이 표의 "상태"를 갱신한다.

## 이미 있는 공통 컴포넌트 (새로 만들기 전에 먼저 확인)

| 파일 | 용도 |
|---|---|
| `components/Layout.tsx` | 헤더(로고·메뉴·검색·알림·내 정보), 본문 영역, 푸터 |
| `components/Logo.tsx` | moajob 로고 |
| `components/Icon.tsx` | 선 아이콘 모음. 새 아이콘은 `PATHS`에 추가 |
| `components/JobCard.tsx` | 공고 카드 (적합도, 기술 태그, D-day, 관심 저장) |
| `components/JobGrid.tsx` | 카드를 화면 너비에 맞춰 1~4열로 배치 |
| `components/SkillTag.tsx` | 일치·부족 기술 태그 |
| `components/DdayBadge.tsx` | D-day 뱃지 (3일 이내 주황) |
| `components/SectionHeader.tsx` | 묶음 제목 + 전체보기 링크 |
| `components/QuickMenu.tsx` | 홈의 기능 바로가기 |
| `components/CompanyCard.tsx` | 희망 기업 카드 |
| `components/StateViews.tsx` | 로딩 스켈레톤, 에러, 빈 목록 화면 |
| `utils/dday.ts` | 마감일 → D-day 계산 |
| `utils/tint.ts` | 회사·아이콘 색 조합 |

## 작업 규칙

### 새 API를 붙일 때는 항상 이 순서

1. `src/types/`에 **화면용** 타입 추가 (화면이 쓰기 편한 모양)
2. `src/api/dto.ts`에 **서버 응답** 타입 추가 (백엔드가 보내는 모양 그대로)
3. `src/api/adapters.ts`에 서버 응답 → 화면용으로 바꾸는 함수 추가 (빈 값 기본값, 날짜 형식, id 문자열화 등)
4. `src/api/`에 요청 함수 추가. 응답을 adapter로 바꿔서 반환한다 (반드시 `api` 인스턴스 사용, axios를 새로 만들지 않는다)
5. `src/mocks/data.ts`에 가짜 데이터(**DTO 타입**), `src/mocks/handlers.ts`에 가짜 응답 추가
   - 주소는 `` `${import.meta.env.VITE_API_URL}/경로` `` 형식
   - LLM을 쓰는 요청(이력서 수정, 포트폴리오 피드백, 희망 기업 분석)은 `delay()`로 3~5초 지연하고 "진행 중 → 완료" 상태를 흉내 낸다
6. 화면에서 `useQuery` / `useMutation`으로 사용 (`src/pages/JobListPage.tsx`가 예시)

### 화면을 만들 때

- 모든 화면에 로딩 상태, 에러 상태, 빈 목록 상태를 만든다.
- LLM 응답은 10초 이상 걸릴 수 있다. 진행 문구나 스켈레톤 UI를 보여 준다.
- 사용자가 등록하지 않은 경력이나 기술을 화면에서 만들어 보여 주지 않는다 (기획서 F-04 제약).
- 공고에는 항상 출처와 원문 링크를 표시한다.
- 클릭 가능한 요소는 `<button>` 또는 `<a>`를 쓴다. `div`에 `onClick`을 달지 않는다.
- 아이콘만 있는 버튼에는 `aria-label`을 붙인다.

### 디자인

- 프로젝트 최상위에 `DESIGN.md`가 있으면 그 내용이 이 파일보다 우선한다.
- `DESIGN.md`가 아직 없으면 아래 초안을 따른다.
  - 흰 바탕, 차분한 회색, 포인트 색은 파랑 하나 (`#3B5BDB`)
  - 글자 `#191F28`, 보조 글자 `#4E5968`, 흐린 글자 `#6B7684`, 테두리 `#E5E8EB`
  - 기술 태그: 일치는 연파랑 바탕(`#EDF2FF`) + 진파랑 글자(`#2F48B5`) + ✓, 부족은 회색 점선 테두리 + "+"
  - D-day: 마감 3일 이내만 주황(`#B3470A` 글자, `#FFF4EB` 바탕), 나머지는 회색
  - 모서리: 뱃지 8, 버튼·입력창 12, 카드 16, 큰 카드 20 (px)
  - 글꼴: Pretendard (본문), Poppins (로고만). `index.html`에서 불러온다
  - 한글은 단어 단위로 줄바꿈한다 (`word-break: keep-all`, `index.css`에 적용됨)
  - 로고: 검정 둥근 네모 안의 흰 "m" + 민트 점(`#4DD4AC`), 글자는 "moa"(검정) + "job"(포인트 파랑)
  - 하지 않을 것: 그라데이션 배경, 카드 안의 카드, 13px보다 작은 글씨, 이모지 아이콘, 빨강/초록만으로 상태 구분
- 색과 글꼴은 `src/index.css`의 `@theme`에 정의하고, 컴포넌트에서는 그 이름으로 쓴다. 색 코드를 컴포넌트에 직접 적지 않는다.

### 개발 서버와 브라우저 확인

- 개발 서버는 보통 사용자가 이미 `http://localhost:5173`에 켜 두었다. **새로 띄우지 말고 그 주소를 연다.** 꺼져 있을 때만 `npm run dev`를 실행한다.
- `--bypass-lock` 옵션은 쓰지 않는다.
- agent-browser로 화면을 확인할 때는 `localhost` 주소만 연다.

### 하지 말 것

- `.env`로 시작하는 파일은 읽거나 출력하지 않는다.
- 사용자가 요청하지 않은 파일을 지우거나 덮어쓰지 않는다.
- 새 라이브러리를 설치하기 전에 먼저 이유를 설명하고 확인을 받는다.
- 요청하지 않은 git commit이나 push를 하지 않는다.

## 환경 변수

| 이름 | 개발 (`.env.development`) | 배포 (`.env.production`) |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080` (백엔드 담당에게 확인) | 배포 시점에 채움 |
| `VITE_USE_MOCK` | `true`면 MSW 가짜 API 사용 | `false` |

백엔드가 준비되면 `VITE_USE_MOCK=false`로 바꾸고 `VITE_API_URL`만 실제 주소로 바꾼다.
새 환경 변수를 만들면 `src/vite-env.d.ts`에도 이름을 추가한다 (등록하지 않은 이름은 타입 오류).

## 아직 정해지지 않은 것 (팀 회의에서 결정 예정)

결정되면 이 목록에서 지우고 위 내용에 반영한다.

- 로그인 방식: 자체 JWT 또는 AWS Cognito
- 파일 업로드: 백엔드로 직접 전송 또는 S3 presigned URL
- 알림 채널: 이메일(SES)만 또는 웹 푸시 포함
- API 필드 이름과 응답 형식 (`src/api/dto.ts`는 현재 프론트가 임시로 정한 이름)
- LLM 응답 처리 방식: 바로 응답, 작업 id로 상태 조회, 스트리밍 중 선택
- 프론트 배포: S3 + CloudFront 또는 Amplify

## 설치된 Claude Code 도구

- `frontend-design` 플러그인: 화면 디자인을 구현할 때
- `web-design-guidelines` 스킬: 만든 화면의 접근성·UX 검토 ("내 UI 검토해줘")
- `agent-browser` 스킬: 브라우저로 화면을 열어 스크린샷으로 확인
