import { Link } from 'react-router-dom'

interface Props {
  title: string
  description?: string
  moreTo?: string
  moreLabel?: string
  id?: string
}

// 홈 화면 각 묶음(맞춤 공고, 마감 임박 등)의 제목 줄
export default function SectionHeader({ title, description, moreTo, moreLabel = '전체보기', id }: Props) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div className="min-w-0">
        <h2 id={id} className="text-xl font-bold md:text-[22px]">
          {title}
        </h2>
        {description && <p className="mt-1.5 text-sm text-ink-muted">{description}</p>}
      </div>
      {moreTo && (
        <Link to={moreTo} className="shrink-0 text-sm text-ink-sub hover:text-primary">
          {moreLabel}
        </Link>
      )}
    </div>
  )
}
