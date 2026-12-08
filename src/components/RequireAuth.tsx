import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { hasToken } from '../api/auth'

// 토큰이 없으면 화면을 그리기 전에 로그인 화면으로 보냅니다 (로그인 뒤 원래 주소로 돌아옴).
// 토큰이 있지만 만료된 경우는 서버의 401 UNAUTHORIZED를 받아 client.ts가 처리합니다.
export default function RequireAuth({ children }: { children: ReactNode }) {
  const location = useLocation()
  if (!hasToken()) {
    const next = location.pathname + location.search
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }
  return children
}
