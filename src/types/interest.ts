// F-08 관심 공고 (화면용). 서버 응답 모양은 src/api/dto.ts에 있습니다.

// 관심 → 준비 중 → 지원 완료. 잘못 눌렀을 때를 위해 어느 상태로든 바꿀 수 있습니다.
export type InterestStatus = 'INTERESTED' | 'PREPARING' | 'APPLIED'

export const INTEREST_STATUS_LABEL: Record<InterestStatus, string> = {
  INTERESTED: '관심',
  PREPARING: '준비 중',
  APPLIED: '지원 완료',
}

export interface SavedJob {
  jobId: string
  title: string
  company: string
  location: string
  career: string
  deadline: string | null // YYYY-MM-DD, null이면 상시 채용
  source: string
  sourceUrl: string | null
  status: InterestStatus
  savedAt: string // 한국 시간 'YYYY-MM-DD HH:mm'
}
