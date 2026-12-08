import type { InterestStatus } from '../types/interest'
import { toSavedJob } from './adapters'
import { api } from './client'
import type { InterestDto, PageDto } from './dto'

// 공고 id에 '#'이 있어서 주소에 넣을 때 반드시 인코딩합니다
const path = (jobId: string) => `/api/interests/${encodeURIComponent(jobId)}`

// F-08 관심 공고 목록. 서버는 한 번에 최대 100건이라 그만큼 받아 화면에서 상태별로 나눕니다.
export async function getSavedJobs() {
  const { data } = await api.get<PageDto<InterestDto>>('/api/interests', { params: { page: 0, size: 100 } })
  return { jobs: data.items.map(toSavedJob), total: data.totalElements }
}

// 저장. 이미 저장돼 있어도 결과가 같습니다(201 또는 200)
export async function saveJob(jobId: string) {
  const { data } = await api.put<InterestDto>(path(jobId))
  return toSavedJob(data)
}

// 삭제. 저장하지 않은 공고여도 204
export async function unsaveJob(jobId: string) {
  await api.delete(path(jobId))
}

export async function updateSavedJobStatus(jobId: string, status: InterestStatus) {
  const { data } = await api.patch<InterestDto>(path(jobId), { status })
  return toSavedJob(data)
}
