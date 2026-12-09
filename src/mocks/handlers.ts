import { delay, http, HttpResponse } from 'msw'
import type {
  AuthRequestDto,
  CompanyPlanDto,
  DocumentDto,
  ErrorCode,
  ErrorDto,
  InterestDto,
  InterestStatusDto,
  JobDetailDto,
  LoginResponseDto,
  NotificationSettingsDto,
  PageDto,
  PortfolioReviewDto,
  PortfolioReviewRequestDto,
  ProfileDto,
  ReadinessDto,
  TailoringDto,
  TailoringRequestDto,
  UserDto,
  WishesDto,
} from '../api/dto'
import {
  dashboardFor,
  findJobDetail,
  findJobDetailFor,
  planFrom,
  readinessFor,
  recommendationsFor,
  reviewFrom,
  sampleDocumentText,
  sampleProfile,
  sampleWishes,
  tailoringFrom,
  type UserView,
} from './data'

const API = import.meta.env.VITE_API_URL

// 실제 서버와 같은 에러 모양 { code, message }
function fail(status: number, code: ErrorCode, message: string) {
  return HttpResponse.json({ code, message } satisfies ErrorDto, { status })
}

// ── 가짜 회원 ─────────────────────────────────────────────
// 메모리에만 보관해서 새로고침하면 새로 가입한 회원은 사라집니다.
// 바로 써 볼 수 있게 체험 계정을 하나 넣어 둡니다.
const users = new Map<string, { id: number; password: string }>([['체험계정', { id: 1, password: 'password1!' }]])

// 가짜 토큰에 닉네임을 넣어 두고, 대시보드 인사말에 씁니다.
const TOKEN_PREFIX = 'mock-token.'

// 로그인이 필요한 API: 토큰이 없으면 실제 서버처럼 401 UNAUTHORIZED
// 통과하면 닉네임을 돌려줍니다 (가짜 토큰이 아니면 '체험계정').
function authUser(request: Request): string | null {
  const header = request.headers.get('Authorization') ?? ''
  if (!header.startsWith('Bearer ') || header.length <= 'Bearer '.length) return null
  const token = header.slice('Bearer '.length)
  return token.startsWith(TOKEN_PREFIX) ? decodeURIComponent(token.slice(TOKEN_PREFIX.length)) : '체험계정'
}

const unauthorized = () => fail(401, 'UNAUTHORIZED', '로그인이 필요합니다')

// 실제 서버의 회원가입 검사와 같은 규칙. 검증 오류 메시지는 "필드: 이유" 모양
function validateSignup(body: Partial<AuthRequestDto>): string | null {
  const nickname = body.nickname?.trim() ?? ''
  const password = body.password ?? ''
  if (nickname.length < 2 || nickname.length > 20) return 'nickname: 2자 이상 20자 이하여야 합니다'
  if (!/^[\x21-\x7E]{8,64}$/.test(password)) return 'password: 공백 없는 영문·숫자·특수문자 8~64자여야 합니다'
  return null
}

// ── 가짜 프로필·파일 (닉네임별, 메모리에만) ───────────────────
// 실제 서버처럼 처음 가입하면 프로필이 비어 있습니다. 체험계정만 예시 값이 들어 있습니다.
const profiles = new Map<string, ProfileDto>([['체험계정', sampleProfile]])
const documents = new Map<string, DocumentDto>() // 키: '닉네임:resumes' 또는 '닉네임:portfolios'

const EMPTY_PROFILE: ProfileDto = { skills: [], years: 0, desiredRoles: [], locations: [] }

// 서버처럼 앞뒤 공백을 지우고, 대소문자만 다른 중복은 처음 것만 남깁니다
function cleanList(list: string[]) {
  const seen = new Set<string>()
  return list
    .map((v) => v.trim())
    .filter((v) => {
      const key = v.toLowerCase()
      if (!v || seen.has(key)) return false
      seen.add(key)
      return true
    })
}

// 실제 서버의 프로필 검사와 같은 규칙. 통과하면 정리된 값, 아니면 "필드: 이유"
function validateProfile(body: Partial<ProfileDto>): ProfileDto | string {
  for (const field of ['skills', 'desiredRoles', 'locations'] as const) {
    const list = body[field]
    if (!Array.isArray(list)) return `${field}: 필수입니다`
    if (list.length > 30) return `${field}: 30개 이하여야 합니다`
    if (list.some((v) => typeof v !== 'string' || v.trim().length < 1 || v.trim().length > 50)) {
      return `${field}: 항목은 1자 이상 50자 이하여야 합니다`
    }
  }
  const years = body.years
  if (typeof years !== 'number' || !Number.isInteger(years)) return 'years: 필수입니다'
  if (years < 0) return 'years: 0 이상이어야 합니다'
  if (years > 50) return 'years: 50 이하여야 합니다'
  return {
    skills: cleanList(body.skills!),
    years,
    desiredRoles: cleanList(body.desiredRoles!),
    locations: cleanList(body.locations!),
  }
}

const ALLOWED_EXT = ['pdf', 'docx', 'hwp', 'txt', 'md']
const TEXT_LIMIT = 30_000

// 내 이력서(resumes)·내 포트폴리오(portfolios) 가짜 응답. 주소만 다르고 같습니다.
function documentHandlers(kind: 'resumes' | 'portfolios') {
  const path = `${API}/api/${kind}/me`
  return [
    // 올리기: txt·md는 실제 내용을, 그 밖의 형식은 예시 문장을 "뽑은 글"로 돌려줍니다
    http.put(path, async ({ request }) => {
      await delay(1500) // 서버가 글을 뽑는 시간 흉내
      const nickname = authUser(request)
      if (!nickname) return unauthorized()
      const form = await request.formData().catch(() => null)
      const file = form?.get('file')
      if (!(file instanceof File)) return fail(400, 'INVALID_REQUEST', '파일이 없습니다')
      const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
      if (!ALLOWED_EXT.includes(ext)) return fail(400, 'INVALID_REQUEST', '지원하지 않는 형식입니다. PDF, Word(.docx), 한글(.hwp), .txt, .md만 올릴 수 있습니다')
      if (file.size === 0) return fail(400, 'INVALID_REQUEST', '빈 파일입니다')
      if (file.size > 10 * 1024 * 1024) return fail(400, 'INVALID_REQUEST', '10MB 이하 파일만 올릴 수 있습니다')
      const fullText = ext === 'txt' || ext === 'md' ? (await file.text()).trim() : sampleDocumentText(kind)
      if (!fullText) return fail(400, 'INVALID_REQUEST', '파일에서 글을 찾을 수 없습니다')
      const text = fullText.slice(0, TEXT_LIMIT)
      const doc: DocumentDto = {
        filename: file.name,
        text,
        chars: text.length,
        truncated: fullText.length > TEXT_LIMIT,
        uploadedAt: new Date().toISOString(),
      }
      documents.set(`${nickname}:${kind}`, doc)
      return HttpResponse.json(doc)
    }),

    http.get(path, async ({ request }) => {
      await delay(300)
      const nickname = authUser(request)
      if (!nickname) return unauthorized()
      const doc = documents.get(`${nickname}:${kind}`)
      if (!doc) return fail(404, 'NOT_FOUND', '올린 파일이 없습니다')
      return HttpResponse.json(doc)
    }),

    // 없어도 204
    http.delete(path, async ({ request }) => {
      await delay(300)
      const nickname = authUser(request)
      if (!nickname) return unauthorized()
      documents.delete(`${nickname}:${kind}`)
      return new HttpResponse(null, { status: 204 })
    }),
  ]
}

// ── 회원별 상태 (모두 메모리에만, 새로고침하면 처음으로) ───────────
const wishes = new Map<string, string[]>([['체험계정', sampleWishes]])
const wishesOf = (nickname: string) => wishes.get(nickname) ?? []

const STATUSES: InterestStatusDto[] = ['INTERESTED', 'PREPARING', 'APPLIED']
const interests = new Map<string, Map<string, InterestDto>>()

function interestFrom(job: JobDetailDto, status: InterestStatusDto): InterestDto {
  const now = new Date().toISOString()
  return {
    jobId: job.id,
    title: job.title,
    company: job.company,
    location: job.location,
    career: job.career,
    deadline: job.deadline, // 상세의 deadline은 이미 한국 날짜
    source: job.source,
    sourceUrl: job.sourceUrl,
    status,
    savedAt: now,
    statusChangedAt: now,
  }
}

// 체험계정은 관심 공고 세 건으로 시작합니다 (상태 3가지를 한 번에 볼 수 있게)
function interestsOf(nickname: string) {
  let mine = interests.get(nickname)
  if (!mine) {
    mine = new Map()
    if (nickname === '체험계정') {
      const seed: [string, InterestStatusDto][] = [['sample#2', 'INTERESTED'], ['sample#5', 'PREPARING'], ['sample#9', 'APPLIED']]
      for (const [id, status] of seed) {
        const job = findJobDetail(id)
        if (job) mine.set(id, interestFrom(job, status))
      }
    }
    interests.set(nickname, mine)
  }
  return mine
}

// 추천·상세·대시보드에 회원별 값(저장 여부, 희망 기업, 기술)을 넣기 위한 정보
function viewOf(nickname: string): UserView {
  return {
    savedIds: new Set(interestsOf(nickname).keys()),
    wishes: wishesOf(nickname),
    skills: (profiles.get(nickname) ?? EMPTY_PROFILE).skills,
  }
}

// 목록 API 공통: ?page=0&size=20
function pageOf<T>(list: T[], request: Request): PageDto<T> {
  const params = new URL(request.url).searchParams
  const page = Math.max(0, Number(params.get('page') ?? 0))
  const size = Math.min(100, Math.max(1, Number(params.get('size') ?? 20)))
  return { items: list.slice(page * size, page * size + size), page, size, totalElements: list.length }
}

const DEFAULT_NOTIFICATION: NotificationSettingsDto = { email: null, enabled: false, daysBefore: [3, 1] }
const notificationSettings = new Map<string, NotificationSettingsDto>()

// 실제 서버와 같은 규칙: 켜려면 메일 필수, daysBefore 1~5개·각 0~14, 응답은 큰 수부터 중복 없이
function validateNotification(body: Partial<NotificationSettingsDto>): NotificationSettingsDto | string {
  const email = body.email?.trim() || null
  if (typeof body.enabled !== 'boolean') return 'enabled: 필수입니다'
  if (body.enabled && !email) return 'email: 알림을 켜려면 메일 주소가 필요합니다'
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return 'email: 메일 형식이 아닙니다'
  const days = body.daysBefore
  if (!Array.isArray(days) || days.length < 1 || days.length > 5) return 'daysBefore: 1개 이상 5개 이하여야 합니다'
  if (days.some((d) => !Number.isInteger(d) || d < 0 || d > 14)) return 'daysBefore: 0 이상 14 이하여야 합니다'
  return { email, enabled: body.enabled, daysBefore: [...new Set(days)].sort((a, b) => b - a) }
}

// AI 결과 기록 (최신이 앞)
const tailorings = new Map<string, TailoringDto[]>()
const reviews = new Map<string, PortfolioReviewDto[]>()
const plans = new Map<string, CompanyPlanDto[]>()

function listOf<T>(store: Map<string, T[]>, nickname: string): T[] {
  let list = store.get(nickname)
  if (!list) {
    list = []
    store.set(nickname, list)
  }
  return list
}

let lastId = 0
const nextId = () => ++lastId

// 경로의 id가 숫자가 아니면 400, 없거나 남의 기록이면 404 (실제 서버와 같음)
function findById<T extends { id: number }>(list: T[], raw: unknown): T | undefined | 'bad' {
  const id = Number(raw)
  if (!Number.isInteger(id)) return 'bad'
  return list.find((item) => item.id === id)
}

// API를 하나씩 추가할 때마다 여기에 가짜 응답을 등록합니다.
export const handlers = [
  // F-01 내 정보
  http.get(`${API}/api/users/me`, async ({ request }) => {
    await delay(200)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    return HttpResponse.json({ id: users.get(nickname)?.id ?? 1, nickname } satisfies UserDto)
  }),

  // F-01 내 프로필
  http.get(`${API}/api/users/me/profile`, async ({ request }) => {
    await delay(400)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    return HttpResponse.json(profiles.get(nickname) ?? EMPTY_PROFILE)
  }),

  http.put(`${API}/api/users/me/profile`, async ({ request }) => {
    await delay(600)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const body = (await request.json().catch(() => ({}))) as Partial<ProfileDto>
    const result = validateProfile(body)
    if (typeof result === 'string') return fail(400, 'INVALID_REQUEST', result)
    profiles.set(nickname, result)
    return HttpResponse.json(result)
  }),

  // F-01·F-05 내 이력서, 내 포트폴리오 파일
  ...documentHandlers('resumes'),
  ...documentHandlers('portfolios'),

  // F-01 회원가입
  http.post(`${API}/api/users`, async ({ request }) => {
    await delay(500)
    const body = (await request.json().catch(() => ({}))) as Partial<AuthRequestDto>
    const invalid = validateSignup(body)
    if (invalid) return fail(400, 'INVALID_REQUEST', invalid)
    const nickname = body.nickname!.trim()
    if (users.has(nickname)) return fail(409, 'DUPLICATE_NICKNAME', '이미 사용 중인 닉네임입니다')
    const id = users.size + 1
    users.set(nickname, { id, password: body.password! })
    return HttpResponse.json({ id, nickname } satisfies UserDto, { status: 201 })
  }),

  // F-01 로그인
  http.post(`${API}/api/auth/login`, async ({ request }) => {
    await delay(500)
    const body = (await request.json().catch(() => ({}))) as Partial<AuthRequestDto>
    const nickname = body.nickname?.trim() ?? ''
    if (!nickname || !body.password) return fail(400, 'INVALID_REQUEST', 'nickname: 비어 있을 수 없습니다')
    const user = users.get(nickname)
    if (!user || user.password !== body.password) {
      return fail(401, 'INVALID_CREDENTIALS', '닉네임 또는 비밀번호가 올바르지 않습니다')
    }
    const expiresAt = new Date(Date.now() + 7 * 86_400_000).toISOString()
    return HttpResponse.json({
      accessToken: TOKEN_PREFIX + encodeURIComponent(nickname),
      tokenType: 'Bearer',
      expiresAt,
    } satisfies LoginResponseDto)
  }),

  // A6. 맞춤 공고 목록. /api/jobs/:id보다 먼저 등록해야 'recommendations'가 공고 id로 잡히지 않습니다.
  http.get(`${API}/api/jobs/recommendations`, async ({ request }) => {
    await delay(500) // 실제 서버처럼 약간 기다리기
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    return HttpResponse.json(recommendationsFor(viewOf(nickname)))
  }),

  // A7. 공고 상세 (없는 id면 404)
  http.get(`${API}/api/jobs/:id`, async ({ request, params }) => {
    await delay(500)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    // 주소의 sample%231을 sample#1로 (이미 풀려 있어도 문제없음)
    const detail = findJobDetailFor(decodeURIComponent(String(params.id)), viewOf(nickname))
    if (!detail) return fail(404, 'NOT_FOUND', '공고를 찾을 수 없습니다')
    return HttpResponse.json(detail)
  }),

  // A23. 메인 대시보드
  http.get(`${API}/api/dashboard`, async ({ request }) => {
    await delay(500)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    return HttpResponse.json(dashboardFor(nickname, viewOf(nickname)))
  }),

  // ── F-08 관심 공고 ───────────────────────────────────────
  http.get(`${API}/api/interests`, async ({ request }) => {
    await delay(400)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const status = new URL(request.url).searchParams.get('status')
    if (status && !STATUSES.includes(status as InterestStatusDto)) return fail(400, 'INVALID_REQUEST', 'status: 없는 상태 값입니다')
    const list = [...interestsOf(nickname).values()]
      .filter((i) => !status || i.status === status)
      .sort((a, b) => b.savedAt.localeCompare(a.savedAt)) // 최근 저장순
    return HttpResponse.json(pageOf(list, request))
  }),

  // 저장: 새로 저장하면 201, 이미 있으면 200 (두 번 눌러도 같음)
  http.put(`${API}/api/interests/:jobId`, async ({ request, params }) => {
    await delay(300)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const jobId = decodeURIComponent(String(params.jobId))
    const mine = interestsOf(nickname)
    const existing = mine.get(jobId)
    if (existing) return HttpResponse.json(existing)
    const job = findJobDetail(jobId)
    if (!job) return fail(404, 'NOT_FOUND', '공고를 찾을 수 없습니다')
    const saved = interestFrom(job, 'INTERESTED')
    mine.set(jobId, saved)
    return HttpResponse.json(saved, { status: 201 })
  }),

  // 삭제: 저장하지 않은 공고여도 204
  http.delete(`${API}/api/interests/:jobId`, async ({ request, params }) => {
    await delay(300)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    interestsOf(nickname).delete(decodeURIComponent(String(params.jobId)))
    return new HttpResponse(null, { status: 204 })
  }),

  // 상태 변경
  http.patch(`${API}/api/interests/:jobId`, async ({ request, params }) => {
    await delay(300)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const body = (await request.json().catch(() => ({}))) as { status?: string }
    if (!STATUSES.includes(body.status as InterestStatusDto)) return fail(400, 'INVALID_REQUEST', 'status: 없는 상태 값입니다')
    const mine = interestsOf(nickname)
    const jobId = decodeURIComponent(String(params.jobId))
    const existing = mine.get(jobId)
    if (!existing) return fail(404, 'NOT_FOUND', '저장하지 않은 공고입니다')
    const updated: InterestDto = { ...existing, status: body.status as InterestStatusDto, statusChangedAt: new Date().toISOString() }
    mine.set(jobId, updated)
    return HttpResponse.json(updated)
  }),

  // ── F-06 마감 알림 설정 ───────────────────────────────────
  http.get(`${API}/api/notifications/settings`, async ({ request }) => {
    await delay(300)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    return HttpResponse.json(notificationSettings.get(nickname) ?? DEFAULT_NOTIFICATION)
  }),

  http.put(`${API}/api/notifications/settings`, async ({ request }) => {
    await delay(500)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const body = (await request.json().catch(() => ({}))) as Partial<NotificationSettingsDto>
    const result = validateNotification(body)
    if (typeof result === 'string') return fail(400, 'INVALID_REQUEST', result)
    notificationSettings.set(nickname, result)
    return HttpResponse.json(result)
  }),

  // ── F-04 이력서 맞춤 수정 (LLM: 4초 지연) ─────────────────
  http.post(`${API}/api/resumes/tailorings`, async ({ request }) => {
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const body = (await request.json().catch(() => ({}))) as Partial<TailoringRequestDto>
    if (!body.jobId) return fail(400, 'INVALID_REQUEST', 'jobId: 비어 있을 수 없습니다')
    if ((body.resumeText ?? '').length > 30_000) return fail(400, 'INVALID_REQUEST', 'resumeText: 30000자 이하여야 합니다')
    const job = findJobDetail(body.jobId)
    if (!job) return fail(404, 'NOT_FOUND', '공고를 찾을 수 없습니다')
    const resumeText = body.resumeText?.trim() || documents.get(`${nickname}:resumes`)?.text
    if (!resumeText) return fail(400, 'INVALID_REQUEST', '이력서 글이 없습니다. 이력서를 붙여 넣거나 내 정보에서 이력서 파일을 올려 주세요')
    await delay(4000) // AI가 이력서를 고치는 시간 흉내 (실제로는 수십 초, 최대 120초)
    const result = tailoringFrom(nextId(), job, resumeText, viewOf(nickname).skills)
    listOf(tailorings, nickname).unshift(result)
    return HttpResponse.json(result, { status: 201 })
  }),

  http.get(`${API}/api/resumes/tailorings`, async ({ request }) => {
    await delay(300)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const items = listOf(tailorings, nickname).map(({ id, jobId, jobTitle, company, createdAt }) => ({ id, jobId, jobTitle, company, createdAt }))
    return HttpResponse.json(pageOf(items, request))
  }),

  http.get(`${API}/api/resumes/tailorings/:id`, async ({ request, params }) => {
    await delay(300)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const found = findById(listOf(tailorings, nickname), params.id)
    if (found === 'bad') return fail(400, 'INVALID_REQUEST', 'id: 숫자여야 합니다')
    if (!found) return fail(404, 'NOT_FOUND', '기록을 찾을 수 없습니다')
    return HttpResponse.json(found)
  }),

  // ── F-05 포트폴리오 피드백 (LLM: 4초 지연) ────────────────
  http.post(`${API}/api/portfolios/reviews`, async ({ request }) => {
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const body = (await request.json().catch(() => ({}))) as Partial<PortfolioReviewRequestDto>
    const text = body.portfolioText?.trim() ?? ''
    const url = body.portfolioUrl?.trim() ?? ''
    if (text.length > 30_000) return fail(400, 'INVALID_REQUEST', 'portfolioText: 30000자 이하여야 합니다')
    let source: string | null = null
    if (url) {
      const match = url.match(/^https:\/\/github\.com\/([\w.-]+)(?:\/([\w.-]+))?\/?$/)
      if (!match) return fail(400, 'INVALID_REQUEST', 'GitHub 주소만 읽을 수 있습니다. https://github.com/아이디/저장소 모양으로 적어 주세요. 노션 등은 글로 붙여 넣어 주세요')
      // 가짜 서버: 저장소 이름에 private이 들어가면 비공개 저장소처럼 거절합니다
      if (url.includes('private')) return fail(400, 'INVALID_REQUEST', '저장소를 읽을 수 없습니다. 공개 저장소인지 확인해 주세요')
      source = match[2] ? `${match[1]}/${match[2]}` : match[1]
    }
    const content = text || (url ? `# ${source}\n프로젝트 소개와 실행 방법이 적힌 README` : documents.get(`${nickname}:portfolios`)?.text)
    if (!content) return fail(400, 'INVALID_REQUEST', '포트폴리오 글이 없습니다. 글이나 GitHub 주소를 적거나 내 정보에서 포트폴리오 파일을 올려 주세요')
    const job = body.jobId ? findJobDetail(body.jobId) : undefined
    if (body.jobId && !job) return fail(404, 'NOT_FOUND', '공고를 찾을 수 없습니다')
    await delay(4000) // AI가 피드백을 쓰는 시간 흉내
    const result = reviewFrom(nextId(), content, source, job)
    listOf(reviews, nickname).unshift(result)
    return HttpResponse.json(result, { status: 201 })
  }),

  http.get(`${API}/api/portfolios/reviews`, async ({ request }) => {
    await delay(300)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const items = listOf(reviews, nickname).map(({ id, jobTitle, company, source, averageScore, createdAt }) => ({ id, jobTitle, company, source, averageScore, createdAt }))
    return HttpResponse.json(pageOf(items, request))
  }),

  http.get(`${API}/api/portfolios/reviews/:id`, async ({ request, params }) => {
    await delay(300)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const found = findById(listOf(reviews, nickname), params.id)
    if (found === 'bad') return fail(400, 'INVALID_REQUEST', 'id: 숫자여야 합니다')
    if (!found) return fail(404, 'NOT_FOUND', '기록을 찾을 수 없습니다')
    return HttpResponse.json(found)
  }),

  // ── F-07 희망 기업 ───────────────────────────────────────
  http.get(`${API}/api/companies/wishes`, async ({ request }) => {
    await delay(300)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    return HttpResponse.json({ companies: wishesOf(nickname) } satisfies WishesDto)
  }),

  http.put(`${API}/api/companies/wishes`, async ({ request }) => {
    await delay(500)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const body = (await request.json().catch(() => ({}))) as Partial<WishesDto>
    if (!Array.isArray(body.companies)) return fail(400, 'INVALID_REQUEST', 'companies: 필수입니다')
    if (body.companies.length > 10) return fail(400, 'INVALID_REQUEST', 'companies: 10개 이하여야 합니다')
    if (body.companies.some((c) => typeof c !== 'string' || c.trim().length < 1 || c.trim().length > 50)) {
      return fail(400, 'INVALID_REQUEST', 'companies: 이름은 1자 이상 50자 이하여야 합니다')
    }
    const companies = cleanList(body.companies)
    wishes.set(nickname, companies)
    return HttpResponse.json({ companies } satisfies WishesDto)
  }),

  http.get(`${API}/api/companies/readiness`, async ({ request }) => {
    await delay(500)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const { skills } = viewOf(nickname)
    return HttpResponse.json({ companies: wishesOf(nickname).map((c) => readinessFor(c, skills)) } satisfies ReadinessDto)
  }),

  // 준비 계획 (LLM: 4초 지연). 그 회사 공고가 없으면 400
  http.post(`${API}/api/companies/plans`, async ({ request }) => {
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const body = (await request.json().catch(() => ({}))) as { company?: string }
    const company = body.company?.trim() ?? ''
    if (!company) return fail(400, 'INVALID_REQUEST', 'company: 비어 있을 수 없습니다')
    const readiness = readinessFor(company, viewOf(nickname).skills)
    if (readiness.postingCount === 0) return fail(400, 'INVALID_REQUEST', `'${company}' 공고가 아직 수집되지 않아 준비 계획을 만들 수 없습니다`)
    await delay(4000) // AI가 계획을 세우는 시간 흉내 (실제로는 20~40초)
    const result = planFrom(nextId(), readiness)
    listOf(plans, nickname).unshift(result)
    return HttpResponse.json(result, { status: 201 })
  }),

  http.get(`${API}/api/companies/plans`, async ({ request }) => {
    await delay(300)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const items = listOf(plans, nickname).map(({ id, company, readiness, createdAt }) => ({ id, company, readiness, createdAt }))
    return HttpResponse.json(pageOf(items, request))
  }),

  http.get(`${API}/api/companies/plans/:id`, async ({ request, params }) => {
    await delay(300)
    const nickname = authUser(request)
    if (!nickname) return unauthorized()
    const found = findById(listOf(plans, nickname), params.id)
    if (found === 'bad') return fail(400, 'INVALID_REQUEST', 'id: 숫자여야 합니다')
    if (!found) return fail(404, 'NOT_FOUND', '기록을 찾을 수 없습니다')
    return HttpResponse.json(found)
  }),
]
