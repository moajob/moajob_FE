import type { PortfolioReviewInput } from '../types/portfolio'
import { toPortfolioReview, toPortfolioReviewSummary } from './adapters'
import { api } from './client'
import type { PageDto, PortfolioReviewDto, PortfolioReviewRequestDto, PortfolioReviewSummaryDto } from './dto'

// F-05 포트폴리오 피드백. AI를 불러 수십 초, 최대 120초 걸립니다.
// 글과 주소가 둘 다 비면 올려 둔 내 포트폴리오를 씁니다. 그것도 없으면 400.
export async function createPortfolioReview(input: PortfolioReviewInput) {
  const body: PortfolioReviewRequestDto = {}
  if (input.portfolioText.trim()) body.portfolioText = input.portfolioText
  if (input.portfolioUrl.trim()) body.portfolioUrl = input.portfolioUrl.trim()
  if (input.jobId) body.jobId = input.jobId
  const { data } = await api.post<PortfolioReviewDto>('/api/portfolios/reviews', body)
  return toPortfolioReview(data)
}

export async function getPortfolioReviews() {
  const { data } = await api.get<PageDto<PortfolioReviewSummaryDto>>('/api/portfolios/reviews', { params: { page: 0, size: 50 } })
  return data.items.map(toPortfolioReviewSummary)
}

// 없거나 남의 것이면 404
export async function getPortfolioReview(id: string) {
  const { data } = await api.get<PortfolioReviewDto>(`/api/portfolios/reviews/${encodeURIComponent(id)}`)
  return toPortfolioReview(data)
}
