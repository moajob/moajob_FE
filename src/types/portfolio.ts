// F-05 포트폴리오 피드백 (화면용)

export type ReviewCriterion = 'projectDescription' | 'techRationale' | 'problemSolving' | 'documentation'

export const REVIEW_CRITERIA: { key: ReviewCriterion; label: string }[] = [
  { key: 'projectDescription', label: '프로젝트 설명' },
  { key: 'techRationale', label: '기술 선택 근거' },
  { key: 'problemSolving', label: '문제 해결 경험' },
  { key: 'documentation', label: '문서화 수준' },
]

export interface ReviewScore {
  score: number // 1~5
  evidence: string
}

export interface PortfolioReview {
  id: string
  jobId: string | null
  jobTitle: string | null
  company: string | null
  source: string | null // GitHub로 읽었으면 '아이디/저장소'
  scores: Record<ReviewCriterion, ReviewScore>
  averageScore: number
  strengths: string[]
  improvements: string[]
  suggestions: { target: string; suggestion: string }[]
  createdAt: string // 한국 시간 'YYYY-MM-DD HH:mm'
}

export interface PortfolioReviewSummary {
  id: string
  jobTitle: string | null
  company: string | null
  source: string | null
  averageScore: number
  createdAt: string
}

export interface PortfolioReviewInput {
  portfolioText: string
  portfolioUrl: string
  jobId: string // 빈 문자열이면 공고 기준 없이
}
