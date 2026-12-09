import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query'
import { useEffect, useId, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { createCompanyPlan, getCompanyPlans, getReadiness, getWishes, updateWishes } from '../api/companies'
import { aiErrorMessage, getApiError } from '../api/errors'
import AiProgress from '../components/AiProgress'
import HistoryList from '../components/HistoryList'
import Icon from '../components/Icon'
import { Panel } from '../components/Panel'
import { EmptyView, ErrorView } from '../components/StateViews'
import type { CompanyReadiness } from '../types/company'

const MAX_WISHES = 10

// 9. 희망 기업 맞춤 설계 (F-07)
export default function CompaniesPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [planError, setPlanError] = useState<{ company: string; text: string } | null>(null)

  const wishes = useQuery({ queryKey: ['wishes'], queryFn: getWishes })
  const readiness = useQuery({ queryKey: ['readiness'], queryFn: getReadiness })
  const plans = useQuery({ queryKey: ['company-plans'], queryFn: getCompanyPlans })

  const planMutation = useMutation({
    mutationFn: createCompanyPlan,
    onMutate: () => setPlanError(null),
    onSuccess: (plan) => {
      queryClient.setQueryData(['company-plan', plan.id], plan)
      queryClient.invalidateQueries({ queryKey: ['company-plans'] })
      navigate(`/companies/plans/${plan.id}`)
    },
    onError: (err, company) => setPlanError({ company, text: aiErrorMessage(err) }),
  })

  return (
    <div className="mx-auto max-w-[960px]">
      <h1 className="text-[28px] font-bold">희망 기업 맞춤 설계</h1>
      <p className="mt-1.5 text-[15px] text-ink-sub">가고 싶은 회사의 공고가 자주 요구하는 기술과 내 준비도를 비교하고, 준비 계획을 세워 드려요.</p>

      <div className="mt-8 flex flex-col gap-8">
        {planMutation.isPending ? (
          <AiProgress
            title={`${planMutation.variables} 준비 계획을 세우고 있어요`}
            expected="보통 20~40초 걸려요"
            steps={['공고에서 자주 요구하는 기술을 모으고 있어요', '내 프로필·이력서·포트폴리오와 비교하고 있어요', '부족한 부분을 채울 순서를 정하고 있어요', '거의 다 됐어요']}
          />
        ) : (
          <>
            {wishes.isError ? (
              <ErrorView message="희망 기업을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => wishes.refetch()} />
            ) : wishes.isPending ? (
              <div className="h-[260px] animate-pulse rounded-panel bg-fill" aria-busy="true" aria-label="희망 기업을 불러오는 중" />
            ) : (
              <WishEditor initial={wishes.data} />
            )}

            <ReadinessSection
              query={readiness}
              hasWishes={(wishes.data?.length ?? 0) > 0}
              onPlan={(company) => planMutation.mutate(company)}
              planError={planError}
            />
          </>
        )}

        <HistoryList
          title="준비 계획 기록"
          items={plans.data?.map((p) => ({ id: p.id, to: `/companies/plans/${p.id}`, title: p.company, meta: `${p.createdAt} · 준비도 ${p.readiness}%` }))}
          loading={plans.isPending}
          error={plans.isError}
          onRetry={() => plans.refetch()}
          empty="아직 만든 준비 계획이 없어요."
        />
      </div>
    </div>
  )
}

// ── 희망 기업 목록 편집 (순서 = 우선순위) ─────────────────────
function WishEditor({ initial }: { initial: string[] }) {
  const queryClient = useQueryClient()
  const [saved, setSaved] = useState(initial)
  const [list, setList] = useState(initial)
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState<{ type: 'error' | 'done'; text: string } | null>(null)
  const inputId = useId()

  const dirty = JSON.stringify(list) !== JSON.stringify(saved)

  const mutation = useMutation({
    mutationFn: updateWishes,
    onSuccess: (result) => {
      setSaved(result)
      setList(result)
      queryClient.setQueryData(['wishes'], result)
      // 희망 기업은 준비도·대시보드·추천 순서(희망 기업 공고가 위로)에 쓰입니다
      queryClient.invalidateQueries({ queryKey: ['readiness'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['recommendations'] })
      setStatus({ type: 'done', text: '저장했어요. 맞춤 공고에서 희망 기업 공고가 위로 올라와요.' })
    },
    onError: (err) => {
      const apiError = getApiError(err)
      setStatus({ type: 'error', text: apiError?.code === 'INVALID_REQUEST' && apiError.message ? apiError.message : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.' })
    },
  })
  const pending = mutation.isPending

  function add() {
    const name = draft.trim()
    if (!name) return
    if (list.some((c) => c.toLowerCase() === name.toLowerCase())) {
      setStatus({ type: 'error', text: `'${name}'은(는) 이미 있어요.` })
      return
    }
    if (list.length >= MAX_WISHES) {
      setStatus({ type: 'error', text: `희망 기업은 ${MAX_WISHES}개까지 넣을 수 있어요.` })
      return
    }
    setList([...list, name])
    setDraft('')
    setStatus(null)
  }

  function move(index: number, delta: -1 | 1) {
    const next = [...list]
    ;[next[index], next[index + delta]] = [next[index + delta], next[index]]
    setList(next)
    setStatus(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return // 한글 조합 중 Enter 무시
    event.preventDefault()
    add()
  }

  return (
    <Panel
      title="희망 기업"
      description={`위에 있을수록 우선순위가 높아요. 최대 ${MAX_WISHES}개, "(주)"나 띄어쓰기는 신경 쓰지 않아도 돼요.`}
    >
      {list.length === 0 ? (
        <p className="mb-4 text-[14px] text-ink-muted">아직 희망 기업이 없어요. 아래에서 추가해 주세요.</p>
      ) : (
        <ol className="mb-4 flex flex-col gap-2" aria-label="희망 기업 우선순위">
          {list.map((name, i) => (
            <li key={name} className="flex min-h-12 items-center gap-2 rounded-control border border-line py-1 pr-1 pl-4">
              <span className="w-6 text-[14px] font-bold text-ink-muted">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{name}</span>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0 || pending} aria-label={`${name} 위로`} className="flex size-10 items-center justify-center rounded-control text-ink-sub hover:bg-fill disabled:opacity-30">
                <Icon name="chevronUp" size={18} />
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1 || pending} aria-label={`${name} 아래로`} className="flex size-10 items-center justify-center rounded-control text-ink-sub hover:bg-fill disabled:opacity-30">
                <Icon name="chevronDown" size={18} />
              </button>
              <button type="button" onClick={() => setList(list.filter((c) => c !== name))} disabled={pending} aria-label={`${name} 빼기`} className="flex size-10 items-center justify-center rounded-control text-ink-faint hover:bg-fill hover:text-ink">
                <Icon name="close" size={18} />
              </button>
            </li>
          ))}
        </ol>
      )}

      <label htmlFor={inputId} className="sr-only">
        희망 기업 이름
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          value={draft}
          maxLength={50}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={pending || list.length >= MAX_WISHES}
          placeholder="회사 이름 (예: 당근, 토스)"
          className="h-12 min-w-0 flex-1 rounded-control border border-line bg-white px-4 text-[15px] placeholder:text-ink-faint hover:border-line-strong focus:border-primary disabled:bg-surface"
        />
        <button type="button" onClick={add} disabled={pending || !draft.trim()} className="h-12 shrink-0 rounded-control border border-line px-4 text-[15px] font-medium text-ink-700 hover:border-line-strong disabled:text-ink-faint">
          추가
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-fill pt-6">
        {status && (
          <p role={status.type === 'error' ? 'alert' : 'status'} className={`mr-auto text-[14px] ${status.type === 'error' ? 'text-urgent' : 'text-ink-sub'}`}>
            {status.text}
          </p>
        )}
        <button
          type="button"
          onClick={() => mutation.mutate(list)}
          disabled={!dirty || pending}
          className="h-12 rounded-control bg-primary px-6 text-[15px] font-bold text-white hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? '저장하는 중…' : '저장하기'}
        </button>
      </div>
    </Panel>
  )
}

// ── 준비도 ─────────────────────────────────────────────────
interface ReadinessSectionProps {
  query: UseQueryResult<CompanyReadiness[]>
  hasWishes: boolean
  onPlan: (company: string) => void
  planError: { company: string; text: string } | null
}

function ReadinessSection({ query, hasWishes, onPlan, planError }: ReadinessSectionProps) {
  const [searchParams] = useSearchParams()
  const focus = searchParams.get('id') // 홈의 희망 기업 카드에서 들어오면 그 회사로 스크롤

  useEffect(() => {
    if (!focus || !query.data) return
    const el = document.getElementById(`company-${encodeURIComponent(focus)}`)
    el?.scrollIntoView({ block: 'start' })
    el?.focus({ preventScroll: true })
  }, [focus, query.data])

  return (
    <section aria-labelledby="readiness-title">
      <h2 id="readiness-title" className="text-xl font-bold">
        준비도
      </h2>
      <p className="mt-1 mb-5 text-[14px] text-ink-sub">그 회사 공고에서 자주 요구하는 기술(상위 10개)을 내가 얼마나 갖췄는지, 요구 빈도로 가중해 계산해요.</p>

      {query.isError ? (
        <ErrorView message="준비도를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => query.refetch()} />
      ) : query.isPending ? (
        <div className="grid gap-4 md:grid-cols-2" aria-busy="true" aria-label="준비도를 불러오는 중">
          {[0, 1].map((i) => (
            <div key={i} className="h-[300px] animate-pulse rounded-panel bg-fill" />
          ))}
        </div>
      ) : query.data.length === 0 ? (
        <EmptyView message={hasWishes ? '희망 기업을 저장하면 준비도를 계산해요.' : '희망 기업을 추가하고 저장하면 준비도를 보여 드려요.'} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {query.data.map((c) => (
            <li key={c.company}>
              <ReadinessCard company={c} onPlan={() => onPlan(c.company)} error={planError?.company === c.company ? planError.text : null} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function ReadinessCard({ company: c, onPlan, error }: { company: CompanyReadiness; onPlan: () => void; error: string | null }) {
  const noPostings = c.postingCount === 0
  return (
    <article id={`company-${encodeURIComponent(c.company)}`} tabIndex={-1} className="flex h-full scroll-mt-24 flex-col gap-4 rounded-panel border border-line bg-white p-6 focus:outline-2 focus:outline-primary">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[19px] font-bold">{c.company}</h3>
        <p className="text-right">
          <span className="text-[26px] leading-none font-bold text-primary">{c.readiness}</span>
          <span className="text-[14px] text-ink-sub">%</span>
        </p>
      </div>
      <div className="h-2 rounded-full bg-fill" role="progressbar" aria-label={`${c.company} 준비도`} aria-valuenow={c.readiness} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-2 rounded-full bg-primary" style={{ width: `${c.readiness}%` }} />
      </div>
      <p className="text-[13px] text-ink-muted">
        수집한 공고 {c.postingCount}건 · 진행 중 {c.openPostings}건 · 최근 7일 {c.newPostings}건
      </p>

      {noPostings ? (
        <p className="rounded-control bg-surface px-4 py-3 text-[14px] text-ink-sub">아직 수집된 공고가 없어요. 공고가 모이면 준비도와 준비 계획을 볼 수 있어요.</p>
      ) : (
        <>
          <div>
            <h4 className="mb-2 text-[13px] font-medium text-ink-sub">자주 요구하는 기술</h4>
            <ul className="flex flex-wrap gap-1.5">
              {c.topSkills.map((s) => (
                <li
                  key={s.name}
                  className={
                    s.have
                      ? 'rounded-full bg-primary-soft px-2.5 py-1 text-[13px] font-medium text-primary-strong'
                      : 'rounded-full border border-dashed border-line-strong px-2.5 py-[3px] text-[13px] text-ink-sub'
                  }
                >
                  <span aria-hidden="true">{s.have ? '✓ ' : '+ '}</span>
                  <span className="sr-only">{s.have ? '보유 기술 ' : '부족한 기술 '}</span>
                  {s.name} <span className="opacity-75">{s.ratio}%</span>
                </li>
              ))}
            </ul>
          </div>
          {c.sampleJobs.length > 0 && (
            <div>
              <h4 className="mb-1 text-[13px] font-medium text-ink-sub">최근 공고</h4>
              <ul className="flex flex-col">
                {c.sampleJobs.map((j) => (
                  <li key={j.id}>
                    <Link to={`/jobs/${encodeURIComponent(j.id)}`} className="flex min-h-10 items-center text-[14px] text-ink-700 underline-offset-2 hover:text-primary hover:underline">
                      {j.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      <div className="mt-auto pt-2">
        {error && (
          <p role="alert" className="mb-2 text-[14px] text-urgent">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={onPlan}
          disabled={noPostings}
          className="h-11 w-full rounded-control border border-primary text-[15px] font-bold text-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:border-line disabled:text-ink-faint disabled:hover:bg-transparent"
        >
          준비 계획 만들기
        </button>
      </div>
    </article>
  )
}
