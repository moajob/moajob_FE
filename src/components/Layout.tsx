import { Link, NavLink, Outlet } from 'react-router-dom'
import Icon from './Icon'
import Logo from './Logo'

const MENUS = [
  { to: '/jobs', label: '맞춤 공고' },
  { to: '/saved', label: '관심 공고' },
  { to: '/portfolio', label: '포트폴리오' },
  { to: '/companies', label: '희망 기업' },
]

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-white focus:px-4 focus:py-2"
      >
        본문으로 바로가기
      </a>

      <header className="sticky top-0 z-40 border-b border-line-soft bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-1 px-5 py-2 md:gap-x-10 md:px-6">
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
          <div className="ml-auto flex items-center gap-1 md:ml-0">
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
              className="ml-1 flex items-center gap-2 rounded-full border border-line p-1.5 text-sm font-medium hover:border-line-strong md:pr-3"
            >
              {/* TODO: 로그인 연동 후 사용자 이름 첫 글자로 바꾸기 */}
              <span className="flex size-[30px] items-center justify-center rounded-full bg-primary-soft text-[13px] font-bold text-primary" aria-hidden="true">
                준
              </span>
              <span className="hidden md:inline">내 정보</span>
            </Link>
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
