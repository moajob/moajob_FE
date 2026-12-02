// 로딩·에러·빈 목록 화면. 모든 화면에서 같이 씁니다.

export function JobCardSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4 rounded-card border border-line p-5" aria-hidden="true">
      <div className="flex items-center gap-2.5">
        <div className="size-10 rounded-[10px] bg-fill" />
        <div className="h-3.5 w-24 rounded bg-fill" />
      </div>
      <div className="h-5 w-4/5 rounded bg-fill" />
      <div className="h-1.5 w-full rounded-full bg-fill" />
      <div className="flex gap-1.5">
        <div className="h-6 w-16 rounded-full bg-fill" />
        <div className="h-6 w-20 rounded-full bg-fill" />
      </div>
      <div className="h-4 w-full rounded bg-fill" />
    </div>
  )
}

export function ErrorView({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 rounded-card border border-line px-6 py-14 text-center">
      <p className="text-[15px] text-ink-sub">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="h-11 rounded-control border border-line px-5 text-[15px] font-medium text-ink-700 hover:border-line-strong"
        >
          다시 시도
        </button>
      )}
    </div>
  )
}

export function EmptyView({ message }: { message: string }) {
  return <p className="rounded-card bg-surface px-6 py-10 text-center text-[15px] text-ink-muted">{message}</p>
}
