import { useEffect, useRef, useState } from 'react'

interface Props {
  title: string // 예: '이력서를 고치고 있어요'
  steps: string[] // 시간이 지나면 차례로 바뀌는 진행 문구
  expected?: string // 예: '보통 수십 초, 길면 2분'
}

const STEP_SECONDS = 8

// AI 요청(최대 120초)이 진행 중일 때 보여 주는 화면.
// 지난 시간과 진행 문구를 보여 줘서 멈춘 게 아니라는 걸 알 수 있게 합니다.
export default function AiProgress({ title, steps, expected = '보통 수십 초, 길면 2분까지 걸려요' }: Props) {
  const [seconds, setSeconds] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // 긴 폼 아래쪽에서 눌렀을 때도 진행 화면이 보이도록 화면 가운데로 옮깁니다
    ref.current?.scrollIntoView({ block: 'center' })
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  const step = steps[Math.min(steps.length - 1, Math.floor(seconds / STEP_SECONDS))]

  return (
    <div ref={ref} className="flex scroll-mt-24 flex-col items-center gap-4 rounded-panel border border-line bg-white px-6 py-12 text-center" aria-busy="true">
      <span className="size-10 animate-spin rounded-full border-[3px] border-primary-soft border-t-primary" aria-hidden="true" />
      <div>
        <p className="text-lg font-bold">{title}</p>
        {/* 문구가 바뀔 때만 화면 읽기 프로그램이 읽도록 초 단위 숫자와 분리합니다 */}
        <p role="status" className="mt-1.5 text-[15px] text-ink-sub">
          {step}
        </p>
      </div>
      <p className="text-[13px] text-ink-muted">
        <span aria-hidden="true">{seconds}초 지남 · </span>
        {expected}. 이 화면을 닫지 말고 기다려 주세요.
      </p>
    </div>
  )
}
