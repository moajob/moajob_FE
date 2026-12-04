// 서버 응답(dto.ts) → 화면용 데이터(src/types/)로 바꾸는 함수 모음입니다.
// 백엔드의 필드 이름·형식이 바뀌어도 여기서 맞춰 주면 화면 코드는 고칠 필요가 없습니다.
import type { DashboardResponse, TargetCompany } from '../types/dashboard'
import type { JobDetail, JobSummary, RecommendationResponse } from '../types/job'
import type { DashboardDto, JobDetailDto, JobDto, RecommendationDto, TargetCompanyDto } from './dto'

// '2026-12-05', '2026-12-05T23:59:00', '2026-12-05 23:59' → '2026-12-05'
// 알아볼 수 없는 값이면 null(상시 채용)로 둡니다.
function toDate(value: string | null | undefined): string | null {
  const match = value?.match(/^\d{4}-\d{2}-\d{2}/)
  return match ? match[0] : null
}

// 적합도는 0~100 정수로 맞춥니다 (0.92처럼 0~1 비율로 와도 처리)
function toPercent(value: number): number {
  const n = value > 0 && value <= 1 ? value * 100 : value
  return Math.min(100, Math.max(0, Math.round(n)))
}

export function toJobSummary(dto: JobDto): JobSummary {
  return {
    id: String(dto.id),
    company: dto.company,
    title: dto.title,
    fitScore: toPercent(dto.fitScore),
    matchedSkills: dto.matchedSkills ?? [],
    missingSkills: dto.missingSkills ?? [],
    location: dto.location ?? '',
    career: dto.career ?? '',
    deadline: toDate(dto.deadline),
    source: dto.source ?? '',
    sourceUrl: dto.sourceUrl ?? null,
    saved: dto.saved ?? false,
  }
}

// 원문 링크는 http(s) 주소만 씁니다 (javascript: 같은 주소가 섞여 와도 막기 위해)
function toSafeUrl(value: string | null | undefined): string | null {
  return value && /^https?:\/\//i.test(value) ? value : null
}

export function toJobDetail(dto: JobDetailDto): JobDetail {
  const summary = toJobSummary(dto)
  return {
    ...summary,
    sourceUrl: toSafeUrl(summary.sourceUrl),
    employmentType: dto.employmentType ?? '',
    description: dto.description?.trim() ?? '',
    requirements: dto.requirements ?? [],
    preferred: dto.preferred ?? [],
    techStack: dto.techStack ?? [...summary.matchedSkills, ...summary.missingSkills],
    fitReason: dto.fitReason?.trim() ?? '',
    collectedAt: toDate(dto.collectedAt),
  }
}

export function toRecommendations(dto: RecommendationDto): RecommendationResponse {
  return {
    baseDate: toDate(dto.baseDate) ?? dto.baseDate,
    jobs: dto.jobs.map(toJobSummary),
  }
}

function toTargetCompany(dto: TargetCompanyDto): TargetCompany {
  return {
    id: String(dto.id),
    name: dto.name,
    newPostings: dto.newPostings ?? 0,
    readiness: toPercent(dto.readiness ?? 0),
  }
}

export function toDashboard(dto: DashboardDto): DashboardResponse {
  return {
    userName: dto.userName,
    newJobCount: dto.newJobCount ?? 0,
    todayJobs: (dto.todayJobs ?? []).map(toJobSummary),
    closingJobs: (dto.closingJobs ?? []).map(toJobSummary),
    targetCompanies: (dto.targetCompanies ?? []).map(toTargetCompany),
  }
}
