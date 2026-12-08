import { toJobDetail, toRecommendations } from './adapters'
import { api } from './client'
import type { JobDetailDto, RecommendationDto } from './dto'

// A6. 맞춤 공고 목록
export async function getRecommendations() {
  const { data } = await api.get<RecommendationDto>('/recommendations')
  return toRecommendations(data)
}

// A7. 공고 상세
export async function getJobDetail(id: string) {
  const { data } = await api.get<JobDetailDto>(`/jobs/${encodeURIComponent(id)}`)
  return toJobDetail(data)
}
