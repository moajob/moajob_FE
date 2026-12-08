import { Link } from 'react-router-dom'
import Icon from './Icon'
import { Panel } from './Panel'

export interface HistoryItem {
  id: string
  to: string
  title: string
  meta: string // 예: '2026-12-08 10:30 · 평균 3.5점'
}

interface Props {
  title: string
  items: HistoryItem[] | undefined
  loading: boolean
  error: boolean
  onRetry: () => void
  empty: string
}

// AI 결과 기록 목록 (이력서 수정, 포트폴리오 피드백, 준비 계획). 최신순
export default function HistoryList({ title, items, loading, error, onRetry, empty }: Props) {
  return (
    <Panel title={title}>
      {error ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[14px] text-ink-sub">기록을 불러오지 못했어요.</p>
          <button type="button" onClick={onRetry} className="h-11 rounded-control border border-line px-4 text-[15px] font-medium text-ink-700 hover:border-line-strong">
            다시 시도
          </button>
        </div>
      ) : loading ? (
        <div className="flex flex-col gap-2" aria-busy="true" aria-label="기록을 불러오는 중">
          {[0, 1].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-control bg-fill" />
          ))}
        </div>
      ) : !items || items.length === 0 ? (
        <p className="text-[14px] text-ink-muted">{empty}</p>
      ) : (
        <ul className="-mx-3 flex flex-col">
          {items.map((item) => (
            <li key={item.id}>
              <Link to={item.to} className="flex min-h-14 items-center gap-3 rounded-control px-3 py-2.5 hover:bg-surface">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium text-ink">{item.title}</span>
                  <span className="block text-[13px] text-ink-muted">{item.meta}</span>
                </span>
                <Icon name="arrowRight" size={18} className="shrink-0 text-ink-faint" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
