import axios, { isAxiosError } from 'axios'
import type { ErrorDto } from './dto'

// 로그인 토큰을 저장하는 localStorage 이름 (백엔드 문서와 같은 이름)
export const TOKEN_KEY = 'accessToken'

// 모든 API 요청이 이 인스턴스를 거쳐 갑니다.
// VITE_API_URL은 보통 빈 값이라 /api/... 상대 경로로 나갑니다.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 130_000, // 이력서 수정·포트폴리오 피드백·준비 계획은 서버에서 최대 120초 걸림
})

// 로그인 후 저장한 토큰을 요청마다 자동으로 붙입니다.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 로그인이 만료됐을 때 할 일. router를 여기서 바로 불러오면 import가 돌고 돌아서
// main.tsx에서 등록합니다 (로그인 화면으로 보내기 등).
let onUnauthorized: (() => void) | null = null

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

// 401이라도 code로 나눕니다.
// - UNAUTHORIZED: 토큰 없음·틀림·만료 → 토큰을 지우고 로그인 화면으로
// - INVALID_CREDENTIALS: 로그인 실패 → 그대로 넘겨서 로그인 화면이 문구를 보여 줌
// 리프레시 토큰은 없습니다 (7일 뒤 다시 로그인).
api.interceptors.response.use(undefined, (error: unknown) => {
  if (isAxiosError<ErrorDto>(error) && error.response?.status === 401 && error.response.data?.code === 'UNAUTHORIZED') {
    localStorage.removeItem(TOKEN_KEY)
    onUnauthorized?.()
  }
  return Promise.reject(error)
})
