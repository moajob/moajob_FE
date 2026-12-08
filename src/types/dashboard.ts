import type { JobSummary } from './job'

// A23. 메인 대시보드 (화면용). 서버 응답 모양은 src/api/dto.ts에 있습니다.
// 백엔드가 A23을 만들지 않으면 A6·A14를 조합해서 만듭니다.
export interface TargetCompany {
  id: string
  name: string
  newPostings: number // 새 공고 수
  readiness: number // 준비도 0~100
}

export interface DashboardResponse {
  userName: string
  newJobCount: number // 오늘 새로 추천된 공고 수
  todayJobs: JobSummary[] // 오늘의 맞춤 공고 (적합도 높은 순)
  closingJobs: JobSummary[] // 마감 임박 공고 (마감일 가까운 순)
  targetCompanies: TargetCompany[]
}
