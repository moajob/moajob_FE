// 화면에서 쓰는 공고 데이터입니다. 서버 응답 모양은 src/api/dto.ts에 따로 있고,
// src/api/adapters.ts가 서버 응답을 이 모양으로 바꿔 줍니다.
// 그래서 백엔드 필드 이름이 바뀌어도 이 파일과 화면은 고치지 않습니다.
export interface JobSummary {
  id: string // 서버가 숫자로 보내도 문자열로 바꿔 둡니다 (주소의 :id도 문자열)
  company: string
  title: string
  fitScore: number // 0~100 정수
  matchedSkills: string[]
  missingSkills: string[]
  location: string
  career: string
  deadline: string | null // YYYY-MM-DD, null이면 상시 채용
  source: string // 출처 (채용 사이트 이름)
  sourceUrl: string | null // 원문 공고 주소
  saved: boolean
}

export interface RecommendationResponse {
  baseDate: string
  jobs: JobSummary[]
}

// A7. 공고 상세 (화면용). 목록 카드 정보에 공고 본문이 더해집니다.
export interface JobDetail extends Omit<JobSummary, 'fitScore'> {
  fitScore: number | null // 0~100 정수. 추천 범위 밖 공고(마감 등)면 null → 화면에 '-'
  jobType: string // 직무 또는 고용 형태 (예: 정규직, 정보보안 담당자). 없으면 빈 문자열
  education: string // 학력 조건. 없으면 빈 문자열
  salary: string // 급여. 없으면 빈 문자열
  skills: string[] // 공고에 적힌 기술 스택 전체
  description: string // 공고 본문. 출처가 목록만 주면 빈 문자열
  requirements: string[] // 자격 요건
  preferred: string[] // 우대 사항
  postedAt: string | null // 공고 등록일 YYYY-MM-DD
  collectedAt: string | null // 마지막으로 수집해 확인한 날 YYYY-MM-DD
}
