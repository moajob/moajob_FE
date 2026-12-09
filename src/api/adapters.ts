// 서버 응답(dto.ts) → 화면용 데이터(src/types/)로 바꾸는 함수 모음입니다.
// 백엔드의 필드 이름·형식이 바뀌어도 여기서 맞춰 주면 화면 코드는 고칠 필요가 없습니다.
import type { LoginResult, User } from '../types/auth'
import type { DashboardResponse, TargetCompany } from '../types/dashboard'
import type { JobDetail, JobSummary, RecommendationResponse } from '../types/job'
import type { CompanyPlan, CompanyPlanSummary, CompanyReadiness, TopSkill } from '../types/company'
import type { SavedJob } from '../types/interest'
import type { NotificationSettings } from '../types/notification'
import type { PortfolioReview, PortfolioReviewSummary } from '../types/portfolio'
import type { Profile, UploadedDocument } from '../types/profile'
import type { Tailoring, TailoringSummary } from '../types/resume'
import type {
  CompanyPlanDto,
  CompanyPlanSummaryDto,
  CompanyReadinessDto,
  InterestDto,
  NotificationSettingsDto,
  PortfolioReviewDto,
  PortfolioReviewSummaryDto,
  ReviewScoreDto,
  TailoringDto,
  TailoringSummaryDto,
  TopSkillDto,
  DashboardDto,
  DocumentDto,
  ProfileDto,
  JobDetailDto,
  JobDto,
  LoginResponseDto,
  RecommendationDto,
  TargetCompanyDto,
  UserDto,
} from './dto'

// en-CA 형식이 YYYY-MM-DD라서 씁니다.
const KOREA_DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

// 서버 날짜 → 한국 날짜 'YYYY-MM-DD'
// - '2026-12-13T15:00:00Z'처럼 시간대가 붙은 시각은 한국 시간으로 바꿔서 날짜를 냅니다 (→ '2026-12-14').
//   앞 10자만 자르면 한국 자정 전후 공고의 D-day가 하루 틀립니다.
// - '2026-12-05', '2026-12-05T23:59:00'처럼 시간대가 없으면 앞의 날짜만 씁니다.
// 알아볼 수 없는 값이면 null(상시 채용)로 둡니다.
function toDate(value: string | null | undefined): string | null {
  if (!value) return null
  if (/T.*(Z|[+-]\d{2}:?\d{2})$/i.test(value)) {
    const time = new Date(value)
    if (!Number.isNaN(time.getTime())) return KOREA_DATE.format(time)
  }
  const match = value.match(/^\d{4}-\d{2}-\d{2}/)
  return match ? match[0] : null
}

// 적합도·준비도는 0~100 정수로 맞춥니다.
// 백엔드 문서상 0~100으로 오므로 0~1 비율로 바꾸지 않습니다 (예전처럼 바꾸면 1점이 100점이 됨).
function toPercent(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)))
}

// 목록·상세가 같이 쓰는 부분 (적합도 제외)
function toJobBase(dto: Omit<JobDto, 'fitScore'>): Omit<JobSummary, 'fitScore'> {
  return {
    id: String(dto.id),
    company: dto.company,
    title: dto.title,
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

export function toJobSummary(dto: JobDto): JobSummary {
  return { ...toJobBase(dto), fitScore: toPercent(dto.fitScore ?? 0) }
}

export function toRecommendations(dto: RecommendationDto): RecommendationResponse {
  return {
    baseDate: toDate(dto.baseDate) ?? dto.baseDate,
    jobs: (dto.jobs ?? []).map(toJobSummary),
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

export function toJobDetail(dto: JobDetailDto): JobDetail {
  return {
    ...toJobBase(dto),
    // 추천 범위 밖 공고(마감 등)는 서버가 null을 줍니다. 0점으로 바꾸지 않고 그대로 둡니다.
    fitScore: dto.fitScore == null ? null : toPercent(dto.fitScore),
    jobType: dto.jobType ?? '',
    education: dto.education ?? '',
    salary: dto.salary ?? '',
    skills: dto.skills ?? [],
    description: dto.description ?? '',
    requirements: dto.requirements ?? [],
    preferred: dto.preferred ?? [],
    postedAt: toDate(dto.postedAt),
    collectedAt: toDate(dto.collectedAt),
  }
}

const KOREA_DATE_TIME = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

// UTC 시각 → 한국 시간 'YYYY-MM-DD HH:mm'. 알아볼 수 없으면 받은 그대로
function toDateTime(value: string): string {
  const time = new Date(value)
  if (Number.isNaN(time.getTime())) return value
  const parts = Object.fromEntries(KOREA_DATE_TIME.formatToParts(time).map((p) => [p.type, p.value]))
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`
}

export function toProfile(dto: ProfileDto): Profile {
  return {
    skills: dto.skills ?? [],
    years: dto.years ?? 0,
    desiredRoles: dto.desiredRoles ?? [],
    locations: dto.locations ?? [],
  }
}

// 화면 → 서버 (PUT은 네 필드를 모두 보내야 합니다)
export function toProfileDto(profile: Profile): ProfileDto {
  return {
    skills: profile.skills,
    years: profile.years,
    desiredRoles: profile.desiredRoles,
    locations: profile.locations,
  }
}

export function toUploadedDocument(dto: DocumentDto): UploadedDocument {
  return {
    filename: dto.filename,
    text: dto.text ?? '',
    chars: dto.chars ?? 0,
    truncated: dto.truncated ?? false,
    uploadedAt: toDateTime(dto.uploadedAt),
  }
}

export function toUser(dto: UserDto): User {
  return { id: String(dto.id), nickname: dto.nickname }
}

export function toLoginResult(dto: LoginResponseDto): LoginResult {
  return { accessToken: dto.accessToken, expiresAt: dto.expiresAt }
}

// ── F-08 관심 공고 ─────────────────────────────────────────
export function toSavedJob(dto: InterestDto): SavedJob {
  return {
    jobId: dto.jobId,
    title: dto.title,
    company: dto.company,
    location: dto.location ?? '',
    career: dto.career ?? '',
    deadline: toDate(dto.deadline),
    source: dto.source ?? '',
    sourceUrl: dto.sourceUrl ?? null,
    status: dto.status,
    savedAt: toDateTime(dto.savedAt),
  }
}

// ── F-06 알림 설정 ─────────────────────────────────────────
export function toNotificationSettings(dto: NotificationSettingsDto): NotificationSettings {
  return {
    email: dto.email ?? '',
    enabled: dto.enabled ?? false,
    daysBefore: [...(dto.daysBefore ?? [])].sort((a, b) => b - a),
  }
}

export function toNotificationSettingsDto(settings: NotificationSettings): NotificationSettingsDto {
  const email = settings.email.trim()
  return { email: email || null, enabled: settings.enabled, daysBefore: settings.daysBefore }
}

// ── F-04 이력서 수정 ───────────────────────────────────────
export function toTailoring(dto: TailoringDto): Tailoring {
  return {
    id: String(dto.id),
    jobId: dto.jobId,
    jobTitle: dto.jobTitle ?? '',
    company: dto.company ?? '',
    tailoredResume: dto.tailoredResume ?? '',
    changes: (dto.changes ?? []).map((c) => ({
      section: c.section ?? '',
      before: c.before ?? '',
      after: c.after ?? '',
      reason: c.reason ?? '',
    })),
    emphasizedSkills: dto.emphasizedSkills ?? [],
    missingRequirements: dto.missingRequirements ?? [],
    unverifiedSkills: dto.unverifiedSkills ?? [],
    createdAt: toDateTime(dto.createdAt),
  }
}

export function toTailoringSummary(dto: TailoringSummaryDto): TailoringSummary {
  return {
    id: String(dto.id),
    jobId: dto.jobId,
    jobTitle: dto.jobTitle ?? '',
    company: dto.company ?? '',
    createdAt: toDateTime(dto.createdAt),
  }
}

// ── F-05 포트폴리오 피드백 ───────────────────────────────────
function toScore(dto: ReviewScoreDto | undefined) {
  return { score: Math.min(5, Math.max(1, Math.round(dto?.score ?? 1))), evidence: dto?.evidence ?? '' }
}

export function toPortfolioReview(dto: PortfolioReviewDto): PortfolioReview {
  return {
    id: String(dto.id),
    jobId: dto.jobId ?? null,
    jobTitle: dto.jobTitle ?? null,
    company: dto.company ?? null,
    source: dto.source ?? null,
    scores: {
      projectDescription: toScore(dto.scores?.projectDescription),
      techRationale: toScore(dto.scores?.techRationale),
      problemSolving: toScore(dto.scores?.problemSolving),
      documentation: toScore(dto.scores?.documentation),
    },
    averageScore: dto.averageScore ?? 0,
    strengths: dto.strengths ?? [],
    improvements: dto.improvements ?? [],
    suggestions: dto.suggestions ?? [],
    createdAt: toDateTime(dto.createdAt),
  }
}

export function toPortfolioReviewSummary(dto: PortfolioReviewSummaryDto): PortfolioReviewSummary {
  return {
    id: String(dto.id),
    jobTitle: dto.jobTitle ?? null,
    company: dto.company ?? null,
    source: dto.source ?? null,
    averageScore: dto.averageScore ?? 0,
    createdAt: toDateTime(dto.createdAt),
  }
}

// ── F-07 희망 기업 ─────────────────────────────────────────
function toTopSkill(dto: TopSkillDto): TopSkill {
  return {
    name: dto.name,
    count: dto.count ?? 0,
    ratio: Math.round((dto.ratio ?? 0) * 100), // 0~1 → %
    have: dto.have ?? false,
  }
}

export function toCompanyReadiness(dto: CompanyReadinessDto): CompanyReadiness {
  return {
    company: dto.company,
    postingCount: dto.postingCount ?? 0,
    openPostings: dto.openPostings ?? 0,
    newPostings: dto.newPostings ?? 0,
    readiness: toPercent(dto.readiness ?? 0),
    topSkills: (dto.topSkills ?? []).map(toTopSkill),
    missingSkills: dto.missingSkills ?? [],
    sampleJobs: (dto.sampleJobs ?? []).map((j) => ({ id: j.id, title: j.title, url: j.url ?? null })),
  }
}

export function toCompanyPlan(dto: CompanyPlanDto): CompanyPlan {
  const plan = dto.plan
  return {
    id: String(dto.id),
    company: dto.company,
    readiness: toPercent(dto.readiness ?? 0),
    topSkills: (dto.topSkills ?? []).map(toTopSkill),
    missingSkills: dto.missingSkills ?? [],
    summary: plan?.summary ?? '',
    gaps: plan?.gaps ?? [],
    learningPlan: plan?.learningPlan ?? [],
    projectIdeas: plan?.projectIdeas ?? [],
    resumeTips: plan?.resumeTips ?? [],
    portfolioTips: plan?.portfolioTips ?? [],
    createdAt: toDateTime(dto.createdAt),
  }
}

export function toCompanyPlanSummary(dto: CompanyPlanSummaryDto): CompanyPlanSummary {
  return {
    id: String(dto.id),
    company: dto.company,
    readiness: toPercent(dto.readiness ?? 0),
    createdAt: toDateTime(dto.createdAt),
  }
}
