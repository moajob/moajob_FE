import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearToken } from '../api/auth'
import { getMe } from '../api/profile'
import Icon from './Icon'
import Logo from './Logo'

const MENUS = [
  { to: '/jobs', label: '맞춤 공고' },
  { to: '/saved', label: '관심 공고' },
  { to: '/portfolio', label: '포트폴리오' },
  { to: '/companies', label: '희망 기업' },
]

export default function Layout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  // 헤더의 동그라미에 닉네임 첫 글자를 보여 줍니다
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: getMe, staleTime: Infinity })

  function logout() {
    clearToken()
    queryClient.clear() // 다음 사용자에게 이전 데이터가 보이지 않게
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-white focus:px-4 focus:py-2"
      >
        본문으로 바로가기
      </a>

      <header className="sticky top-0 z-40 border-b border-line-soft bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[1200px] flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-4 px-5 py-2 md:gap-x-10 md:px-6">
          <Logo />
          <nav aria-label="주요 메뉴" className="order-3 flex w-full gap-6 overflow-x-auto text-[15px] font-medium md:order-none md:w-auto md:flex-1 md:gap-7">
            {MENUS.map((m) => (
              <NavLink
                key={m.to}
                to={m.to}
                className={({ isActive }) =>
                  `shrink-0 py-2 ${isActive ? 'font-bold text-primary' : 'text-ink hover:text-primary'}`
                }
              >
                {m.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-0 sm:gap-1 md:ml-0">
            <button
              type="button"
              aria-label="검색"
              className="flex size-11 items-center justify-center rounded-control text-ink-700 hover:bg-fill"
            >
              <Icon name="search" size={22} />
            </button>
            <Link
              to="/settings/notifications"
              aria-label="알림"
              className="relative flex size-11 items-center justify-center rounded-control text-ink-700 hover:bg-fill"
            >
              <Icon name="bell" size={22} />
              <span className="absolute top-2.5 right-[11px] size-[7px] rounded-full bg-alert" aria-hidden="true" />
            </Link>
            <Link
              to="/profile"
              aria-label="내 정보"
              className="flex items-center gap-2 rounded-full sm:ml-1 border border-line p-1.5 text-sm font-medium hover:border-line-strong md:pr-3"
            >
              <span className="flex size-[30px] items-center justify-center rounded-full bg-primary-soft text-[13px] font-bold text-primary" aria-hidden="true">
                {me ? Array.from(me.nickname)[0] : <Icon name="user" size={16} />}
              </span>
              <span className="hidden md:inline">내 정보</span>
            </Link>
            {/* 좁은 화면에서는 헤더가 두 줄로 밀리지 않게 아이콘만, sm 이상은 글자로 보여 줍니다 */}
            <button
              type="button"
              onClick={logout}
              className="flex size-11 shrink-0 items-center justify-center rounded-control text-sm font-medium text-ink-sub hover:bg-fill hover:text-ink sm:ml-1 sm:w-auto sm:px-2.5"
            >
              <Icon name="logout" size={22} className="sm:hidden" />
              <span className="sr-only sm:not-sr-only">로그아웃</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-[1200px] flex-1 px-5 pt-8 pb-20 md:px-6 md:pt-10">
        <Outlet />
      </main>

      <footer className="border-t border-line-soft bg-surface">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 px-5 py-7 md:px-6 text-[13px] text-ink-muted">
          <span>moajob · 한림대학교 클라우드 컴퓨팅 기말 프로젝트</span>
          <span>공고 정보는 각 채용 사이트의 원문을 기준으로 합니다</span>
        </div>
      </footer>
    </div>
  )
}
