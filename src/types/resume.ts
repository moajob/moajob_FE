// F-04 이력서 맞춤 수정 (화면용)

export interface TailoringChange {
  section: string
  before: string
  after: string
  reason: string
}

export interface Tailoring {
  id: string
  jobId: string
  jobTitle: string
  company: string
  tailoredResume: string // 마크다운 글
  changes: TailoringChange[]
  emphasizedSkills: string[] // 강조한 기술
  missingRequirements: string[] // 공고 요구 사항 중 이력서에 없는 것
  unverifiedSkills: string[] // 이력서·프로필에 없던 기술이 결과에 들어간 것. 비어 있지 않으면 경고
  createdAt: string // 한국 시간 'YYYY-MM-DD HH:mm'
}

export interface TailoringSummary {
  id: string
  jobId: string
  jobTitle: string
  company: string
  createdAt: string
}
