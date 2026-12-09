import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { getCompanyPlan } from '../api/companies'
import { getApiError } from '../api/errors'
import BackLink from '../components/BackLink'
import { BulletList, Panel } from '../components/Panel'
import { EmptyView, ErrorView } from '../components/StateViews'
import { GAP_PRIORITY_LABEL, type CompanyPlan, type GapPriority } from '../types/company'

// 우선순위는 글자로도 적고, 색은 보조로만 씁니다
const PRIORITY_STYLE: Record<GapPriority, string> = {
  high: 'bg-urgent-soft text-urgent',
  medium: 'bg-primary-soft text-primary-strong',
  low: 'bg-fill text-ink-sub',
}

// 9. 희망 기업 준비 계획 (F-07)
export default function CompanyPlanPage() {
  const { id = '' } = useParams()
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['company-plan', id],
    queryFn: () => getCompanyPlan(id),
    retry: (count, err) => getApiError(err)?.status !== 404 && count < 2,
  })

  return (
    <div className="mx-auto max-w-[860px]">
      <BackLink to="/companies" label="희망 기업으로" />
      {isError ? (
        getApiError(error)?.status === 404 ? (
          <EmptyView message="준비 계획을 찾을 수 없어요." />
        ) : (
          <ErrorView message="준비 계획을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => refetch()} />
        )
      ) : isPending ? (
        <div className="h-[520px] animate-pulse rounded-panel bg-fill" aria-busy="true" aria-label="준비 계획을 불러오는 중" />
      ) : (
        <Plan plan={data} />
      )}
    </div>
  )
}

function Plan({ plan }: { plan: CompanyPlan }) {
  const totalWeeks = plan.learningPlan.reduce((sum, step) => sum + (step.weeks || 0), 0)

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] leading-[1.4] font-bold">{plan.company} 준비 계획</h1>
          <p className="mt-1.5 text-[14px] text-ink-muted">{plan.createdAt} 만듦</p>
        </div>
        <p className="text-right">
          <span className="block text-[13px] text-ink-sub">만들 때 준비도</span>
          <span className="text-[36px] leading-none font-bold text-primary">{plan.readiness}</span>
          <span className="text-[15px] text-ink-sub">%</span>
        </p>
      </header>

      {plan.summary && (
        <Panel title="한눈에 보기">
          <p className="text-[15px] leading-[1.8] text-ink-700">{plan.summary}</p>
        </Panel>
      )}

      <Panel title="채워야 할 부분">
        {plan.gaps.length === 0 ? (
          <p className="text-[14px] text-ink-muted">크게 부족한 부분이 없어요.</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {plan.gaps.map((g) => (
              <li key={g.skill} className="flex flex-col gap-1">
                <p className="flex items-center gap-2">
                  <span className={`rounded-badge px-2 py-0.5 text-[13px] font-bold ${PRIORITY_STYLE[g.priority] ?? PRIORITY_STYLE.low}`}>
                    {GAP_PRIORITY_LABEL[g.priority] ?? g.priority}
                  </span>
                  <span className="text-[16px] font-bold">{g.skill}</span>
                </p>
                <p className="text-[14px] leading-[1.7] text-ink-sub">{g.why}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="공부 순서" description={totalWeeks ? `모두 약 ${totalWeeks}주` : undefined}>
        {plan.learningPlan.length === 0 ? (
          <p className="text-[14px] text-ink-muted">정리된 순서가 없어요.</p>
        ) : (
          <ol className="flex flex-col gap-4">
            {plan.learningPlan.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[14px] font-bold text-primary-strong" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-[16px] font-bold">
                    {step.title}
                    {step.weeks > 0 && <span className="ml-2 text-[13px] font-normal text-ink-muted">{step.weeks}주</span>}
                  </p>
                  <p className="mt-1 text-[14px] leading-[1.7] text-ink-sub">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Panel>

      <Panel title="해 볼 만한 프로젝트">
        <BulletList items={plan.projectIdeas} empty="제안이 없어요." />
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="이력서 팁">
          <BulletList items={plan.resumeTips} empty="제안이 없어요." />
        </Panel>
        <Panel title="포트폴리오 팁">
          <BulletList items={plan.portfolioTips} empty="제안이 없어요." />
        </Panel>
      </div>
    </div>
  )
}
