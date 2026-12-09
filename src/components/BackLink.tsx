import { Link } from 'react-router-dom'
import Icon from './Icon'

// 화면 맨 위의 "~로 돌아가기" 링크
export default function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="-ml-2 mb-5 inline-flex h-11 items-center gap-1.5 rounded-control px-2 text-[15px] text-ink-sub hover:text-ink">
      <Icon name="arrowLeft" size={18} />
      {label}
    </Link>
  )
}
