import { Link } from 'react-router-dom'

// moajob 로고: 검정 둥근 네모 안의 흰 "m" + 민트 점, 글자는 moa(검정) + job(포인트 파랑)
export default function Logo() {
  return (
    <Link to="/" aria-label="moajob 홈" className="flex items-center gap-2.5 text-ink">
      <span className="flex size-8 items-center justify-center rounded-[10px] bg-ink">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 18v-7a3.5 3.5 0 0 1 7 0v7M11 11a3.5 3.5 0 0 1 7 0v7"
            stroke="#fff"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20.6" cy="18" r="1.9" className="fill-logo-dot" />
        </svg>
      </span>
      <span className="font-logo text-[23px] leading-none font-bold tracking-[-0.6px]">
        moa<span className="text-primary">job</span>
      </span>
    </Link>
  )
}
