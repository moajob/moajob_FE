import { toRecommendations } from './adapters'
import { api } from './client'
import type { RecommendationDto } from './dto'

// A6. 맞춤 공고 목록
export async function getRecommendations() {
  const { data } = await api.get<RecommendationDto>('/recommendations')
  return toRecommendations(data)
}
