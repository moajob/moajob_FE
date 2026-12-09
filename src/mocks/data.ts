// 가짜 서버가 돌려줄 데이터입니다. 실제 서버처럼 "서버 응답 모양"(DTO, ../moajob_BE/docs/API.md)으로 만듭니다.
// 화면용 모양으로 바꾸는 일은 src/api/adapters.ts가 합니다.
import type {
  CompanyPlanDto,
  CompanyReadinessDto,
  PortfolioReviewDto,
  TailoringDto,
  DashboardDto,
  JobDetailDto,
  JobDto,
  ProfileDto,
  RecommendationDto,
  TargetCompanyDto,
} from '../api/dto'

// 체험계정의 프로필 (새로 가입한 회원은 비어 있는 프로필로 시작)
export const sampleProfile: ProfileDto = {
  skills: ['React', 'TypeScript', 'JavaScript', 'Java'],
  years: 0,
  desiredRoles: ['프론트엔드'],
  locations: ['서울', '경기'],
}

// PDF·Word·한글 파일은 브라우저에서 글을 뽑을 수 없어서, 가짜 서버는 이 예시 글을 돌려줍니다.
export function sampleDocumentText(kind: 'resumes' | 'portfolios') {
  return kind === 'resumes'
    ? '(가짜 서버 예시) 이 자리에는 올린 이력서 파일에서 뽑은 글이 들어갑니다.\n실제 서버에 연결하면 파일의 내용이 그대로 보입니다.'
    : '(가짜 서버 예시) 이 자리에는 올린 포트폴리오 파일에서 뽑은 글이 들어갑니다.\n실제 서버에 연결하면 파일의 내용이 그대로 보입니다.'
}

// 오늘 기준 n일 뒤 날짜(YYYY-MM-DD). D-day가 언제 열어도 자연스럽게 보이도록 씁니다.
function daysFromToday(n: number) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

// 실제 서버처럼 추천 목록의 마감은 UTC 시각으로 줍니다.
// 'YYYY-MM-DDT14:59:59Z'는 한국 시간으로 그날 23:59:59입니다.
function deadlineIn(days: number) {
  return `${daysFromToday(days)}T14:59:59Z`
}

// UTC 시각 → 한국 날짜 (상세 응답은 날짜만 줍니다)
const KOREA_DATE = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' })
function koreaDate(time: string | null) {
  return time ? KOREA_DATE.format(new Date(time)) : null
}

// 아래 회사와 공고는 모두 화면 확인용 예시입니다.
// id는 실제처럼 '#'이 들어간 문자열이라 주소에 넣을 때 인코딩이 필요합니다 (sample#1 → sample%231).
const SOURCE = '예시 출처'

// 체험계정의 희망 기업 (새로 가입한 회원은 비어 있음)
export const sampleWishes = ['데브브릿지', '클라우드랩', '핀트리', '모빌리티원']

// saved·wishCompany는 회원마다 달라서 handlers.ts가 응답할 때 withUser()로 채웁니다
function job(n: number, fields: Omit<JobDto, 'id' | 'source' | 'sourceUrl' | 'wishCompany' | 'saved'>): JobDto {
  return {
    id: `sample#${n}`,
    ...fields,
    source: SOURCE,
    sourceUrl: `https://example.com/jobs/${n}`,
    wishCompany: false,
    saved: false,
  }
}

export const todayJobs: JobDto[] = [
  job(1, { company: '데브브릿지', title: '프론트엔드 개발자 (신입)', fitScore: 92, matchedSkills: ['React', 'TypeScript'], missingSkills: ['Next.js'], location: '서울 강남', career: '신입', deadline: deadlineIn(12) }),
  job(2, { company: '클라우드랩', title: '웹 풀스택 개발자', fitScore: 85, matchedSkills: ['Java', 'React'], missingSkills: ['AWS'], location: '판교', career: '신입~2년', deadline: deadlineIn(9) }),
  job(3, { company: '핀트리', title: '주니어 백엔드 개발자', fitScore: 78, matchedSkills: ['Spring Boot'], missingSkills: ['Kafka', 'Docker'], location: '서울 성수', career: '신입', deadline: deadlineIn(21) }),
  job(4, { company: '스튜디오온', title: 'UI 개발자 (React)', fitScore: 74, matchedSkills: ['React', 'CSS'], missingSkills: ['Storybook'], location: '서울 마포', career: '1년 이상', deadline: null }),
]

// sample#5는 UTC로는 오늘 15:00, 한국 시간으로는 내일 00:00인 마감입니다.
// adapters.ts가 한국 날짜로 바꾸므로 화면에는 D-1로 보여야 합니다.
export const closingJobs: JobDto[] = [
  job(5, { company: '모빌리티원', title: '프론트엔드 엔지니어', fitScore: 88, matchedSkills: ['React', 'Redux'], missingSkills: ['GraphQL'], location: '서울 강남', career: '신입', deadline: `${daysFromToday(0)}T15:00:00Z` }),
  job(6, { company: '헬스노트', title: '웹 프론트엔드 인턴', fitScore: 81, matchedSkills: ['JavaScript', 'HTML'], missingSkills: ['Vue'], location: '춘천', career: '인턴', deadline: deadlineIn(3) }),
  job(7, { company: '러닝메이트', title: '에듀테크 풀스택 개발자', fitScore: 76, matchedSkills: ['Node.js'], missingSkills: ['NestJS', 'AWS'], location: '원격', career: '신입', deadline: deadlineIn(3) }),
  job(8, { company: '그린로지스', title: '물류 플랫폼 웹 개발자', fitScore: 70, matchedSkills: ['Java'], missingSkills: ['React', 'Docker'], location: '경기 안양', career: '신입', deadline: deadlineIn(5) }),
]

export const allJobs = [...todayJobs, ...closingJobs]

// 회원마다 다른 값(관심 공고 저장 여부, 희망 기업)을 공고에 반영합니다
export interface UserView {
  savedIds: Set<string>
  wishes: string[]
  skills: string[]
}

// 서버처럼 "(주)"와 띄어쓰기를 무시하고, 이름이 포함되면 같은 회사로 봅니다
function normalizeCompany(name: string) {
  return name.replace(/\(주\)|주식회사|\s/g, '').toLowerCase()
}

export function sameCompany(wish: string, company: string) {
  const a = normalizeCompany(wish)
  const b = normalizeCompany(company)
  return a.length > 0 && (b.includes(a) || a.includes(b))
}

function withUser<T extends JobDto | JobDetailDto>(job: T, view: UserView): T {
  return {
    ...job,
    saved: view.savedIds.has(job.id),
    wishCompany: job.fitScore !== null && view.wishes.some((w) => sameCompany(w, job.company)),
  }
}

// 희망 기업 공고가 위로, 그다음 적합도 순 (실제 서버와 같은 규칙)
function ranked(view: UserView) {
  return allJobs
    .map((j) => withUser(j, view))
    .sort((a, b) => Number(b.wishCompany) - Number(a.wishCompany) || b.fitScore - a.fitScore)
}

export function recommendationsFor(view: UserView): RecommendationDto {
  return { baseDate: new Date().toISOString(), jobs: ranked(view) }
}

// 희망 기업 준비도: 그 회사 공고에서 요구한 기술을 세고, 내 프로필에 있는 비율을 요구 빈도로 가중해 계산
export function readinessFor(company: string, skills: string[]): CompanyReadinessDto {
  const jobs = allJobs.filter((j) => sameCompany(company, j.company))
  const mine = new Set(skills.map((s) => s.toLowerCase()))
  const counts = new Map<string, number>()
  for (const j of jobs) for (const s of [...j.matchedSkills, ...j.missingSkills]) counts.set(s, (counts.get(s) ?? 0) + 1)
  const topSkills = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count, ratio: Math.round((count / jobs.length) * 100) / 100, have: mine.has(name.toLowerCase()) }))
  const total = topSkills.reduce((sum, s) => sum + s.count, 0)
  const haveSum = topSkills.filter((s) => s.have).reduce((sum, s) => sum + s.count, 0)
  return {
    company,
    postingCount: jobs.length,
    openPostings: jobs.length,
    newPostings: Math.min(jobs.length, 2),
    readiness: total ? Math.round((haveSum / total) * 100) : 0,
    topSkills,
    missingSkills: topSkills.filter((s) => !s.have).map((s) => s.name),
    sampleJobs: jobs.slice(0, 3).map((j) => ({ id: j.id, title: j.title, url: j.sourceUrl })),
  }
}

// 대시보드의 이름은 로그인한 닉네임을 씁니다.
export function dashboardFor(userName: string, view: UserView): DashboardDto {
  const jobs = ranked(view)
  const closing = jobs
    .filter((j) => j.deadline && new Date(j.deadline).getTime() - Date.now() < 7 * 86_400_000)
    .sort((a, b) => (a.deadline ?? '').localeCompare(b.deadline ?? ''))
  const targetCompanies: TargetCompanyDto[] = view.wishes.map((name) => {
    const r = readinessFor(name, view.skills)
    return { id: name, name, newPostings: r.newPostings, readiness: r.readiness }
  })
  return { userName, newJobCount: jobs.length, todayJobs: jobs.slice(0, 4), closingJobs: closing.slice(0, 4), targetCompanies }
}

// A7. 공고 상세. 목록의 공고 8개 모두 상세를 열 수 있게 만듭니다.
// sample#1은 본문이 있는 공고(회사 채용페이지), 나머지는 목록만 주는 출처처럼 본문을 비워 둡니다.
const DETAIL_EXTRA: Record<string, Partial<JobDetailDto>> = {
  'sample#1': {
    jobType: '정규직',
    education: '학력무관',
    skills: ['React', 'TypeScript', 'Next.js', 'Git'],
    description:
      '사용자가 매일 쓰는 웹 서비스의 화면을 만들고 개선합니다.\n디자이너, 백엔드 개발자와 함께 새 기능을 기획부터 배포까지 진행합니다.',
    requirements: ['React와 TypeScript로 화면을 만들어 본 경험', 'Git으로 협업해 본 경험'],
    preferred: ['Next.js 사용 경험', '웹 접근성에 대한 관심'],
    postedAt: daysFromToday(-7),
  },
}

// 추천 범위 밖 공고(이미 마감). 실제 서버처럼 fitScore: null, 기술 비교는 빈 배열입니다.
// 목록에는 없고 /jobs/sample%239 주소로만 열 수 있습니다.
const OUT_OF_RANGE: JobDetailDto = {
  id: 'sample#9',
  company: '오픈스택스',
  title: '백엔드 개발자 (마감된 공고)',
  fitScore: null,
  matchedSkills: [],
  missingSkills: [],
  location: '서울 구로',
  career: '신입',
  deadline: daysFromToday(-2),
  source: SOURCE,
  sourceUrl: 'https://example.com/jobs/9',
  wishCompany: false,
  saved: false,
  jobType: '정규직',
  education: '',
  salary: '',
  skills: ['Java', 'Spring', 'MySQL'],
  description: '',
  requirements: ['Java 기초', 'REST API 이해'],
  preferred: [],
  postedAt: daysFromToday(-30),
  collectedAt: daysFromToday(-2),
}

export function findJobDetail(id: string): JobDetailDto | undefined {
  if (id === OUT_OF_RANGE.id) return OUT_OF_RANGE
  const found = [...todayJobs, ...closingJobs].find((j) => j.id === id)
  if (!found) return undefined
  return {
    ...found,
    deadline: koreaDate(found.deadline), // 상세는 날짜만
    jobType: '',
    education: '',
    salary: '',
    skills: [...found.matchedSkills, ...found.missingSkills],
    description: '',
    requirements: [],
    preferred: [],
    postedAt: daysFromToday(-3),
    collectedAt: daysFromToday(0),
    ...DETAIL_EXTRA[id],
  }
}

export function findJobDetailFor(id: string, view: UserView): JobDetailDto | undefined {
  const detail = findJobDetail(id)
  return detail && withUser(detail, view)
}

// ── 가짜 AI 결과 ─────────────────────────────────────────
// 실제로는 AI(Claude)가 만드는 결과입니다. 화면 확인용으로 입력에서 그럴듯하게 만들어 냅니다.
// 이력서에 없는 경력을 지어내지 않도록, 원문 문장을 다듬는 정도로만 만듭니다.

// sample#5로 요청하면 unverifiedSkills가 채워져 경고 화면을 확인할 수 있습니다
const UNVERIFIED_DEMO_JOB = 'sample#5'

export function tailoringFrom(id: number, job: JobDetailDto, resumeText: string, skills: string[]): TailoringDto {
  const mine = new Set(skills.map((s) => s.toLowerCase()))
  const jobSkills = job.skills.length ? job.skills : [...job.matchedSkills, ...job.missingSkills]
  const emphasized = jobSkills.filter((s) => mine.has(s.toLowerCase()) || resumeText.toLowerCase().includes(s.toLowerCase()))
  const missing = jobSkills.filter((s) => !emphasized.includes(s))
  const lines = resumeText.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
  const changes = lines.slice(0, 2).map((before) => ({
    section: '경험',
    before,
    after: emphasized.length ? `${before.replace(/^[-*]\s*/, '- ')} (${emphasized.slice(0, 2).join(', ')} 활용)` : before,
    reason: `${job.company} 공고가 요구하는 기술이 드러나도록 문장 끝에 사용 기술을 밝혔습니다.`,
  }))
  return {
    id,
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    tailoredResume: `# ${job.company} ${job.title} 지원용 이력서\n\n${changes.reduce((text, c) => text.replace(c.before, c.after), resumeText.trim())}\n\n## 강조한 기술\n${emphasized.map((s) => `- ${s}`).join('\n') || '- (겹치는 기술 없음)'}`,
    changes,
    emphasizedSkills: emphasized,
    missingRequirements: missing,
    unverifiedSkills: job.id === UNVERIFIED_DEMO_JOB && missing.length ? [missing[0]] : [],
    createdAt: new Date().toISOString(),
  }
}

// 글 길이와 단어로 점수를 정합니다 (같은 글이면 같은 점수)
function scoreOf(text: string, words: string[]) {
  const hits = words.filter((w) => text.includes(w)).length
  return Math.min(5, Math.max(1, 1 + hits + (text.length > 400 ? 1 : 0)))
}

export function reviewFrom(id: number, text: string, source: string | null, job: JobDetailDto | undefined): PortfolioReviewDto {
  const scores = {
    projectDescription: { score: scoreOf(text, ['목표', '사용자', '기능', '소개']), evidence: '프로젝트의 목적과 주요 기능을 소개하는 부분을 근거로 평가했습니다.' },
    techRationale: { score: scoreOf(text, ['선택', '이유', '비교', '도입']), evidence: '기술을 고른 이유를 설명한 문장이 있는지 확인했습니다.' },
    problemSolving: { score: scoreOf(text, ['문제', '해결', '개선', '성능']), evidence: '겪은 문제와 해결 과정을 적은 부분을 근거로 평가했습니다.' },
    documentation: { score: scoreOf(text, ['#', '설치', '실행', 'README']), evidence: '제목 구조와 실행 방법 안내가 있는지 확인했습니다.' },
  }
  const values = Object.values(scores).map((s) => s.score)
  return {
    id,
    jobId: job?.id ?? null,
    jobTitle: job?.title ?? null,
    company: job?.company ?? null,
    source,
    scores,
    averageScore: Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10,
    strengths: ['프로젝트에서 맡은 역할이 분명하게 드러납니다.'],
    improvements: ['기술을 고른 이유를 다른 선택지와 비교해 한두 문장 덧붙이면 좋습니다.', '문제를 해결한 뒤 달라진 점을 숫자로 보여 주면 설득력이 커집니다.'],
    suggestions: [{ target: '프로젝트 소개 첫 문단', suggestion: '누구의 어떤 불편을 해결하는 서비스인지 한 문장으로 먼저 적어 보세요.' }],
    createdAt: new Date().toISOString(),
  }
}

export function planFrom(id: number, readiness: CompanyReadinessDto): CompanyPlanDto {
  const gaps = readiness.missingSkills.slice(0, 3).map((skill, i) => ({
    skill,
    why: `${readiness.company} 공고 ${readiness.topSkills.find((s) => s.name === skill)?.count ?? 1}건에서 요구합니다.`,
    priority: (['high', 'medium', 'low'] as const)[Math.min(i, 2)],
  }))
  return {
    id,
    company: readiness.company,
    readiness: readiness.readiness,
    topSkills: readiness.topSkills,
    missingSkills: readiness.missingSkills,
    plan: {
      summary: `${readiness.company} 공고에서 자주 요구하는 기술 중 ${readiness.topSkills.filter((s) => s.have).length}개를 이미 갖추고 있습니다. 부족한 기술을 작은 프로젝트로 채우면 준비도를 빠르게 올릴 수 있습니다.`,
      gaps,
      learningPlan: gaps.map((g) => ({ title: `${g.skill} 기초 익히기`, detail: `공식 문서의 입문 과정을 따라 하고, 기존 프로젝트에 ${g.skill}를 한 군데 적용해 봅니다.`, weeks: g.priority === 'high' ? 2 : 1 })),
      projectIdeas: [`${readiness.company} 서비스의 한 화면을 골라 ${gaps[0]?.skill ?? '주요 기술'}로 다시 만들어 보기`],
      resumeTips: ['공고에 자주 나오는 기술을 실제로 쓴 경험부터 위로 올리세요.'],
      portfolioTips: ['README 첫 줄에 이 프로젝트로 해결한 문제를 적으세요.'],
    },
    createdAt: new Date().toISOString(),
  }
}
