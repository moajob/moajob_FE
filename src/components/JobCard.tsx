import { Link } from 'react-router-dom'
import { useSaveJob } from '../hooks/useSaveJob'
import type { JobSummary } from '../types/job'
import { tintFor } from '../utils/tint'
import DdayBadge from './DdayBadge'
import Icon from './Icon'
import SkillTag from './SkillTag'

// 공고 카드: 회사, 직무, 적합도, 일치·부족 기술, 근무지·경력, D-day
export default function JobCard({ job }: { job: JobSummary }) {
  const { saved, toggle, pending, failed } = useSaveJob(job.id, job.saved)

  return (
    <article className="relative flex flex-col gap-3.5 rounded-card border border-line bg-white p-5 transition-shadow hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
      <div className="flex items-center gap-2.5">
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-[10px] text-base font-bold ${tintFor(job.company)}`}
          aria-hidden="true"
        >
          {job.company.slice(0, 1)}
        </span>
        <span className="flex-1 truncate text-sm text-ink-sub">{job.company}</span>
        <button
          type="button"
          onClick={toggle}
          // 이름은 그대로 두고 눌림 상태(aria-pressed)로 저장 여부를 알립니다
          aria-pressed={saved}
          aria-label={`${job.title} 관심 공고에 저장`}
          aria-busy={pending || undefined}
          className={`relative z-10 -my-2.5 -mr-2.5 flex size-11 items-center justify-center rounded-control ${saved ? 'text-primary' : 'text-ink-faint hover:text-ink-sub'}`}
        >
          <Icon name="bookmark" size={20} filled={saved} />
        </button>
      </div>

      <h3 className="line-clamp-2 min-h-[50px] text-[17px] leading-[1.45] font-bold">
        {/* 카드 전체를 누르면 상세로 이동 (after로 클릭 영역을 카드 전체로 넓힘).
            실제 id에는 '#'이 들어가서(예: jumpit#55644284) 주소에 넣을 때 인코딩합니다. */}
        <Link to={`/jobs/${encodeURIComponent(job.id)}`} className="after:absolute after:inset-0 after:rounded-card">
          {job.title}
        </Link>
      </h3>

      <div>
        <div className="mb-1.5 flex justify-between text-[13px]">
          <span className="text-ink-sub">적합도</span>
          <span className="font-bold text-primary">{job.fitScore}점</span>
        </div>
        <div
          className="h-1.5 rounded-full bg-fill"
          role="progressbar"
          aria-label="적합도"
          aria-valuenow={job.fitScore}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="h-1.5 rounded-full bg-primary" style={{ width: `${job.fitScore}%` }} />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {job.matchedSkills.map((s) => (
          <SkillTag key={`m-${s}`} name={s} matched />
        ))}
        {job.missingSkills.map((s) => (
          <SkillTag key={`x-${s}`} name={s} matched={false} />
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-fill pt-3 text-[13px] text-ink-muted">
        <span className="truncate">
          {job.location} · {job.career}
        </span>
        <DdayBadge deadline={job.deadline} />
      </div>
      {failed && (
        <p role="alert" className="-mt-1 text-[13px] text-urgent">
          관심 공고를 바꾸지 못했어요. 다시 눌러 주세요.
        </p>
      )}
    </article>
  )
}
