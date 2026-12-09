import { toDashboard } from './adapters'
import { api } from './client'
import type { DashboardDto } from './dto'

// A23. 메인 대시보드
export async function getDashboard() {
  const { data } = await api.get<DashboardDto>('/api/dashboard')
  return toDashboard(data)
}
