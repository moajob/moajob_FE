import { Link } from 'react-router-dom'
import { TINTS, type Tint } from '../utils/tint'
import Icon, { type IconName } from './Icon'

// 홈 상단의 기능 바로가기. 한눈에 어떤 기능이 있는지 보여 줍니다.
const MENUS: { label: string; to: string; icon: IconName; tint: Tint }[] = [
  { label: '맞춤 공고', to: '/jobs', icon: 'list', tint: 'blue' },
  { label: '이력서 맞춤 수정', to: '/resumes/tailor', icon: 'resume', tint: 'green' },
  { label: '포트폴리오 피드백', to: '/portfolio', icon: 'chat', tint: 'violet' },
  { label: '관심 공고', to: '/saved', icon: 'bookmark', tint: 'pink' },
  { label: '마감 알림', to: '/settings/notifications', icon: 'clock', tint: 'orange' },
  { label: '희망 기업 설계', to: '/companies', icon: 'building', tint: 'sky' },
  { label: '내 정보', to: '/profile', icon: 'user', tint: 'gray' },
]

export default function QuickMenu() {
  return (
    <nav aria-label="기능 바로가기" className="grid grid-cols-4 gap-x-1 gap-y-2 sm:grid-cols-[repeat(auto-fit,minmax(104px,1fr))] sm:gap-2">
      {MENUS.map((m) => (
        <Link
          key={m.label}
          to={m.to}
          className="group flex flex-col items-center gap-2.5 rounded-card px-1 py-3 text-center text-[13px] leading-snug font-medium text-ink-700 hover:bg-surface sm:gap-3 sm:px-2 sm:py-4 sm:text-sm"
        >
          <span
            className={`flex size-14 items-center justify-center rounded-2xl sm:size-16 sm:rounded-[18px] transition-transform group-hover:-translate-y-0.5 ${TINTS[m.tint]}`}
          >
            <Icon name={m.icon} size={30} strokeWidth={1.9} />
          </span>
          {m.label}
        </Link>
      ))}
    </nav>
  )
}
