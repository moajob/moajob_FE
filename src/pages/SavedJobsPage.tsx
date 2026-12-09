import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSavedJobs, unsaveJob, updateSavedJobStatus } from '../api/interests'
import DdayBadge from '../components/DdayBadge'
import Icon from '../components/Icon'
import { EmptyView, ErrorView } from '../components/StateViews'
import { INTEREST_STATUS_LABEL, type InterestStatus, type SavedJob } from '../types/interest'
import { tintFor } from '../utils/tint'

type Filter = 'ALL' | InterestStatus
type Sort = 'saved' | 'deadline'

const FILTERS: Filter[] = ['ALL', 'INTERESTED', 'PREPARING', 'APPLIED']
const STATUSES: InterestStatus[] = ['INTERESTED', 'PREPARING', 'APPLIED']

// 마감 가까운 순: 상시 채용(null)은 맨 뒤
function byDeadline(a: SavedJob, b: SavedJob) {
  if (a.deadline === b.deadline) return 0
  if (!a.deadline) return 1
  if (!b.deadline) return -1
  return a.deadline.localeCompare(b.deadline)
}

type SavedData = { jobs: SavedJob[]; total: number }

// 7. 관심 공고 관리 (F-08)
export default function SavedJobsPage() {
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<Filter>('ALL')
  const [sort, setSort] = useState<Sort>('saved')
  const [message, setMessage] = useState<string | null>(null)
  const sortId = useId()

  const { data, isPending, isError, refetch } = useQuery({ queryKey: ['interests'], queryFn: getSavedJobs })

  // 화면을 먼저 바꾸고(낙관적), 실패하면 서버 값으로 되돌립니다
  function patchCache(update: (jobs: SavedJob[]) => SavedJob[]) {
    const previous = queryClient.getQueryData<SavedData>(['interests'])
    if (previous) queryClient.setQueryData<SavedData>(['interests'], { ...previous, jobs: update(previous.jobs) })
    return previous
  }

  const statusMutation = useMutation({
    mutationFn: ({ jobId, status }: { jobId: string; status: InterestStatus }) => updateSavedJobStatus(jobId, status),
    onMutate: ({ jobId, status }) => {
      setMessage(null)
      return patchCache((jobs) => jobs.map((j) => (j.jobId === jobId ? { ...j, status } : j)))
    },
    onError: (_e, _v, previous) => {
      if (previous) queryClient.setQueryData(['interests'], previous)
      setMessage('상태를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.')
    },
  })

  const removeMutation = useMutation({
    mutationFn: (job: SavedJob) => unsaveJob(job.jobId),
    onMutate: (job) => {
      setMessage(null)
      return patchCache((jobs) => jobs.filter((j) => j.jobId !== job.jobId))
    },
    onSuccess: (_d, job) => {
      setMessage(`'${job.title}'을(를) 관심 공고에서 뺐어요.`)
      // 추천 목록의 저장 표시도 맞춥니다
      queryClient.invalidateQueries({ queryKey: ['recommendations'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['job', job.jobId] })
    },
    onError: (_e, _v, previous) => {
      if (previous) queryClient.setQueryData(['interests'], previous)
      setMessage('관심 공고에서 빼지 못했어요. 잠시 후 다시 시도해 주세요.')
    },
  })

  const all = data?.jobs ?? []
  const count = (f: Filter) => (f === 'ALL' ? all.length : all.filter((j) => j.status === f).length)
  const visible = all.filter((j) => filter === 'ALL' || j.status === filter)
  const sorted = sort === 'deadline' ? [...visible].sort(byDeadline) : visible // 서버가 최근 저장순으로 줍니다

  return (
    <div>
      <h1 className="text-[28px] font-bold">관심 공고</h1>
      <p className="mt-1.5 text-[15px] text-ink-sub">저장한 공고의 지원 상태를 관리해요. 지원 완료가 아닌 공고는 마감 알림 메일에 들어가요.</p>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-control bg-fill p-1" role="group" aria-label="상태로 거르기">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`h-10 rounded-[10px] px-3.5 text-[14px] ${
                filter === f ? 'bg-white font-bold text-ink shadow-[0_1px_3px_rgba(0,0,0,0.08)]' : 'font-medium text-ink-sub hover:text-ink'
              }`}
            >
              {f === 'ALL' ? '전체' : INTEREST_STATUS_LABEL[f]} {data ? count(f) : ''}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor={sortId} className="text-[14px] text-ink-sub">
            정렬
          </label>
          <select
            id={sortId}
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="h-11 rounded-control border border-line bg-white px-3 text-[14px] text-ink hover:border-line-strong"
          >
            <option value="saved">최근 저장순</option>
            <option value="deadline">마감 가까운 순</option>
          </select>
        </div>
      </div>

      {message && (
        <p role="status" className="mt-4 text-[14px] text-ink-sub">
          {message}
        </p>
      )}

      <div className="mt-5">
        {isError ? (
          <ErrorView message="관심 공고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => refetch()} />
        ) : isPending ? (
          <div className="flex flex-col gap-3" aria-busy="true" aria-label="관심 공고를 불러오는 중">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[112px] animate-pulse rounded-card bg-fill" />
            ))}
          </div>
        ) : all.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-card bg-surface px-6 py-12 text-center">
            <p className="text-[15px] text-ink-muted">아직 저장한 공고가 없어요. 맞춤 공고에서 북마크를 눌러 저장해 보세요.</p>
            <Link to="/jobs" className="flex h-11 items-center rounded-control bg-primary px-5 text-[15px] font-bold text-white hover:bg-primary-strong">
              맞춤 공고 보러 가기
            </Link>
          </div>
        ) : sorted.length === 0 ? (
          <EmptyView message={`'${INTEREST_STATUS_LABEL[filter as InterestStatus]}' 상태인 공고가 없어요.`} />
        ) : (
          <ul className="flex flex-col gap-3">
            {sorted.map((job) => (
              <li key={job.jobId}>
                <SavedJobRow
                  job={job}
                  onStatus={(status) => statusMutation.mutate({ jobId: job.jobId, status })}
                  onRemove={() => removeMutation.mutate(job)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {data && data.total > data.jobs.length && (
        <p className="mt-4 text-[13px] text-ink-muted">최근에 저장한 {data.jobs.length}건만 보여 드려요 (전체 {data.total}건).</p>
      )}
    </div>
  )
}

interface RowProps {
  job: SavedJob
  onStatus: (status: InterestStatus) => void
  onRemove: () => void
}

function SavedJobRow({ job, onStatus, onRemove }: RowProps) {
  const statusId = useId()
  const meta = [job.location, job.career].filter(Boolean).join(' · ')

  return (
    <article className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 gap-3">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-[10px] text-base font-bold ${tintFor(job.company)}`} aria-hidden="true">
          {job.company.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-ink-sub">{job.company}</p>
          <h2 className="mt-0.5 text-[17px] leading-[1.45] font-bold">
            <Link to={`/jobs/${encodeURIComponent(job.jobId)}`} className="hover:text-primary">
              {job.title}
            </Link>
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-muted">
            <DdayBadge deadline={job.deadline} />
            <span>{job.deadline ? `${job.deadline} 마감` : '상시 채용'}</span>
            {meta && <span className="before:mr-2 before:content-['·']">{meta}</span>}
            {/* 공고에는 항상 출처와 원문 링크 */}
            <span className="before:mr-2 before:content-['·']">
              출처 {job.source || '알 수 없음'}
              {job.sourceUrl && (
                <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer" className="ml-1.5 inline-flex items-center gap-0.5 text-ink-sub underline underline-offset-2 hover:text-ink">
                  원문
                  <Icon name="external" size={13} />
                  <span className="sr-only">(새 창)</span>
                </a>
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <label htmlFor={statusId} className="sr-only">
          {job.title} 지원 상태
        </label>
        <select
          id={statusId}
          value={job.status}
          onChange={(e) => onStatus(e.target.value as InterestStatus)}
          className={`h-11 rounded-control border px-3 text-[14px] font-medium ${
            job.status === 'APPLIED' ? 'border-line bg-fill text-ink-sub' : job.status === 'PREPARING' ? 'border-primary bg-primary-soft text-primary-strong' : 'border-line bg-white text-ink'
          }`}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {INTEREST_STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <Link
          to={`/resumes/tailor?jobId=${encodeURIComponent(job.jobId)}`}
          className="flex h-11 items-center rounded-control border border-line px-3.5 text-[14px] font-medium text-ink-700 hover:border-line-strong"
        >
          이력서 맞춤 수정
        </Link>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${job.title} 관심 공고에서 빼기`}
          className="flex size-11 items-center justify-center rounded-control text-ink-faint hover:bg-fill hover:text-ink"
        >
          <Icon name="trash" size={20} />
        </button>
      </div>
    </article>
  )
}
