// F-07 희망 기업 맞춤 설계 (화면용)

export interface TopSkill {
  name: string
  count: number // 이 기술을 요구한 공고 수
  ratio: number // 0~100 정수 (%)
  have: boolean // 내 프로필에 있는지
}

export interface CompanyReadiness {
  company: string
  postingCount: number // 수집한 공고 수
  openPostings: number // 마감 안 된 공고 수
  newPostings: number // 최근 7일 공고 수
  readiness: number // 0~100
  topSkills: TopSkill[]
  missingSkills: string[]
  sampleJobs: { id: string; title: string; url: string | null }[]
}

export type GapPriority = 'high' | 'medium' | 'low'

export const GAP_PRIORITY_LABEL: Record<GapPriority, string> = {
  high: '우선',
  medium: '보통',
  low: '여유',
}

export interface CompanyPlan {
  id: string
  company: string
  readiness: number
  topSkills: TopSkill[]
  missingSkills: string[]
  summary: string
  gaps: { skill: string; why: string; priority: GapPriority }[]
  learningPlan: { title: string; detail: string; weeks: number }[]
  projectIdeas: string[]
  resumeTips: string[]
  portfolioTips: string[]
  createdAt: string // 한국 시간 'YYYY-MM-DD HH:mm'
}

export interface CompanyPlanSummary {
  id: string
  company: string
  readiness: number
  createdAt: string
}
