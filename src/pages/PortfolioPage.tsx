import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useId, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { aiErrorMessage } from '../api/errors'
import { getSavedJobs } from '../api/interests'
import { createPortfolioReview, getPortfolioReviews } from '../api/portfolios'
import { getDocument } from '../api/profile'
import AiProgress from '../components/AiProgress'
import HistoryList from '../components/HistoryList'
import { REVIEW_CRITERIA } from '../types/portfolio'

const TEXT_MAX = 30_000
// 공개 GitHub 저장소(https://github.com/아이디/저장소) 또는 프로필(https://github.com/아이디)만 받습니다
const GITHUB_RULE = /^https:\/\/github\.com\/[\w.-]+(\/[\w.-]+)?\/?$/

// 6. 포트폴리오 피드백 (F-05)
export default function PortfolioPage() {
  const history = useQuery({ queryKey: ['portfolio-reviews'], queryFn: getPortfolioReviews })

  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="text-[28px] font-bold">포트폴리오 피드백</h1>
      <p className="mt-1.5 text-[15px] text-ink-sub">
        {REVIEW_CRITERIA.map((c) => c.label).join(' · ')}을 1~5점으로 평가하고, 고칠 점을 알려 드려요.
      </p>

      <div className="mt-8 flex flex-col gap-6">
        <ReviewForm />
        <HistoryList
          title="피드백 기록"
          items={history.data?.map((r) => ({
            id: r.id,
            to: `/portfolio/reviews/${r.id}`,
            title: r.source ?? (r.company ? `${r.company} · ${r.jobTitle}` : '포트폴리오 피드백'),
            meta: `${r.createdAt} · 평균 ${r.averageScore.toFixed(1)}점`,
          }))}
          loading={history.isPending}
          error={history.isError}
          onRetry={() => history.refetch()}
          empty="아직 받은 피드백이 없어요."
        />
      </div>
    </div>
  )
}

function ReviewForm() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchParams] = useSearchParams()
  const portfolio = useQuery({ queryKey: ['document', 'portfolio'], queryFn: () => getDocument('portfolio') })
  const saved = useQuery({ queryKey: ['interests'], queryFn: getSavedJobs })

  const [url, setUrl] = useState('')
  const [text, setText] = useState('')
  const [jobId, setJobId] = useState(searchParams.get('jobId') ?? '')
  const [error, setError] = useState<string | null>(null)

  const urlId = useId()
  const urlHintId = useId()
  const textId = useId()
  const countId = useId()
  const jobSelectId = useId()

  const mutation = useMutation({
    mutationFn: () => createPortfolioReview({ portfolioUrl: url, portfolioText: text, jobId }),
    onSuccess: (result) => {
      queryClient.setQueryData(['portfolio-review', result.id], result)
      queryClient.invalidateQueries({ queryKey: ['portfolio-reviews'] })
      navigate(`/portfolio/reviews/${result.id}`)
    },
    onError: (err) => setError(aiErrorMessage(err, '고른 공고를 찾을 수 없어요. 공고 기준을 빼고 다시 시도해 주세요.')),
  })

  const usesUploaded = !url.trim() && !text.trim()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return // 누를 때마다 AI 비용이 들어서 두 번 보내지 않습니다
    if (url.trim() && !GITHUB_RULE.test(url.trim())) {
      setError('GitHub 주소만 읽을 수 있어요. https://github.com/아이디/저장소 모양으로 적어 주세요. 노션 등은 글로 붙여 넣어 주세요.')
      return
    }
    if (usesUploaded && !portfolio.data) {
      setError('GitHub 주소나 포트폴리오 글을 적어 주세요. 내 정보에서 포트폴리오 파일을 올려 둬도 돼요.')
      return
    }
    setError(null)
    mutation.mutate()
  }

  if (mutation.isPending) {
    return (
      <AiProgress
        title="포트폴리오를 읽고 있어요"
        steps={['포트폴리오 내용을 읽고 있어요', '프로젝트 설명과 기술 선택 근거를 살펴보고 있어요', '문제 해결 경험과 문서화를 평가하고 있어요', '고칠 점을 정리하고 있어요', '거의 다 됐어요']}
      />
    )
  }

  // ?jobId=로 들어왔는데 관심 공고 목록에 없으면 선택지에 따로 넣어 둡니다
  const savedJobs = saved.data?.jobs ?? []
  const preset = jobId && !savedJobs.some((j) => j.jobId === jobId) ? jobId : null

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6 rounded-panel border border-line bg-white p-6 sm:p-8" aria-label="포트폴리오 피드백 요청">
      <div className="rounded-control bg-surface px-4 py-3 text-[14px] text-ink-sub">
        {portfolio.isPending ? (
          '올려 둔 포트폴리오를 확인하는 중…'
        ) : portfolio.data ? (
          <>
            올려 둔 포트폴리오 <b className="font-bold text-ink">{portfolio.data.filename}</b>이 있어요. 아래를 비워 두면 이 파일로 평가해요.
          </>
        ) : (
          <>
            올려 둔 포트폴리오가 없어요. 아래에 주소나 글을 적거나{' '}
            <Link to="/profile" className="underline underline-offset-2 hover:text-ink">
              내 정보에서 파일을 올려
            </Link>{' '}
            주세요.
          </>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={urlId} className="text-[15px] font-bold">
          GitHub 주소 <span className="text-[13px] font-normal text-ink-muted">(선택)</span>
        </label>
        <p id={urlHintId} className="-mt-1 text-[13px] text-ink-muted">
          공개 저장소만 읽을 수 있어요. 아이디만 적으면 프로필 README를 읽어요.
        </p>
        <input
          id={urlId}
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          value={url}
          onChange={(e) => {
            setUrl(e.target.value)
            setError(null)
          }}
          placeholder="https://github.com/아이디/저장소"
          aria-describedby={urlHintId}
          className="h-12 rounded-control border border-line bg-white px-4 text-[15px] placeholder:text-ink-faint hover:border-line-strong focus:border-primary"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={textId} className="text-[15px] font-bold">
          포트폴리오 글 <span className="text-[13px] font-normal text-ink-muted">(선택, 주소와 같이 쓰면 합쳐서 봐요)</span>
        </label>
        <textarea
          id={textId}
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setError(null)
          }}
          maxLength={TEXT_MAX}
          rows={8}
          aria-describedby={countId}
          placeholder="노션 등에 정리한 포트폴리오는 글로 내보내 붙여 넣어 주세요."
          className="rounded-control border border-line bg-white p-4 text-[15px] leading-[1.7] placeholder:text-ink-faint hover:border-line-strong focus:border-primary"
        />
        <p id={countId} className="text-right text-[13px] text-ink-muted">
          {text.length.toLocaleString('ko-KR')} / {TEXT_MAX.toLocaleString('ko-KR')}자
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={jobSelectId} className="text-[15px] font-bold">
          공고 기준 <span className="text-[13px] font-normal text-ink-muted">(선택)</span>
        </label>
        <select
          id={jobSelectId}
          value={jobId}
          onChange={(e) => setJobId(e.target.value)}
          className="h-12 rounded-control border border-line bg-white px-3 text-[15px] hover:border-line-strong"
        >
          <option value="">공고 기준 없이 평가</option>
          {preset && <option value={preset}>선택한 공고</option>}
          {savedJobs.map((j) => (
            <option key={j.jobId} value={j.jobId}>
              {j.company} · {j.title}
            </option>
          ))}
        </select>
        <p className="text-[13px] text-ink-muted">관심 공고 중에서 고르면 그 공고가 원하는 역량을 기준으로 평가해요.</p>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-fill pt-6">
        {error && (
          <p role="alert" className="mr-auto text-[14px] text-urgent">
            {error}
          </p>
        )}
        <button type="submit" className="h-12 rounded-control bg-primary px-6 text-[15px] font-bold text-white hover:bg-primary-strong">
          피드백 받기
        </button>
      </div>
    </form>
  )
}
