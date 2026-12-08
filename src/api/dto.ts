// 백엔드가 "보내 주는" 데이터의 모양입니다 (DTO = 서버와 주고받는 그대로의 데이터).
// 백엔드와 필드 이름·형식이 확정되면 이 파일과 adapters.ts만 고칩니다.
// 화면에서는 이 타입을 직접 쓰지 않고, adapters.ts가 바꿔 준 src/types/의 타입을 씁니다.
//
// 아직 확정 전이라 프론트가 임시로 정한 이름이고, 서버가 빼먹을 수 있는 값은 ?(선택)로 둡니다.

// A6. 맞춤 공고 한 건
export interface JobDto {
  id: number | string // 숫자 id일지 문자열(UUID 등)일지 미정
  company: string
  title: string
  fitScore: number
  matchedSkills?: string[]
  missingSkills?: string[]
  location?: string
  career?: string
  deadline?: string | null // '2026-12-05' 또는 '2026-12-05T23:59:00' 형식 모두 가능
  source?: string
  sourceUrl?: string // 원문 공고 주소
  saved?: boolean
}

// A7. 공고 상세 (GET /jobs/:id). id는 "jumpit#55644284"처럼 '#'이 들어가서 주소에 넣을 때 인코딩합니다.
// 없는 id면 404와 { "error": "..." }가 옵니다.
export interface JobDetailDto extends JobDto {
  jobType?: string
  education?: string
  salary?: string
  skills?: string[]
  description?: string
  requirements?: string[]
  preferred?: string[]
  postedAt?: string | null
  collectedAt?: string | null
}

// A6. 맞춤 공고 목록
export interface RecommendationDto {
  baseDate: string
  jobs: JobDto[]
}

// A23. 메인 대시보드
export interface TargetCompanyDto {
  id: number | string
  name: string
  newPostings?: number
  readiness?: number
}

export interface DashboardDto {
  userName: string
  newJobCount?: number
  todayJobs?: JobDto[]
  closingJobs?: JobDto[]
  targetCompanies?: TargetCompanyDto[]
}
