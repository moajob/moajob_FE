import { delay, http, HttpResponse } from 'msw'
import { dashboard, findJobDetail, recommendations } from './data'

const API = import.meta.env.VITE_API_URL

// API를 하나씩 추가할 때마다 여기에 가짜 응답을 등록합니다.
export const handlers = [
  // A6. 맞춤 공고 목록
  http.get(`${API}/recommendations`, async () => {
    await delay(500) // 실제 서버처럼 약간 기다리기
    return HttpResponse.json(recommendations)
  }),

  // A7. 공고 상세 (없는 id면 404)
  http.get(`${API}/jobs/:id`, async ({ params }) => {
    await delay(500)
    const detail = findJobDetail(String(params.id))
    if (!detail) return HttpResponse.json({ error: '없는 경로이거나 찾을 수 없는 공고입니다.' }, { status: 404 })
    return HttpResponse.json(detail)
  }),

  // A23. 메인 대시보드
  http.get(`${API}/dashboard`, async () => {
    await delay(500)
    return HttpResponse.json(dashboard)
  }),
]
