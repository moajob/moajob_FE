import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import { setUnauthorizedHandler } from './api/client'
import { getApiError } from './api/errors'
import { router } from './router'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 4xx(로그인 만료, 없는 공고 등)는 다시 해도 결과가 같으니 재시도하지 않습니다.
      retry: (failureCount, error) => {
        const status = getApiError(error)?.status ?? 0
        if (status >= 400 && status < 500) return false
        return failureCount < 2
      },
    },
  },
})

// 로그인이 만료되면(401 UNAUTHORIZED) 받아 둔 데이터를 비우고 로그인 화면으로 보냅니다.
// 로그인 뒤 보던 화면으로 돌아오도록 지금 주소를 next로 넘깁니다.
setUnauthorizedHandler(() => {
  const { pathname, search } = router.state.location
  if (pathname === '/login') return
  queryClient.clear()
  router.navigate(`/login?next=${encodeURIComponent(pathname + search)}`, { replace: true })
})

// 개발 중이고 VITE_USE_MOCK=true일 때만 가짜 API를 켭니다.
async function enableMocking() {
  if (!import.meta.env.DEV || import.meta.env.VITE_USE_MOCK !== 'true') return
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass' })
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  )
})
