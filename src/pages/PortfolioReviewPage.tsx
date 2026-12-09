import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { getApiError } from '../api/errors'
import { getPortfolioReview } from '../api/portfolios'
import BackLink from '../components/BackLink'
import { BulletList, Panel } from '../components/Panel'
import { EmptyView, ErrorView } from '../components/StateViews'
import { REVIEW_CRITERIA, type PortfolioReview } from '../types/portfolio'

// 6. 포트폴리오 피드백 결과 (F-05)
export default function PortfolioReviewPage() {
  const { id = '' } = useParams()
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['portfolio-review', id],
    queryFn: () => getPortfolioReview(id),
    retry: (count, err) => getApiError(err)?.status !== 404 && count < 2,
  })

  return (
    <div className="mx-auto max-w-[860px]">
      <BackLink to="/portfolio" label="포트폴리오 피드백으로" />
      {isError ? (
        getApiError(error)?.status === 404 ? (
          <EmptyView message="피드백 기록을 찾을 수 없어요." />
        ) : (
          <ErrorView message="피드백을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => refetch()} />
        )
      ) : isPending ? (
        <div className="h-[520px] animate-pulse rounded-panel bg-fill" aria-busy="true" aria-label="피드백을 불러오는 중" />
      ) : (
        <Review review={data} />
      )}
    </div>
  )
}

// 1~5점을 칸 다섯 개로. 숫자도 함께 적어서 색만으로 읽지 않게 합니다
function ScoreDots({ score }: { score: number }) {
  return (
    <span className="flex gap-1" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`h-2 w-6 rounded-full ${n <= score ? 'bg-primary' : 'bg-fill'}`} />
      ))}
    </span>
  )
}

function Review({ review }: { review: PortfolioReview }) {
  const basis = review.company ? `${review.company} · ${review.jobTitle} 공고 기준` : '공고 기준 없이'

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] leading-[1.4] font-bold">포트폴리오 피드백</h1>
          <p className="mt-1.5 text-[14px] text-ink-muted">
            {review.source ? `GitHub ${review.source} · ` : ''}
            {basis} · {review.createdAt}
            {review.jobId && (
              <>
                {' · '}
                <Link to={`/jobs/${encodeURIComponent(review.jobId)}`} className="underline underline-offset-2 hover:text-ink">
                  공고 보기
                </Link>
              </>
            )}
          </p>
        </div>
        <p className="text-right">
          <span className="block text-[13px] text-ink-sub">평균</span>
          <span className="text-[36px] leading-none font-bold text-primary">{review.averageScore.toFixed(1)}</span>
          <span className="text-[15px] text-ink-sub"> / 5점</span>
        </p>
      </header>

      <Panel title="항목별 점수">
        <ul className="flex flex-col gap-5">
          {REVIEW_CRITERIA.map(({ key, label }) => {
            const s = review.scores[key]
            return (
              <li key={key} className="flex flex-col gap-1.5 border-b border-fill pb-5 last:border-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[15px] font-bold">{label}</h3>
                  <span className="flex items-center gap-3">
                    <ScoreDots score={s.score} />
                    <span className="w-9 text-right text-[15px] font-bold text-ink">{s.score}점</span>
                  </span>
                </div>
                {s.evidence && <p className="text-[14px] leading-[1.7] text-ink-sub">근거: {s.evidence}</p>}
              </li>
            )
          })}
        </ul>
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="잘한 점">
          <BulletList items={review.strengths} empty="정리된 내용이 없어요." />
        </Panel>
        <Panel title="보완할 점">
          <BulletList items={review.improvements} empty="정리된 내용이 없어요." />
        </Panel>
      </div>

      <Panel title="이렇게 고쳐 보세요">
        {review.suggestions.length === 0 ? (
          <p className="text-[14px] text-ink-muted">제안이 없어요.</p>
        ) : (
          <ol className="flex flex-col gap-4">
            {review.suggestions.map((s, i) => (
              <li key={i} className="flex flex-col gap-1">
                <p className="text-[14px] font-bold text-ink-sub">{s.target}</p>
                <p className="text-[15px] leading-[1.7]">{s.suggestion}</p>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  )
}
