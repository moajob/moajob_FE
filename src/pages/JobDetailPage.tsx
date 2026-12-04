import { useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Link, useParams } from 'react-router-dom'
import { getJobDetail } from '../api/jobs'
import DdayBadge from '../components/DdayBadge'
import Icon from '../components/Icon'
import SkillTag from '../components/SkillTag'
import { EmptyView, ErrorView } from '../components/StateViews'
import type { JobDetail } from '../types/job'
import { tintFor } from '../utils/tint'

// 4. 공고 상세 (F-02 공고 분석, F-03 적합도)
export default function JobDetailPage() {
  const { id = '' } = useParams()
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['job', id],
    queryFn: () => getJobDetail(id),
    enabled: id !== '',
    retry: (count, err) => !(isAxiosError(err) && err.response?.status === 404) && count < 2,
  })

  const notFound = isError && isAxiosError(error) && error.response?.status === 404

  return (
    <div>
      <Link
        to="/jobs"
        className="mb-6 inline-flex h-11 items-center gap-1.5 rounded-control pr-3 text-[15px] font-medium text-ink-sub hover:text-ink"
      >
        <Icon name="arrowLeft" size={18} />
        맞춤 공고로 돌아가기
      </Link>

      {notFound ? (
        <EmptyView message="공고를 찾을 수 없어요. 마감되었거나 삭제된 공고일 수 있어요." />
      ) : isError ? (
        <ErrorView message="공고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => refetch()} />
      ) : isPending ? (
        <DetailSkeleton />
      ) : (
        <DetailView job={data} />
      )}
    </div>
  )
}

function DetailView({ job }: { job: JobDetail }) {
  // TODO: 관심 공고 저장 API(A13)가 생기면 useMutation으로 바꾸기
  const [saved, setSaved] = useState(job.saved)
  const meta = [job.location, job.career, job.employmentType].filter(Boolean)

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <article className="min-w-0">
        <header className="border-b border-line pb-7">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-[10px] text-lg font-bold ${tintFor(job.company)}`}
              aria-hidden="true"
            >
              {job.company.slice(0, 1)}
            </span>
            <span className="text-[15px] font-medium text-ink-sub">{job.company}</span>
          </div>
          <h1 className="mt-4 text-[26px] leading-[1.4] font-bold md:text-[28px]">{job.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] text-ink-muted">
            {meta.length > 0 && <span>{meta.join(' · ')}</span>}
            <DdayBadge deadline={job.deadline} />
            {job.deadline && <span className="text-[13px]">마감 {job.deadline}</span>}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {job.sourceUrl ? (
              <a
                href={job.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-control bg-primary px-5 text-[15px] font-bold text-white hover:bg-primary-strong"
              >
                원문 공고 보기
                <Icon name="external" size={18} />
                <span className="sr-only">(새 창)</span>
              </a>
            ) : (
              <span className="inline-flex h-12 items-center rounded-control bg-fill px-5 text-[15px] text-ink-muted">
                원문 링크 없음
              </span>
            )}
            <button
              type="button"
              onClick={() => setSaved((v) => !v)}
              aria-pressed={saved}
              className={`inline-flex h-12 items-center gap-2 rounded-control border px-5 text-[15px] font-medium ${
                saved ? 'border-primary text-primary' : 'border-line text-ink-700 hover:border-line-strong'
              }`}
            >
              <Icon name="bookmark" size={18} filled={saved} />
              {saved ? '관심 공고에 저장됨' : '관심 공고에 저장'}
            </button>
          </div>
        </header>

        <Section title="주요 업무">
          {job.description ? (
            <p className="text-[15px] leading-[1.8] whitespace-pre-line text-ink-700">{job.description}</p>
          ) : (
            <Missing />
          )}
        </Section>
        <Section title="자격 요건">
          <BulletList items={job.requirements} />
        </Section>
        <Section title="우대 사항">
          <BulletList items={job.preferred} />
        </Section>
        <Section title="기술 스택">
          {job.techStack.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5">
              {job.techStack.map((s) => (
                <li key={s} className="rounded-full bg-fill px-3 py-1 text-[13px] font-medium text-ink-700">
                  {s}
                </li>
              ))}
            </ul>
          ) : (
            <Missing />
          )}
        </Section>

        <p className="mt-8 border-t border-line pt-5 text-[13px] text-ink-muted">
          출처: {job.source || '알 수 없음'}
          {job.collectedAt && ` · ${job.collectedAt} 수집`} · 정확한 내용은 원문 공고에서 확인해 주세요.
        </p>
      </article>

      <aside aria-label="나와의 적합도" className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-panel border border-line p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[17px] font-bold">나와의 적합도</h2>
            <span className="text-[28px] font-bold text-primary">
              {job.fitScore}
              <span className="text-[15px]">점</span>
            </span>
          </div>
          <div
            className="mt-3 h-2 rounded-full bg-fill"
            role="progressbar"
            aria-label="적합도"
            aria-valuenow={job.fitScore}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-2 rounded-full bg-primary" style={{ width: `${job.fitScore}%` }} />
          </div>
          {job.fitReason && <p className="mt-4 text-[15px] leading-[1.7] text-ink-sub">{job.fitReason}</p>}

          <h3 className="mt-6 mb-2 text-[15px] font-bold">갖춘 기술 {job.matchedSkills.length}개</h3>
          {job.matchedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {job.matchedSkills.map((s) => (
                <SkillTag key={s} name={s} matched />
              ))}
            </div>
          ) : (
            <p className="text-[13px] text-ink-muted">일치하는 기술이 아직 없어요.</p>
          )}

          <h3 className="mt-5 mb-2 text-[15px] font-bold">부족한 기술 {job.missingSkills.length}개</h3>
          {job.missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {job.missingSkills.map((s) => (
                <SkillTag key={s} name={s} matched={false} />
              ))}
            </div>
          ) : (
            <p className="text-[13px] text-ink-muted">공고의 기술을 모두 갖췄어요.</p>
          )}

          <Link
            to="/profile"
            className="mt-6 flex h-11 items-center justify-center rounded-control bg-fill text-[15px] font-medium text-ink-700 hover:bg-line-soft"
          >
            내 기술 스택 수정하기
          </Link>
        </div>
      </aside>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-[19px] font-bold">{title}</h2>
      {children}
    </section>
  )
}

function BulletList({ items }: { items: string[] }) {
  if (items.length === 0) return <Missing />
  return (
    <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-[1.7] text-ink-700 marker:text-ink-faint">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function Missing() {
  return <p className="text-[15px] text-ink-muted">원문 공고에서 확인해 주세요.</p>
}

function DetailSkeleton() {
  return (
    <div className="grid animate-pulse gap-8 lg:grid-cols-[minmax(0,1fr)_340px]" aria-busy="true">
      <span className="sr-only">공고를 불러오는 중이에요</span>
      <div className="flex flex-col gap-4" aria-hidden="true">
        <div className="flex items-center gap-2.5">
          <div className="size-11 rounded-[10px] bg-fill" />
          <div className="h-4 w-28 rounded bg-fill" />
        </div>
        <div className="h-8 w-3/4 rounded bg-fill" />
        <div className="h-4 w-1/2 rounded bg-fill" />
        <div className="h-12 w-60 rounded-control bg-fill" />
        <div className="mt-6 h-5 w-24 rounded bg-fill" />
        <div className="h-4 w-full rounded bg-fill" />
        <div className="h-4 w-5/6 rounded bg-fill" />
      </div>
      <div className="h-80 rounded-panel bg-fill" aria-hidden="true" />
    </div>
  )
}
