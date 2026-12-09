import { toCompanyPlan, toCompanyPlanSummary, toCompanyReadiness } from './adapters'
import { api } from './client'
import type { CompanyPlanDto, CompanyPlanSummaryDto, PageDto, ReadinessDto, WishesDto } from './dto'

// F-07 희망 기업 목록. 적은 순서가 우선순위입니다.
export async function getWishes() {
  const { data } = await api.get<WishesDto>('/api/companies/wishes')
  return data.companies ?? []
}

// 통째로 바꿉니다. 서버가 공백·중복을 정리한 값을 돌려줍니다.
export async function updateWishes(companies: string[]) {
  const { data } = await api.put<WishesDto>('/api/companies/wishes', { companies } satisfies WishesDto)
  return data.companies ?? []
}

// 희망 기업별 준비도 (빠름, 1초 안쪽)
export async function getReadiness() {
  const { data } = await api.get<ReadinessDto>('/api/companies/readiness')
  return (data.companies ?? []).map(toCompanyReadiness)
}

// 준비 계획 만들기. AI를 불러 20~40초 걸립니다.
// 그 회사 공고가 아직 없으면 400 (message를 그대로 보여 줌)
export async function createCompanyPlan(company: string) {
  const { data } = await api.post<CompanyPlanDto>('/api/companies/plans', { company })
  return toCompanyPlan(data)
}

export async function getCompanyPlans() {
  const { data } = await api.get<PageDto<CompanyPlanSummaryDto>>('/api/companies/plans', { params: { page: 0, size: 50 } })
  return data.items.map(toCompanyPlanSummary)
}

export async function getCompanyPlan(id: string) {
  const { data } = await api.get<CompanyPlanDto>(`/api/companies/plans/${encodeURIComponent(id)}`)
  return toCompanyPlan(data)
}
