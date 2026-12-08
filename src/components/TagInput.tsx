import { useId, useState, type KeyboardEvent } from 'react'

interface Props {
  label: string
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
  hint?: string
  max?: number // 최대 개수
  maxLength?: number // 항목당 최대 글자 수
  disabled?: boolean
}

// 글자를 쓰고 Enter(또는 추가 버튼)로 항목을 넣는 입력창. 넣은 항목은 칩으로 보여 주고 ✕로 뺍니다.
// 대소문자만 다른 중복("java", "Java")은 서버처럼 막습니다.
export default function TagInput({ label, values, onChange, placeholder, hint, max = 30, maxLength = 50, disabled }: Props) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const inputId = useId()
  const hintId = useId()
  const errorId = useId()

  function add() {
    const value = draft.trim()
    if (!value) return
    if (values.some((v) => v.toLowerCase() === value.toLowerCase())) {
      setError(`'${value}'은(는) 이미 있어요.`)
      return
    }
    if (values.length >= max) {
      setError(`최대 ${max}개까지 넣을 수 있어요.`)
      return
    }
    onChange([...values, value])
    setDraft('')
    setError(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 한글 조합 중의 Enter는 글자를 확정하는 것이라 무시합니다 (안 그러면 두 번 들어감)
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    event.preventDefault() // 폼 제출 막기
    add()
  }

  const describedBy = [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-[15px] font-bold text-ink">
        {label}
        {/* 개수는 눈으로만 (입력창 이름이 "기술 스택4/30"으로 읽히지 않게) */}
        <span className="ml-1.5 text-[13px] font-normal text-ink-muted" aria-hidden="true">
          {values.length}/{max}
        </span>
      </label>
      {hint && (
        <p id={hintId} className="-mt-1 text-[13px] text-ink-muted">
          {hint}
        </p>
      )}

      {values.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label={`${label} 목록`}>
          {values.map((v) => (
            <li key={v} className="flex items-center rounded-full bg-primary-soft pl-3 text-[14px] text-primary-strong">
              {v}
              <button
                type="button"
                onClick={() => onChange(values.filter((x) => x !== v))}
                disabled={disabled}
                aria-label={`${v} 빼기`}
                className="flex size-8 items-center justify-center rounded-full hover:bg-primary/10"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            if (error) setError(null)
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => setError(null)} // 다른 곳으로 옮기면 지난 안내는 지움
          maxLength={maxLength}
          placeholder={placeholder}
          disabled={disabled || values.length >= max}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="h-12 min-w-0 flex-1 rounded-control border border-line bg-white px-4 text-[15px] placeholder:text-ink-faint hover:border-line-strong focus:border-primary disabled:bg-surface"
        />
        <button
          type="button"
          onClick={add}
          disabled={disabled || !draft.trim()}
          className="h-12 shrink-0 rounded-control border border-line px-4 text-[15px] font-medium text-ink-700 hover:border-line-strong disabled:cursor-not-allowed disabled:text-ink-faint"
        >
          추가
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-[13px] text-urgent">
          {error}
        </p>
      )}
    </div>
  )
}
