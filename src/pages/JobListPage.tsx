import { useQuery } from '@tanstack/react-query'
import { getRecommendations } from '../api/jobs'
import JobCard from '../components/JobCard'
import JobGrid from '../components/JobGrid'
import { EmptyView, ErrorView, JobCardSkeleton } from '../components/StateViews'

// 3. 맞춤 공고 목록
export default function JobListPage() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['recommendations'],
    queryFn: getRecommendations,
  })

  return (
    <div>
      <h1 className="text-[28px] font-bold">맞춤 공고</h1>
      <p className="mt-1.5 mb-8 text-[15px] text-ink-sub">
        {data ? `${data.baseDate} 기준 · 적합도 높은 순` : '내 정보와 공고를 비교해 적합도 순으로 보여 드려요'}
      </p>

      {isError ? (
        <ErrorView message="공고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => refetch()} />
      ) : data && data.jobs.length === 0 ? (
        <EmptyView message="아직 추천할 공고가 없어요. 내 정보에 기술 스택을 등록해 주세요." />
      ) : (
        <JobGrid>
          {isPending
            ? Array.from({ length: 8 }, (_, i) => <JobCardSkeleton key={i} />)
            : data.jobs.map((job) => <JobCard key={job.id} job={job} />)}
        </JobGrid>
      )}
    </div>
  )
}
