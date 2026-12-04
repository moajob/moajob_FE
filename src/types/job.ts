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

// A7. 공고 상세 (화면용). 목록 카드 정보에 상세 내용과 적합도 설명이 더해집니다.
export interface JobDetail extends JobSummary {
  employmentType: string // 정규직, 인턴 등. 모르면 빈 문자열
  description: string // 주요 업무 (원문 요약). 없으면 빈 문자열
  requirements: string[] // 자격 요건
  preferred: string[] // 우대 사항
  techStack: string[] // 공고에 적힌 기술 전체
  fitReason: string // 적합도 설명 (AI가 만든 한두 문장). 없으면 빈 문자열
  collectedAt: string | null // 수집일 YYYY-MM-DD
}
