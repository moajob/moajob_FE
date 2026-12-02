import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getDashboard } from '../api/dashboard'
import CompanyCard from '../components/CompanyCard'
import Icon from '../components/Icon'
import JobCard from '../components/JobCard'
import JobGrid from '../components/JobGrid'
import QuickMenu from '../components/QuickMenu'
import SectionHeader from '../components/SectionHeader'
import { EmptyView, ErrorView, JobCardSkeleton } from '../components/StateViews'
import type { JobSummary } from '../types/job'
import { getDday } from '../utils/dday'

const dateLabel = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' })

// 10. 메인 대시보드
export default function DashboardPage() {
  // 날짜는 화면을 처음 그릴 때 한 번만 계산합니다
  const [todayLabel] = useState(() => dateLabel.format(new Date()))
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
  })

  const urgentCount = data?.closingJobs.filter((j) => getDday(j.deadline).urgent).length ?? 0

  return (
    <div>
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1.5 text-[15px] text-ink-sub">{todayLabel}</p>
          {data ? (
            <h1 className="text-2xl leading-[1.35] font-bold md:text-[28px]">
              {data.userName}님께 맞는 새 공고가 <span className="text-primary">{data.newJobCount}건</span> 도착했어요
            </h1>
          ) : (
            <h1 className="text-2xl leading-[1.35] font-bold md:text-[28px]">오늘의 맞춤 공고를 준비하고 있어요</h1>
          )}
        </div>
        {urgentCount > 0 && (
          <Link
            to="/saved"
            className="flex items-center gap-2.5 rounded-control bg-urgent-soft px-[18px] py-3 text-[15px] font-medium text-urgent hover:brightness-[0.98]"
          >
            <Icon name="clock" size={18} />
            마감 임박 공고 {urgentCount}건 · 이력서 맞춤 수정하기
            <Icon name="arrowRight" size={16} />
          </Link>
        )}
      </section>

      <div className="mt-10">
        <QuickMenu />
      </div>

      {isError ? (
        <div className="mt-14">
          <ErrorView message="공고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => refetch()} />
        </div>
      ) : (
        <>
          <JobSection
            id="today"
            title="오늘의 맞춤 공고"
            description="내 기술 스택과 희망 조건에 가장 잘 맞는 순서예요"
            jobs={data?.todayJobs}
            loading={isPending}
            empty="아직 추천할 공고가 없어요. 내 정보에 기술 스택을 등록하면 추천이 시작돼요."
          />
          <JobSection
            id="closing"
            title="마감 임박 공고"
            description="관심 공고와 맞춤 공고 중 곧 마감되는 공고예요"
            jobs={data?.closingJobs}
            loading={isPending}
            moreTo="/saved"
            empty="마감이 가까운 공고가 없어요."
          />

          <section className="mt-14" aria-labelledby="companies">
            <SectionHeader
              id="companies"
              title="희망 기업 소식"
              description="등록한 희망 기업의 새 공고와 준비 현황이에요"
              moreTo="/companies"
              moreLabel="희망 기업 관리"
            />
            {data && data.targetCompanies.length === 0 ? (
              <EmptyView message="희망 기업을 등록하면 새 공고와 준비 방향을 알려 드려요." />
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
                {data
                  ? data.targetCompanies.map((c, i) => <CompanyCard key={c.id} company={c} index={i} />)
                  : Array.from({ length: 4 }, (_, i) => (
                      <div key={i} className="h-[132px] animate-pulse rounded-panel bg-fill" aria-hidden="true" />
                    ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

interface JobSectionProps {
  id: string
  title: string
  description: string
  jobs?: JobSummary[]
  loading: boolean
  empty: string
  moreTo?: string
}

function JobSection({ id, title, description, jobs, loading, empty, moreTo = '/jobs' }: JobSectionProps) {
  return (
    <section className="mt-14" aria-labelledby={id} aria-busy={loading}>
      <SectionHeader id={id} title={title} description={description} moreTo={moreTo} />
      {jobs && jobs.length === 0 ? (
        <EmptyView message={empty} />
      ) : (
        <JobGrid>
          {jobs
            ? jobs.map((job) => <JobCard key={job.id} job={job} />)
            : Array.from({ length: 4 }, (_, i) => <JobCardSkeleton key={i} />)}
        </JobGrid>
      )}
    </section>
  )
}
