import type { ReactNode } from 'react'

// 카드를 화면 너비에 맞춰 자동으로 1~4열로 배치합니다.
export default function JobGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">{children}</div>
}
