import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Link, useParams } from 'react-router-dom'
import { getJobDetail } from '../api/jobs'
import DdayBadge from '../components/DdayBadge'
import Icon from '../components/Icon'
import SkillTag from '../components/SkillTag'
import { EmptyView, ErrorView } from '../components/StateViews'
import { useSaveJob } from '../hooks/useSaveJob'
import type { JobDetail } from '../types/job'
import { tintFor } from '../utils/tint'

// 4. 공고 상세 (F-02 공고 분석, F-03 적합도)
export default function JobDetailPage() {
  const { id = '' } = useParams()
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['job', id],
    queryFn: () => getJobDetail(id),
    enabled: id !== '',
    // 없는 공고(404)는 다시 시도해도 같으니 바로 "찾을 수 없음"을 보여 줍니다.
    retry: (count, err) => !(isAxiosError(err) && err.response?.status === 404) && count < 2,
  })

  return (
    <div>
      <Link
        to="/jobs"
        className="-ml-2 mb-5 inline-flex h-11 items-center gap-1.5 rounded-control px-2 text-[15px] text-ink-sub hover:text-ink"
      >
        <Icon name="arrowLeft" size={18} />
        맞춤 공고로 돌아가기
      </Link>

      {isError ? (
        isAxiosError(error) && error.response?.status === 404 ? (
          <EmptyView message="공고를 찾을 수 없어요. 마감되어 내려간 공고일 수 있어요." />
        ) : (
          <ErrorView message="공고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => refetch()} />
        )
      ) : isPending ? (
        <DetailSkeleton />
      ) : (
        <DetailView job={data} />
      )}
    </div>
  )
}

function DetailView({ job }: { job: JobDetail }) {
  const meta = [job.location, job.career, job.jobType, job.education, job.salary].filter(Boolean)

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="flex flex-col gap-6">
        <header className="rounded-panel border border-line bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span
              className={`flex size-12 shrink-0 items-center justify-center rounded-control text-lg font-bold ${tintFor(job.company)}`}
              aria-hidden="true"
            >
              {job.company.slice(0, 1)}
            </span>
            <span className="text-[15px] text-ink-sub">{job.company}</span>
          </div>
          <h1 className="mt-4 text-[26px] leading-[1.4] font-bold">{job.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[15px] text-ink-sub">
            <DdayBadge deadline={job.deadline} />
            <span>{job.deadline ? `${job.deadline} 마감` : '상시 채용'}</span>
            {meta.map((m) => (
              <span key={m} className="before:mr-2 before:text-line-strong before:content-['·']">
                {m}
              </span>
            ))}
          </div>
          {/* 공고에는 항상 출처를 표시합니다 */}
          <p className="mt-5 border-t border-fill pt-4 text-[13px] text-ink-muted">
            출처 {job.source || '알 수 없음'}
            {job.postedAt && ` · 등록 ${job.postedAt}`}
            {job.collectedAt && ` · ${job.collectedAt} 확인`}
          </p>
        </header>

        {job.requirements.length > 0 && <ListSection title="자격 요건" items={job.requirements} />}
        {job.preferred.length > 0 && <ListSection title="우대 사항" items={job.preferred} />}

        <section className="rounded-panel border border-line bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold">공고 내용</h2>
          {job.description ? (
            <p className="mt-4 text-[15px] leading-[1.8] whitespace-pre-line text-ink-700">{job.description}</p>
          ) : (
            <p className="mt-4 text-[15px] text-ink-muted">
              이 출처는 공고 목록만 모아 와서 본문이 없어요. 자세한 내용은 원문 공고에서 확인해 주세요.
            </p>
          )}
          {job.skills.length > 0 && (
            <>
              <h3 className="mt-6 text-[15px] font-bold">공고의 기술 스택</h3>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {job.skills.map((s) => (
                  <li key={s} className="rounded-full bg-fill px-2.5 py-1 text-[13px] text-ink-sub">
                    {s}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      {/* 모바일에서는 적합도를 맨 위에, 넓은 화면에서는 오른쪽에 고정 */}
      <aside className="order-first flex flex-col gap-4 rounded-panel border border-line bg-white p-6 lg:sticky lg:top-6 lg:order-none">
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="text-[15px] font-bold">내 적합도</h2>
            {job.fitScore === null ? (
              <span className="text-[26px] font-bold text-ink-faint">-</span>
            ) : (
              <span className="text-[26px] font-bold text-primary">{job.fitScore}점</span>
            )}
          </div>
          <div
            className="h-2 rounded-full bg-fill"
            role="progressbar"
            aria-label="적합도"
            aria-valuenow={job.fitScore ?? undefined}
            aria-valuetext={job.fitScore === null ? '적합도 없음' : undefined}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-2 rounded-full bg-primary" style={{ width: `${job.fitScore ?? 0}%` }} />
          </div>
          {job.fitScore === null && (
            <p className="mt-3 text-[13px] leading-[1.6] text-ink-muted">
              마감된 공고처럼 추천 범위 밖에 있는 공고라 적합도를 계산하지 않았어요.
            </p>
          )}
        </div>
        {/* 적합도가 없으면 기술 비교도 빈 배열로 와서, "겹치는 기술이 없어요"로 오해하지 않게 숨깁니다 */}
        {job.fitScore !== null && (
          <>
            <SkillGroup title="갖춘 기술" empty="겹치는 기술이 아직 없어요." skills={job.matchedSkills} matched />
            <SkillGroup title="더 준비할 기술" empty="부족한 기술이 없어요." skills={job.missingSkills} matched={false} />
          </>
        )}
        {job.sourceUrl ? (
          <a
            href={job.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex h-12 items-center justify-center gap-2 rounded-control bg-primary text-[15px] font-bold text-white hover:bg-primary-strong"
          >
            {job.source ? `${job.source}에서 원문 보기` : '원문 공고 보기'}
            <Icon name="external" size={18} />
            <span className="sr-only">(새 창)</span>
          </a>
        ) : (
          <p className="mt-2 text-[13px] text-ink-muted">원문 링크가 없는 공고예요.</p>
        )}
        <JobActions job={job} />
      </aside>
    </div>
  )
}

// 이 공고로 할 수 있는 일: 관심 공고 저장, 이력서 맞춤 수정, 포트폴리오 피드백
function JobActions({ job }: { job: JobDetail }) {
  const { saved, toggle, pending, failed } = useSaveJob(job.id, job.saved)
  const encoded = encodeURIComponent(job.id)
  const linkClass = 'flex h-11 items-center justify-center rounded-control border border-line text-[14px] font-medium text-ink-700 hover:border-line-strong'

  return (
    <div className="flex flex-col gap-2 border-t border-fill pt-4">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={saved}
        aria-busy={pending || undefined}
        className={`flex h-11 items-center justify-center gap-1.5 rounded-control border text-[14px] font-medium ${saved ? 'border-primary bg-primary-soft text-primary-strong' : 'border-line text-ink-700 hover:border-line-strong'}`}
      >
        <Icon name="bookmark" size={18} filled={saved} />
        {saved ? '관심 공고에 저장됨' : '관심 공고에 저장'}
      </button>
      {failed && (
        <p role="alert" className="text-[13px] text-urgent">
          관심 공고를 바꾸지 못했어요. 다시 눌러 주세요.
        </p>
      )}
      <Link to={`/resumes/tailor?jobId=${encoded}`} className={linkClass}>
        이 공고에 맞춰 이력서 고치기
      </Link>
      <Link to={`/portfolio?jobId=${encoded}`} className={linkClass}>
        이 공고 기준 포트폴리오 피드백
      </Link>
    </div>
  )
}

function ListSection({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-panel border border-line bg-white p-6 sm:p-8">
      <h2 className="text-lg font-bold">{title}</h2>
      <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-[15px] leading-[1.7] text-ink-700 marker:text-ink-faint">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

interface SkillGroupProps {
  title: string
  empty: string
  skills: string[]
  matched: boolean
}

function SkillGroup(props: SkillGroupProps) {
  return (
    <div>
      <h3 className="mb-2 text-[13px] font-medium text-ink-sub">{props.title}</h3>
      {props.skills.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {props.skills.map((s) => (
            <SkillTag key={s} name={s} matched={props.matched} />
          ))}
        </div>
      ) : (
        <p className="text-[13px] text-ink-muted">{props.empty}</p>
      )}
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div
      className="grid animate-pulse gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
      aria-busy="true"
      aria-label="공고를 불러오는 중"
    >
      <div className="flex flex-col gap-4 rounded-panel border border-line p-8">
        <div className="size-12 rounded-control bg-fill" />
        <div className="h-7 w-3/4 rounded bg-fill" />
        <div className="h-4 w-1/2 rounded bg-fill" />
        <div className="mt-6 h-4 w-full rounded bg-fill" />
        <div className="h-4 w-5/6 rounded bg-fill" />
      </div>
      <div className="flex flex-col gap-4 rounded-panel border border-line p-6">
        <div className="h-8 w-1/2 rounded bg-fill" />
        <div className="h-2 w-full rounded-full bg-fill" />
        <div className="h-12 w-full rounded-control bg-fill" />
      </div>
    </div>
  )
}
