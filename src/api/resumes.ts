import { toTailoring, toTailoringSummary } from './adapters'
import { api } from './client'
import type { PageDto, TailoringDto, TailoringRequestDto, TailoringSummaryDto } from './dto'

// F-04 이력서 맞춤 수정. AI를 불러 수십 초, 최대 120초 걸립니다 (client.ts 타임아웃 130초).
// resumeText가 비어 있으면 올려 둔 내 이력서를 씁니다. 둘 다 없으면 400.
export async function createTailoring(jobId: string, resumeText: string) {
  const body: TailoringRequestDto = { jobId }
  if (resumeText.trim()) body.resumeText = resumeText
  const { data } = await api.post<TailoringDto>('/api/resumes/tailorings', body)
  return toTailoring(data)
}

// 내 이력서 수정 기록 (본문 없음, 최신순)
export async function getTailorings() {
  const { data } = await api.get<PageDto<TailoringSummaryDto>>('/api/resumes/tailorings', { params: { page: 0, size: 50 } })
  return data.items.map(toTailoringSummary)
}

// 없거나 다른 사람의 기록이면 404
export async function getTailoring(id: string) {
  const { data } = await api.get<TailoringDto>(`/api/resumes/tailorings/${encodeURIComponent(id)}`)
  return toTailoring(data)
}
