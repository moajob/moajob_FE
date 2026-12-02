import { delay, http, HttpResponse } from 'msw'
import { dashboard, recommendations } from './data'

const API = import.meta.env.VITE_API_URL

// API를 하나씩 추가할 때마다 여기에 가짜 응답을 등록합니다.
export const handlers = [
  // A6. 맞춤 공고 목록
  http.get(`${API}/recommendations`, async () => {
    await delay(500) // 실제 서버처럼 약간 기다리기
    return HttpResponse.json(recommendations)
  }),

  // A23. 메인 대시보드
  http.get(`${API}/dashboard`, async () => {
    await delay(500)
    return HttpResponse.json(dashboard)
  }),
]
