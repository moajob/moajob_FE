// 마감일(YYYY-MM-DD)로 D-day 문구와 강조 여부를 계산합니다.
// 마감 3일 이내만 강조(주황)합니다. 마감일이 없으면 상시 채용입니다.
export const URGENT_DAYS = 3

export interface Dday {
  label: string
  urgent: boolean
  closed: boolean
}

export function getDday(deadline: string | null, today = new Date()): Dday {
  if (!deadline) return { label: '상시', urgent: false, closed: false }

  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const [y, m, d] = deadline.split('-').map(Number)
  const end = new Date(y, m - 1, d)
  const diff = Math.round((end.getTime() - start.getTime()) / 86_400_000)

  if (diff < 0) return { label: '마감', urgent: false, closed: true }
  if (diff === 0) return { label: 'D-Day', urgent: true, closed: false }
  return { label: `D-${diff}`, urgent: diff <= URGENT_DAYS, closed: false }
}
