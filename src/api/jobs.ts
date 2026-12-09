import { toJobDetail, toRecommendations } from './adapters'
import { api } from './client'
import type { JobDetailDto, RecommendationDto } from './dto'

// A6. 맞춤 공고 목록
export async function getRecommendations() {
  const { data } = await api.get<RecommendationDto>('/api/jobs/recommendations')
  return toRecommendations(data)
}

// A7. 공고 상세. id에 '#'이 들어 있어 반드시 인코딩합니다 (jumpit#1 → jumpit%231)
export async function getJobDetail(id: string) {
  const { data } = await api.get<JobDetailDto>(`/api/jobs/${encodeURIComponent(id)}`)
  return toJobDetail(data)
}
