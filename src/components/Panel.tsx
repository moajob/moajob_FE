import { useId, type ReactNode } from 'react'

interface PanelProps {
  title: string
  description?: string
  action?: ReactNode // 제목 오른쪽 버튼 등
  children: ReactNode
  className?: string
}

// 화면 안의 큰 흰 카드 하나 (제목 + 내용). 카드 안에 카드를 넣지 않습니다.
export function Panel({ title, description, action, children, className = '' }: PanelProps) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className={`rounded-panel border border-line bg-white p-6 sm:p-8 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={headingId} className="text-lg font-bold">
            {title}
          </h2>
          {description && <p className="mt-1 text-[14px] text-ink-sub">{description}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}

// 점 목록. 비어 있으면 empty 문구
export function BulletList({ items, empty }: { items: string[]; empty?: string }) {
  if (items.length === 0) return empty ? <p className="text-[14px] text-ink-muted">{empty}</p> : null
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-[15px] leading-[1.7] text-ink-700 marker:text-ink-faint">
      {items.map((item, i) => (
        <li key={`${i}-${item}`}>{item}</li>
      ))}
    </ul>
  )
}
