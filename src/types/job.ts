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
