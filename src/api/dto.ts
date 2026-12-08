// 백엔드가 "보내 주는" 데이터의 모양입니다 (DTO = 서버와 주고받는 그대로의 데이터).
// 기준 문서: ../moajob_BE/docs/API.md. 필드 이름·형식이 바뀌면 이 파일과 adapters.ts만 고칩니다.
// 화면에서는 이 타입을 직접 쓰지 않고, adapters.ts가 바꿔 준 src/types/의 타입을 씁니다.
// 서버는 값이 없는 필드를 빼지 않고 null로 보냅니다.

// 공통 에러 응답. 화면은 code로 나누고, message는 사용자에게 보여 줘도 됩니다.
export type ErrorCode =
  | 'INVALID_REQUEST'
  | 'UNAUTHORIZED'
  | 'INVALID_CREDENTIALS'
  | 'NOT_FOUND'
  | 'DUPLICATE_NICKNAME'
  | 'INTERNAL_ERROR'
  | 'AI_SERVER_ERROR'

export interface ErrorDto {
  code: ErrorCode
  message: string
}

// F-01 회원가입 POST /api/users, 로그인 POST /api/auth/login (요청 모양이 같음)
export interface AuthRequestDto {
  nickname: string
  password: string
}

// 회원가입 응답, 내 정보 GET /api/users/me
export interface UserDto {
  id: number
  nickname: string
}

export interface LoginResponseDto {
  accessToken: string
  tokenType: 'Bearer'
  expiresAt: string // UTC 시각
}

// F-01 내 프로필 GET·PUT /api/users/me/profile (요청과 응답이 같은 모양)
// PUT은 통째로 바꿔서 네 필드를 모두 보냅니다. 처음 가입하면 모두 비어 있습니다.
export interface ProfileDto {
  skills: string[] // 최대 30개, 항목당 1~50자
  years: number // 0~50
  desiredRoles: string[] // 최대 30개, 항목당 1~50자
  locations: string[] // 최대 30개, 항목당 1~50자
}

// F-01·F-05 내 이력서 PUT·GET /api/resumes/me, 내 포트폴리오 PUT·GET /api/portfolios/me
// 올린 적이 없으면 GET은 404 NOT_FOUND. DELETE는 없어도 204.
export interface DocumentDto {
  filename: string
  text: string
  chars: number
  truncated: boolean
  uploadedAt: string // UTC 시각
}

// A6. 맞춤 공고 한 건 (GET /api/jobs/recommendations의 jobs[])
export interface JobDto {
  id: string // "jumpit#55644284"처럼 '#'이 들어 있어 주소에 넣을 때 인코딩합니다
  company: string
  title: string
  fitScore: number // 0~100
  matchedSkills: string[]
  missingSkills: string[]
  location: string | null
  career: string | null
  deadline: string | null // UTC 시각 '2026-12-14T10:09:16Z'. null이면 상시 채용
  source: string | null
  sourceUrl: string | null // 링크로 열 수 없는 값이면 null
  wishCompany: boolean
  saved: boolean
}

// A7. 공고 상세 GET /api/jobs/{jobId}
// 추천 범위 밖(마감 등)이면 fitScore: null, 기술 목록은 빈 배열입니다.
// 날짜 필드는 목록과 달리 한국 날짜 'YYYY-MM-DD'입니다.
export interface JobDetailDto extends Omit<JobDto, 'fitScore'> {
  fitScore: number | null
  jobType: string | null
  education: string | null
  salary: string | null
  skills: string[]
  description: string | null
  requirements: string[]
  preferred: string[]
  postedAt: string | null
  collectedAt: string | null
}

// A6. 맞춤 공고 목록
export interface RecommendationDto {
  baseDate: string // 추천을 계산한 UTC 시각
  jobs: JobDto[]
}

// A23. 메인 대시보드 GET /api/dashboard
export interface TargetCompanyDto {
  id: string // 회사 이름과 같음
  name: string
  newPostings: number
  readiness: number // 0~100
}

export interface DashboardDto {
  userName: string
  newJobCount: number
  todayJobs: JobDto[]
  closingJobs: JobDto[]
  targetCompanies: TargetCompanyDto[]
}

// 목록 API 공통 모양. 쿼리 page(0부터)·size(1~100, 기본 20). 최신순
export interface PageDto<T> {
  items: T[]
  page: number
  size: number
  totalElements: number
}

// ── F-08 관심 공고 ─────────────────────────────────────────
export type InterestStatusDto = 'INTERESTED' | 'PREPARING' | 'APPLIED'

// PUT·PATCH /api/interests/{jobId}의 응답, GET /api/interests의 items[]
// 공고 정보는 저장할 때의 값입니다.
export interface InterestDto {
  jobId: string
  title: string
  company: string
  location: string | null
  career: string | null
  deadline: string | null // 한국 날짜 'YYYY-MM-DD'. null이면 상시 채용
  source: string | null
  sourceUrl: string | null
  status: InterestStatusDto
  savedAt: string // UTC 시각
  statusChangedAt: string // UTC 시각
}

// ── F-06 마감 알림 설정 GET·PUT /api/notifications/settings ──
export interface NotificationSettingsDto {
  email: string | null // 켜려면 필수
  enabled: boolean
  daysBefore: number[] // 1~5개, 각 0~14. 응답은 큰 수부터 정렬·중복 제거
}

// ── F-04 이력서 수정 ───────────────────────────────────────
// POST /api/resumes/tailorings 요청. resumeText를 빼거나 비우면 올려 둔 내 이력서를 씁니다.
export interface TailoringRequestDto {
  jobId: string
  resumeText?: string // 30,000자 이하
}

export interface TailoringChangeDto {
  section: string
  before: string
  after: string
  reason: string
}

// POST 응답, GET /api/resumes/tailorings/{id}
export interface TailoringDto {
  id: number
  jobId: string
  jobTitle: string
  company: string
  tailoredResume: string // 마크다운
  changes: TailoringChangeDto[]
  emphasizedSkills: string[]
  missingRequirements: string[]
  unverifiedSkills: string[] // 비어 있지 않으면 경고를 띄웁니다
  createdAt: string // UTC 시각
}

// GET /api/resumes/tailorings 목록 항목 (본문 없음)
export interface TailoringSummaryDto {
  id: number
  jobId: string
  jobTitle: string
  company: string
  createdAt: string
}

// ── F-05 포트폴리오 피드백 ───────────────────────────────────
// portfolioText·portfolioUrl이 둘 다 비면 올려 둔 내 포트폴리오를 씁니다.
export interface PortfolioReviewRequestDto {
  portfolioText?: string // 30,000자 이하
  portfolioUrl?: string // 공개 GitHub 주소만
  jobId?: string // 주면 그 공고 기준으로 평가
}

export interface ReviewScoreDto {
  score: number // 1~5
  evidence: string
}

export interface PortfolioReviewDto {
  id: number
  jobId: string | null
  jobTitle: string | null
  company: string | null
  source: string | null // GitHub로 읽었으면 '아이디/저장소'
  scores: {
    projectDescription: ReviewScoreDto
    techRationale: ReviewScoreDto
    problemSolving: ReviewScoreDto
    documentation: ReviewScoreDto
  }
  averageScore: number // 소수 첫째 자리
  strengths: string[]
  improvements: string[]
  suggestions: { target: string; suggestion: string }[]
  createdAt: string
}

export interface PortfolioReviewSummaryDto {
  id: number
  jobTitle: string | null
  company: string | null
  source: string | null
  averageScore: number
  createdAt: string
}

// ── F-07 희망 기업 ─────────────────────────────────────────
// GET·PUT /api/companies/wishes. 적은 순서가 우선순위
export interface WishesDto {
  companies: string[] // 최대 10개, 1~50자
}

export interface TopSkillDto {
  name: string
  count: number
  ratio: number // 0~1
  have: boolean
}

export interface CompanyReadinessDto {
  company: string
  postingCount: number
  openPostings: number
  newPostings: number
  readiness: number // 0~100
  topSkills: TopSkillDto[]
  missingSkills: string[]
  sampleJobs: { id: string; title: string; url: string | null }[]
}

// GET /api/companies/readiness
export interface ReadinessDto {
  companies: CompanyReadinessDto[]
}

export type GapPriorityDto = 'high' | 'medium' | 'low'

// POST /api/companies/plans 응답, GET /api/companies/plans/{id}
export interface CompanyPlanDto {
  id: number
  company: string
  readiness: number
  topSkills: TopSkillDto[]
  missingSkills: string[]
  plan: {
    summary: string
    gaps: { skill: string; why: string; priority: GapPriorityDto }[]
    learningPlan: { title: string; detail: string; weeks: number }[]
    projectIdeas: string[]
    resumeTips: string[]
    portfolioTips: string[]
  }
  createdAt: string
}

export interface CompanyPlanSummaryDto {
  id: number
  company: string
  readiness: number
  createdAt: string
}
