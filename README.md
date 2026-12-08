# moajob 프론트엔드

개발자 취업 준비생을 위한 취업 준비 에이전트 **모아잡(moajob)** 의 웹 프론트엔드입니다.
여러 채용 사이트의 공고를 모아 내 이력에 맞게 추천하고, 공고에 맞춰 이력서를 고쳐 주며, 포트폴리오 피드백과 마감 알림을 제공합니다.

> 한림대학교 클라우드 컴퓨팅 기말 프로젝트

## 팀 구성과 역할

| 역할 | 담당 |
|---|---|
| 프론트엔드 | 화면 구현, 가짜 API, 실제 API 연동, 배포용 빌드 (EC2의 nginx가 보여 줌) |
| 백엔드 + AWS | API 서버, DB, 로그인, 파일 업로드, 알림, EC2 배포 |
| AI | 공고 적합도 계산, 이력서 맞춤 수정, 포트폴리오 피드백, 희망 기업 분석 |

## 주요 기능

| ID | 기능 | 설명 |
|---|---|---|
| F-01 | 회원 및 내 정보 관리 | 회원가입·로그인, 이력·기술 스택·포트폴리오 등록 |
| F-02 | 공고 수집 및 분석 | 채용 공고를 매일 수집해 기술 스택·자격 요건·마감일 정리 |
| F-03 | 맞춤 공고 추천 | 내 정보와 공고를 비교해 적합도 순으로 추천 |
| F-04 | 공고 맞춤 이력서 수정 | 선택한 공고에 맞춰 이력서 수정본 생성 |
| F-05 | 포트폴리오 피드백 | 포트폴리오의 강점과 보완점 분석 |
| F-06 | 마감 임박 지원 알림 | 마감 D-3, D-1에 알림 |
| F-07 | 희망 기업 맞춤 설계 | 희망 기업 기준 부족 역량과 준비 계획 제공 |
| F-08 | 관심 공고 관리 | 공고 저장, 지원 상태(관심·준비 중·지원 완료) 관리 |

## 기술 스택

React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · React Router 7 · TanStack Query 5 · axios · MSW 3

## 시작하기

Node.js 22 이상이 필요합니다.

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:5173 을 엽니다. `VITE_USE_MOCK=true`면 백엔드 없이 **가짜 API(MSW)** 로 동작합니다.
개발자 도구 콘솔에 `[MSW] Mocking enabled`가 보이면 정상입니다.
가짜 모드에서는 체험 계정(닉네임 `체험계정`, 비밀번호 `password1!`)으로 로그인하거나 새로 가입할 수 있습니다. 새로 가입한 계정은 새로고침하면 사라집니다.

| 명령어 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 배포용 빌드 (`dist/` 폴더 생성) |
| `npm run lint` | 코드 검사 |

> 개발 서버를 끌 때는 `Ctrl + C`를 누르세요. `Ctrl + Z`는 일시정지라서 서버가 계속 5173 포트를 차지합니다.

## 환경 변수

| 이름 | 설명 |
|---|---|
| `VITE_API_URL` | 보통 빈 값. API를 같은 주소의 `/api/...`로 부릅니다 (개발은 Vite 프록시, 배포는 nginx) |
| `VITE_USE_MOCK` | `true`면 가짜 API 사용, 백엔드 연동 시 `false` |

개발용은 `.env.development`, 배포용은 `.env.production`에 있습니다. 비밀키는 이 파일들에 넣지 않습니다.

## 폴더 구조

```
src/
├── api/          # 백엔드 요청 함수
├── components/   # 공통 컴포넌트
├── mocks/        # 가짜 API (MSW)
├── pages/        # 화면
├── types/        # 데이터 타입
├── router.tsx    # 화면 주소
└── main.tsx      # 앱 시작점
```

## 화면 목록

| # | 화면 | 주소 | 상태 |
|---|---|---|---|
| 1 | 로그인 / 회원가입 | `/login` | 완료 (BE 연결) |
| 2 | 내 정보 등록·수정 | `/profile` | 완료 (BE 연결) |
| 3 | 맞춤 공고 목록 | `/jobs` | 디자인 적용 완료 (BE 연결) |
| 4 | 공고 상세 | `/jobs/:id` | 화면 완료 (BE 연결) |
| 5 | 이력서 맞춤 수정 시작 | `/resumes/tailor?jobId=` | 완료 (BE 연결. 마감 알림 메일의 링크라 주소를 바꾸면 BE에 알림) |
| 5 | 이력서 수정 결과 | `/resumes/:id` | 완료 (BE 연결) |
| 6 | 포트폴리오 피드백 요청 | `/portfolio` | 완료 (BE 연결) |
| 6 | 포트폴리오 피드백 결과 | `/portfolio/reviews/:id` | 완료 (BE 연결) |
| 7 | 관심 공고 관리 | `/saved` | 완료 (BE 연결, 카드의 관심 저장도 연결) |
| 8 | 알림 설정 | `/settings/notifications` | 완료 (BE 연결) |
| 9 | 희망 기업 맞춤 설계 | `/companies` | 완료 (BE 연결: 희망 기업, 준비도, 준비 계획 만들기) |
| 9 | 희망 기업 준비 계획 | `/companies/plans/:id` | 완료 (BE 연결) |
| 10 | 메인 대시보드 | `/` | 디자인 적용 완료 (BE 연결) |

## 백엔드 연동 방법

API 명세는 백엔드 저장소의 `docs/API.md`에 있습니다. 프론트는 API를 항상 `/api/...` 상대 경로로 부르고,
개발 서버(5173)는 `vite.config.ts`의 프록시로 `/api` 요청을 `localhost:8080`에 넘깁니다.

1. 백엔드 저장소(moajob_BE)에서 백엔드를 띄웁니다: `JWT_SECRET=32자이상의아무문자열 ./gradlew bootRun` (DB가 메모리라 재시작하면 비워집니다)
2. `.env.development`에서 `VITE_API_URL=`(빈 값), `VITE_USE_MOCK=false`로 둡니다.
3. 개발 서버를 다시 켜고 `/login`에서 회원가입 → 로그인합니다.

AI 서버가 없으면 추천·공고 상세·대시보드는 `502 AI_SERVER_ERROR`라 에러 화면이 보이는 것이 정상입니다. 회원가입·로그인은 AI 없이 됩니다.
API 필드 이름이나 형식이 바뀌면 `src/api/dto.ts`(서버 응답 타입)와 `src/api/adapters.ts`(변환 함수)만 고치면 됩니다. 화면 코드는 고치지 않습니다.

## 배포

EC2 한 대에서 nginx가 `/`에는 이 저장소의 `dist`를, `/api/`는 백엔드로 넘깁니다. 같은 주소라 CORS 설정이 없습니다.
전체 과정은 백엔드 저장소의 `docs/DEPLOY.md`를 봅니다. 프론트를 새로 올릴 때는 EC2에서:

```bash
cd ~/moajob/moajob_FE
git pull
docker run --rm -v "$PWD":/app -w /app node:22 sh -c "npm ci && npm run build"   # nginx 재시작 필요 없음
```

## 관련 문서

- 기획안 및 기능 명세서 (팀 공유 문서)
- 화면별 데이터 목록과 API 요청 목록: [모아잡 프론트엔드 화면별 데이터 목록](https://claude.ai/artifact/Drru8bChKZYQ4qRMVskDym)
- 디자인 시안: [모아잡 디자인 시안](https://claude.ai/artifact/RbYVJyuMz7Zkpzqw5cT5mX)
