import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getApiError } from '../api/errors'
import { getTailoring } from '../api/resumes'
import BackLink from '../components/BackLink'
import Icon from '../components/Icon'
import { BulletList, Panel } from '../components/Panel'
import SkillTag from '../components/SkillTag'
import { EmptyView, ErrorView } from '../components/StateViews'
import type { Tailoring } from '../types/resume'

// 5. 이력서 수정 결과 (F-04)
export default function TailoringResultPage() {
  const { id = '' } = useParams()
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['tailoring', id],
    queryFn: () => getTailoring(id),
    retry: (count, err) => getApiError(err)?.status !== 404 && count < 2,
  })

  return (
    <div className="mx-auto max-w-[860px]">
      <BackLink to="/resumes/tailor" label="이력서 맞춤 수정으로" />
      {isError ? (
        getApiError(error)?.status === 404 ? (
          <EmptyView message="이력서 수정 기록을 찾을 수 없어요." />
        ) : (
          <ErrorView message="결과를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => refetch()} />
        )
      ) : isPending ? (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="결과를 불러오는 중">
          <div className="h-10 w-2/3 animate-pulse rounded bg-fill" />
          <div className="h-[420px] animate-pulse rounded-panel bg-fill" />
        </div>
      ) : (
        <Result result={data} />
      )}
    </div>
  )
}

function Result({ result }: { result: Tailoring }) {
  const [copyState, setCopyState] = useState<string | null>(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(result.tailoredResume)
      setCopyState('복사했어요.')
    } catch {
      setCopyState('복사하지 못했어요. 글을 직접 선택해 복사해 주세요.')
    }
  }

  function download() {
    const blob = new Blob([result.tailoredResume], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `이력서_${result.company}_${result.jobTitle}.md`.replace(/[\\/:*?"<>|]/g, '_')
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-[15px] text-ink-sub">{result.company}</p>
        <h1 className="mt-1 text-[26px] leading-[1.4] font-bold">{result.jobTitle} 맞춤 이력서</h1>
        <p className="mt-2 text-[13px] text-ink-muted">
          {result.createdAt} 만듦 ·{' '}
          <Link to={`/jobs/${encodeURIComponent(result.jobId)}`} className="underline underline-offset-2 hover:text-ink">
            공고 보기
          </Link>
        </p>
      </header>

      {/* F-04 제약: 사용자가 등록하지 않은 기술이 결과에 들어갔으면 꼭 알립니다 */}
      {result.unverifiedSkills.length > 0 && (
        <section aria-labelledby="unverified" className="rounded-panel border-2 border-urgent bg-urgent-soft p-6">
          <h2 id="unverified" className="flex items-center gap-2 text-[17px] font-bold text-urgent">
            <Icon name="alert" size={20} />
            확인이 필요한 기술이 있어요
          </h2>
          <p className="mt-2 text-[15px] leading-[1.7] text-ink-700">
            이력서와 내 정보에 없던 기술이 결과에 들어갔어요. 실제로 써 본 기술이 아니라면 제출하기 전에 꼭 지워 주세요.
          </p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {result.unverifiedSkills.map((s) => (
              <li key={s} className="rounded-full border border-urgent bg-white px-3 py-1 text-[14px] font-medium text-urgent">
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}

      <Panel
        title="고친 이력서"
        action={
          <div className="flex gap-2">
            <button type="button" onClick={copy} className="flex h-11 items-center gap-1.5 rounded-control border border-line px-3.5 text-[14px] font-medium text-ink-700 hover:border-line-strong">
              <Icon name="copy" size={18} />
              복사
            </button>
            <button type="button" onClick={download} className="flex h-11 items-center gap-1.5 rounded-control border border-line px-3.5 text-[14px] font-medium text-ink-700 hover:border-line-strong">
              <Icon name="download" size={18} />
              .md로 받기
            </button>
          </div>
        }
      >
        {copyState && (
          <p role="status" className="mb-3 text-[14px] text-ink-sub">
            {copyState}
          </p>
        )}
        {/* 마크다운을 그대로 보여 줍니다 (마크다운 표시 라이브러리는 아직 쓰지 않음) */}
        <pre className="max-h-[560px] overflow-auto rounded-control border border-line bg-surface p-5 font-sans text-[15px] leading-[1.8] whitespace-pre-wrap text-ink">
          {result.tailoredResume}
        </pre>
      </Panel>

      <Panel title="고친 부분" description="원래 문장과 고친 문장, 고친 이유예요.">
        {result.changes.length === 0 ? (
          <p className="text-[14px] text-ink-muted">고친 문장이 없어요.</p>
        ) : (
          <ol className="flex flex-col gap-5">
            {result.changes.map((c, i) => (
              <li key={i} className="flex flex-col gap-2 border-b border-fill pb-5 last:border-0 last:pb-0">
                {c.section && <p className="text-[13px] font-bold text-ink-sub">{c.section}</p>}
                <p className="text-[15px] leading-[1.7] text-ink-muted">
                  <span className="mr-2 rounded-badge bg-fill px-2 py-0.5 text-[13px] font-medium text-ink-sub">원래</span>
                  {c.before}
                </p>
                <p className="text-[15px] leading-[1.7] text-ink">
                  <span className="mr-2 rounded-badge bg-primary-soft px-2 py-0.5 text-[13px] font-medium text-primary-strong">고침</span>
                  {c.after}
                </p>
                {c.reason && <p className="text-[14px] text-ink-sub">이유: {c.reason}</p>}
              </li>
            ))}
          </ol>
        )}
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="강조한 기술">
          {result.emphasizedSkills.length === 0 ? (
            <p className="text-[14px] text-ink-muted">강조한 기술이 없어요.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {result.emphasizedSkills.map((s) => (
                <SkillTag key={s} name={s} matched />
              ))}
            </div>
          )}
        </Panel>
        <Panel title="이력서에 없는 공고 요구 사항" description="실제 경험이 있다면 직접 더하고, 없다면 준비할 거리로 삼으세요.">
          <BulletList items={result.missingRequirements} empty="공고 요구 사항을 모두 담았어요." />
        </Panel>
      </div>
    </div>
  )
}
