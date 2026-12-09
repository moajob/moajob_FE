import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useId, useState, type FormEvent } from 'react'
import { getApiError } from '../api/errors'
import { getNotificationSettings, updateNotificationSettings } from '../api/notifications'
import { BulletList, Panel } from '../components/Panel'
import { ErrorView } from '../components/StateViews'
import type { NotificationSettings } from '../types/notification'

// 고를 수 있는 시점. 서버는 0~14 중 1~5개를 받습니다
const DAY_OPTIONS = [14, 7, 5, 3, 2, 1, 0]
const MAX_DAYS = 5
const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const dayLabel = (d: number) => (d === 0 ? '마감 당일' : `${d}일 전`)

// 8. 알림 설정 (F-06)
export default function NotificationSettingsPage() {
  const { data, isPending, isError, refetch } = useQuery({ queryKey: ['notification-settings'], queryFn: getNotificationSettings })

  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="text-[28px] font-bold">마감 알림</h1>
      <p className="mt-1.5 text-[15px] text-ink-sub">마감이 다가오는 공고를 매일 오전 9시(한국 시간)에 메일 한 통으로 모아서 알려 드려요.</p>

      <div className="mt-8 flex flex-col gap-6">
        {isError ? (
          <ErrorView message="알림 설정을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => refetch()} />
        ) : isPending ? (
          <div className="h-[460px] animate-pulse rounded-panel bg-fill" aria-busy="true" aria-label="알림 설정을 불러오는 중" />
        ) : (
          <SettingsForm initial={data} />
        )}

        <Panel title="메일에 들어가는 공고">
          <BulletList
            items={[
              '관심 공고 중 지원 완료가 아닌 공고',
              '맞춤 추천 상위 20개 중 아직 관심 공고로 저장하지 않은 공고',
              '상시 채용 공고는 마감일이 없어 빠져요',
              'D-n은 한국 날짜 기준이에요. 같은 공고의 같은 D-n 알림은 한 번만 보내요',
            ]}
          />
        </Panel>
      </div>
    </div>
  )
}

function SettingsForm({ initial }: { initial: NotificationSettings }) {
  const queryClient = useQueryClient()
  const [saved, setSaved] = useState(initial)
  const [enabled, setEnabled] = useState(initial.enabled)
  const [email, setEmail] = useState(initial.email)
  const [days, setDays] = useState(initial.daysBefore)
  const [status, setStatus] = useState<{ type: 'error' | 'done'; text: string } | null>(null)

  const switchId = useId()
  const emailId = useId()
  const emailHintId = useId()
  const daysHintId = useId()

  // 서버에 저장된 값이 목록에 없는 날(예: 4일 전)이어도 보이게 합니다
  const options = [...new Set([...DAY_OPTIONS, ...saved.daysBefore])].sort((a, b) => b - a)
  const current: NotificationSettings = { enabled, email: email.trim(), daysBefore: [...days].sort((a, b) => b - a) }
  // 필드별로 비교합니다 (객체를 통째로 JSON으로 비교하면 키 순서 때문에 늘 다르게 나옴)
  const dirty =
    current.enabled !== saved.enabled ||
    current.email !== saved.email.trim() ||
    current.daysBefore.join(',') !== [...saved.daysBefore].sort((a, b) => b - a).join(',')

  const mutation = useMutation({
    mutationFn: updateNotificationSettings,
    onSuccess: (result) => {
      setSaved(result)
      setEnabled(result.enabled)
      setEmail(result.email)
      setDays(result.daysBefore)
      queryClient.setQueryData(['notification-settings'], result)
      setStatus({ type: 'done', text: result.enabled ? '저장했어요. 매일 오전 9시에 메일을 보내요.' : '저장했어요. 알림 메일은 보내지 않아요.' })
    },
    onError: (error) => {
      const apiError = getApiError(error)
      setStatus({
        type: 'error',
        text: apiError?.code === 'INVALID_REQUEST' && apiError.message ? apiError.message : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.',
      })
    },
  })

  const pending = mutation.isPending

  function toggleDay(d: number) {
    setStatus(null)
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (enabled && !current.email) {
      setStatus({ type: 'error', text: '알림을 받으려면 메일 주소를 적어 주세요.' })
      return
    }
    if (current.email && !EMAIL_RULE.test(current.email)) {
      setStatus({ type: 'error', text: '메일 주소 형식을 확인해 주세요. (예: me@example.com)' })
      return
    }
    if (days.length === 0) {
      setStatus({ type: 'error', text: '알림 받을 시점을 하나 이상 골라 주세요.' })
      return
    }
    mutation.mutate(current)
  }

  const emailMissing = status?.type === 'error' && enabled && !current.email

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-7 rounded-panel border border-line bg-white p-6 sm:p-8" aria-label="알림 설정">
      {/* 켜기·끄기 스위치 */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <label htmlFor={switchId} className="text-[17px] font-bold">
            마감 알림 메일 받기
          </label>
          <p className="mt-0.5 text-[14px] text-ink-sub">{enabled ? '켜져 있어요' : '꺼져 있어요'}</p>
        </div>
        {/* 실제 체크박스는 보이지 않게 두고, 옆의 span으로 스위치 모양을 그립니다 (모든 브라우저에서 같게) */}
        <span className="relative inline-flex shrink-0">
          <input
            id={switchId}
            type="checkbox"
            role="switch"
            checked={enabled}
            onChange={(e) => {
              setEnabled(e.target.checked)
              setStatus(null)
            }}
            disabled={pending}
            className="peer absolute inset-0 z-10 cursor-pointer opacity-0 disabled:cursor-not-allowed"
          />
          <span
            aria-hidden="true"
            className="flex h-8 w-[52px] items-center rounded-full bg-line-strong p-1 transition-colors peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:opacity-60 peer-checked:[&>span]:translate-x-5"
          >
            <span className="size-6 rounded-full bg-white shadow transition-transform" />
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={emailId} className="text-[15px] font-bold">
          받을 메일 주소{enabled && <span className="ml-1 text-[13px] font-normal text-ink-muted">(필수)</span>}
        </label>
        <p id={emailHintId} className="-mt-1 text-[13px] text-ink-muted">
          회원 정보와 따로, 알림에만 써요.
        </p>
        <input
          id={emailId}
          type="email"
          autoComplete="email"
          inputMode="email"
          maxLength={254}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setStatus(null)
          }}
          placeholder="me@example.com"
          disabled={pending}
          aria-invalid={emailMissing || undefined}
          aria-describedby={emailHintId}
          className="h-12 rounded-control border border-line bg-white px-4 text-[15px] placeholder:text-ink-faint hover:border-line-strong focus:border-primary disabled:bg-surface"
        />
      </div>

      <fieldset className="flex flex-col gap-2" aria-describedby={daysHintId}>
        <legend className="text-[15px] font-bold">언제 알려 드릴까요?</legend>
        <p id={daysHintId} className="text-[13px] text-ink-muted">
          마감 며칠 전에 알릴지 골라 주세요. 최대 {MAX_DAYS}개까지 고를 수 있어요. ({days.length}/{MAX_DAYS})
        </p>
        <div className="mt-1 flex flex-wrap gap-2">
          {options.map((d) => {
            const checked = days.includes(d)
            const full = !checked && days.length >= MAX_DAYS
            return (
              <label
                key={d}
                className={`flex h-11 cursor-pointer items-center gap-2 rounded-control border px-3.5 text-[14px] font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${
                  checked ? 'border-primary bg-primary-soft text-primary-strong' : 'border-line text-ink-700 hover:border-line-strong'
                } ${full ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                <input type="checkbox" checked={checked} disabled={full || pending} onChange={() => toggleDay(d)} className="sr-only" />
                <span aria-hidden="true">{checked ? '✓' : '+'}</span>
                {dayLabel(d)}
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-fill pt-6">
        {status && (
          <p role={status.type === 'error' ? 'alert' : 'status'} className={`mr-auto text-[14px] ${status.type === 'error' ? 'text-urgent' : 'text-ink-sub'}`}>
            {status.text}
          </p>
        )}
        <button
          type="submit"
          disabled={!dirty || pending}
          className="h-12 rounded-control bg-primary px-6 text-[15px] font-bold text-white hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? '저장하는 중…' : '저장하기'}
        </button>
      </div>
    </form>
  )
}
