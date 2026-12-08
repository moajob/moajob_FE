import { getDday } from '../utils/dday'

// 마감 3일 이내는 주황, 나머지는 회색 뱃지
export default function DdayBadge({ deadline }: { deadline: string | null }) {
  const { label, urgent } = getDday(deadline)
  return (
    <span
      className={
        urgent
          ? 'rounded-badge bg-urgent-soft px-2.5 py-1 text-[13px] font-bold text-urgent'
          : 'rounded-badge bg-fill px-2.5 py-1 text-[13px] font-medium text-ink-sub'
      }
    >
      {label}
    </span>
  )
}
