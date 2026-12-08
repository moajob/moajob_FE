import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useId, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { aiErrorMessage, getApiError } from '../api/errors'
import { getJobDetail } from '../api/jobs'
import { getDocument } from '../api/profile'
import { createTailoring, getTailorings } from '../api/resumes'
import AiProgress from '../components/AiProgress'
import DdayBadge from '../components/DdayBadge'
import HistoryList from '../components/HistoryList'
import { Panel } from '../components/Panel'
import { EmptyView, ErrorView } from '../components/StateViews'
import type { JobDetail } from '../types/job'

const TEXT_MAX = 30_000
type Source = 'uploaded' | 'paste'

// 5. 이력서 맞춤 수정 시작 (F-04)
// 마감 알림 메일의 버튼이 /resumes/tailor?jobId=... 로 연결됩니다 (주소를 바꾸면 BE에 알림).
export default function ResumeTailorPage() {
  const [searchParams] = useSearchParams()
  const jobId = searchParams.get('jobId') ?? ''
  const history = useQuery({ queryKey: ['tailorings'], queryFn: getTailorings })

  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="text-[28px] font-bold">이력서 맞춤 수정</h1>
      <p className="mt-1.5 text-[15px] text-ink-sub">고른 공고에 맞춰 내 이력서의 문장을 다듬어 드려요. 없는 경력이나 기술은 더하지 않아요.</p>

      <div className="mt-8 flex flex-col gap-6">
        {jobId ? (
          <TailorForm jobId={jobId} />
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-panel border border-line bg-white px-6 py-12 text-center">
            <p className="text-[15px] text-ink-sub">어떤 공고에 맞출지 먼저 골라 주세요. 공고 상세나 관심 공고에서 "이력서 맞춤 수정"을 누르면 돼요.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/saved" className="flex h-11 items-center rounded-control bg-primary px-5 text-[15px] font-bold text-white hover:bg-primary-strong">
                관심 공고에서 고르기
              </Link>
              <Link to="/jobs" className="flex h-11 items-center rounded-control border border-line px-5 text-[15px] font-medium text-ink-700 hover:border-line-strong">
                맞춤 공고 보기
              </Link>
            </div>
          </div>
        )}

        <HistoryList
          title="이력서 수정 기록"
          items={history.data?.map((t) => ({ id: t.id, to: `/resumes/${t.id}`, title: `${t.company} · ${t.jobTitle}`, meta: t.createdAt }))}
          loading={history.isPending}
          error={history.isError}
          onRetry={() => history.refetch()}
          empty="아직 고친 이력서가 없어요."
        />
      </div>
    </div>
  )
}

function TailorForm({ jobId }: { jobId: string }) {
  const job = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => getJobDetail(jobId),
    retry: (count, err) => getApiError(err)?.status !== 404 && count < 2,
  })

  if (job.isError) {
    return getApiError(job.error)?.status === 404 ? (
      <EmptyView message="공고를 찾을 수 없어요. 마감되어 내려간 공고일 수 있어요." />
    ) : (
      <ErrorView message="공고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => job.refetch()} />
    )
  }
  if (job.isPending) return <div className="h-[132px] animate-pulse rounded-panel bg-fill" aria-busy="true" aria-label="공고를 불러오는 중" />
  return <TailorFormReady job={job.data} />
}

function TailorFormReady({ job }: { job: JobDetail }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const resume = useQuery({ queryKey: ['document', 'resume'], queryFn: () => getDocument('resume') })
  // 사용자가 고르기 전에는 올려 둔 이력서가 있으면 그것, 없으면 붙여 넣기
  const [choice, setSource] = useState<Source | null>(null)
  const hasUploaded = Boolean(resume.data)
  const source: Source = choice ?? (hasUploaded ? 'uploaded' : 'paste')
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const textId = useId()
  const countId = useId()

  const mutation = useMutation({
    mutationFn: () => createTailoring(job.id, source === 'paste' ? text : ''),
    onSuccess: (result) => {
      queryClient.setQueryData(['tailoring', result.id], result)
      queryClient.invalidateQueries({ queryKey: ['tailorings'] })
      navigate(`/resumes/${result.id}`)
    },
    onError: (err) => setError(aiErrorMessage(err, '공고를 찾을 수 없어요. 마감되어 내려간 공고일 수 있어요.')),
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return // 누를 때마다 AI 비용이 들어서 두 번 보내지 않습니다
    if (source === 'paste' && !text.trim()) {
      setError('이력서 글을 붙여 넣어 주세요.')
      return
    }
    setError(null)
    mutation.mutate()
  }

  if (mutation.isPending) {
    return (
      <AiProgress
        title={`${job.company} 공고에 맞춰 이력서를 고치고 있어요`}
        steps={['공고의 자격 요건과 기술을 읽고 있어요', '이력서에서 공고와 맞는 경험을 찾고 있어요', '문장을 다듬고 있어요', '고친 이유를 정리하고 있어요', '거의 다 됐어요']}
      />
    )
  }

  return (
    <>
      {/* 고른 공고 */}
      <Panel title="고른 공고">
        <div className="flex flex-col gap-2">
          <p className="text-[14px] text-ink-sub">{job.company}</p>
          <Link to={`/jobs/${encodeURIComponent(job.id)}`} className="text-[17px] leading-[1.45] font-bold hover:text-primary">
            {job.title}
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
            <DdayBadge deadline={job.deadline} />
            <span>{job.deadline ? `${job.deadline} 마감` : '상시 채용'}</span>
            <span className="before:mr-2 before:content-['·']">출처 {job.source || '알 수 없음'}</span>
          </div>
        </div>
      </Panel>

      <form onSubmit={handleSubmit} noValidate className="rounded-panel border border-line bg-white p-6 sm:p-8" aria-label="이력서 맞춤 수정 요청">
        <fieldset className="flex flex-col gap-3">
          <legend className="text-lg font-bold">어떤 이력서를 고칠까요?</legend>

          <label className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-control border px-4 py-3 ${source === 'uploaded' ? 'border-primary bg-primary-soft' : 'border-line'} ${!hasUploaded ? 'cursor-not-allowed opacity-60' : ''}`}>
            <input type="radio" name="source" value="uploaded" checked={source === 'uploaded'} disabled={!hasUploaded} onChange={() => setSource('uploaded')} className="mt-1 size-4 accent-primary" />
            <span>
              <span className="block text-[15px] font-medium">올려 둔 내 이력서 쓰기</span>
              <span className="block text-[13px] text-ink-muted">
                {resume.isPending
                  ? '확인하는 중…'
                  : resume.data
                    ? `${resume.data.filename} · ${resume.data.uploadedAt} 올림`
                    : '올려 둔 이력서가 없어요. 내 정보에서 올릴 수 있어요.'}
              </span>
            </span>
          </label>

          <label className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-control border px-4 py-3 ${source === 'paste' ? 'border-primary bg-primary-soft' : 'border-line'}`}>
            <input type="radio" name="source" value="paste" checked={source === 'paste'} onChange={() => setSource('paste')} className="mt-1 size-4 accent-primary" />
            <span>
              <span className="block text-[15px] font-medium">이번만 직접 붙여 넣기</span>
              <span className="block text-[13px] text-ink-muted">붙여 넣은 원문은 서버에 저장하지 않고, 고친 결과만 저장해요.</span>
            </span>
          </label>
        </fieldset>

        {source === 'paste' && (
          <div className="mt-5 flex flex-col gap-2">
            <label htmlFor={textId} className="text-[15px] font-bold">
              이력서 글
            </label>
            <textarea
              id={textId}
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                setError(null)
              }}
              maxLength={TEXT_MAX}
              rows={12}
              aria-describedby={countId}
              placeholder="이력서 내용을 붙여 넣어 주세요. 마크다운도 괜찮아요."
              className="rounded-control border border-line bg-white p-4 text-[15px] leading-[1.7] placeholder:text-ink-faint hover:border-line-strong focus:border-primary"
            />
            <p id={countId} className="text-right text-[13px] text-ink-muted">
              {text.length.toLocaleString('ko-KR')} / {TEXT_MAX.toLocaleString('ko-KR')}자
            </p>
          </div>
        )}

        <p className="mt-5 text-[13px] text-ink-muted">
          <Link to="/profile" className="underline underline-offset-2 hover:text-ink">
            내 정보
          </Link>
          에 기술 스택을 채워 두면 더 잘 맞춰 드려요. 결과가 나오기까지 수십 초, 길면 2분 걸려요.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-fill pt-6">
          {error && (
            <p role="alert" className="mr-auto text-[14px] text-urgent">
              {error}
            </p>
          )}
          <button type="submit" className="h-12 rounded-control bg-primary px-6 text-[15px] font-bold text-white hover:bg-primary-strong">
            이 공고에 맞춰 고치기
          </button>
        </div>
      </form>
    </>
  )
}
