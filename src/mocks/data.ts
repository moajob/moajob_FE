// 가짜 서버가 돌려줄 데이터입니다. 실제 서버처럼 "서버 응답 모양"(DTO)으로 만듭니다.
// 화면용 모양으로 바꾸는 일은 src/api/adapters.ts가 합니다.
import type { DashboardDto, JobDetailDto, JobDto, RecommendationDto } from '../api/dto'

// 오늘 기준 n일 뒤 날짜(YYYY-MM-DD). D-day가 언제 열어도 자연스럽게 보이도록 씁니다.
function daysFromToday(n: number) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

function today() {
  return daysFromToday(0)
}

// 아래 회사와 공고는 모두 화면 확인용 예시입니다.
const SOURCE = '예시 출처'
const url = (id: number) => `https://example.com/jobs/${id}`

export const todayJobs: JobDto[] = [
  { id: 1, company: '데브브릿지', title: '프론트엔드 개발자 (신입)', fitScore: 92, matchedSkills: ['React', 'TypeScript'], missingSkills: ['Next.js'], location: '서울 강남', career: '신입', deadline: daysFromToday(12), source: SOURCE, sourceUrl: url(1), saved: false },
  { id: 2, company: '클라우드랩', title: '웹 풀스택 개발자', fitScore: 85, matchedSkills: ['Java', 'React'], missingSkills: ['AWS'], location: '판교', career: '신입~2년', deadline: daysFromToday(9), source: SOURCE, sourceUrl: url(2), saved: true },
  { id: 3, company: '핀트리', title: '주니어 백엔드 개발자', fitScore: 78, matchedSkills: ['Spring Boot'], missingSkills: ['Kafka', 'Docker'], location: '서울 성수', career: '신입', deadline: daysFromToday(21), source: SOURCE, sourceUrl: url(3), saved: false },
  { id: 4, company: '스튜디오온', title: 'UI 개발자 (React)', fitScore: 74, matchedSkills: ['React', 'CSS'], missingSkills: ['Storybook'], location: '서울 마포', career: '1년 이상', deadline: null, source: SOURCE, sourceUrl: url(4), saved: false },
]

// id 5는 서버가 마감일에 시간까지 붙여 보내는 경우를 흉내 냅니다 (adapters.ts가 날짜만 남김)
export const closingJobs: JobDto[] = [
  { id: 5, company: '모빌리티원', title: '프론트엔드 엔지니어', fitScore: 88, matchedSkills: ['React', 'Redux'], missingSkills: ['GraphQL'], location: '서울 강남', career: '신입', deadline: `${daysFromToday(1)}T23:59:00`, source: SOURCE, sourceUrl: url(5), saved: true },
  { id: 6, company: '헬스노트', title: '웹 프론트엔드 인턴', fitScore: 81, matchedSkills: ['JavaScript', 'HTML'], missingSkills: ['Vue'], location: '춘천', career: '인턴', deadline: daysFromToday(3), source: SOURCE, sourceUrl: url(6), saved: false },
  { id: 7, company: '러닝메이트', title: '에듀테크 풀스택 개발자', fitScore: 76, matchedSkills: ['Node.js'], missingSkills: ['NestJS', 'AWS'], location: '원격', career: '신입', deadline: daysFromToday(3), source: SOURCE, sourceUrl: url(7), saved: false },
  { id: 8, company: '그린로지스', title: '물류 플랫폼 웹 개발자', fitScore: 70, matchedSkills: ['Java'], missingSkills: ['React', 'Docker'], location: '경기 안양', career: '신입', deadline: daysFromToday(5), source: SOURCE, sourceUrl: url(8), saved: false },
]

export const recommendations: RecommendationDto = {
  baseDate: today(),
  jobs: [...todayJobs, ...closingJobs].sort((a, b) => b.fitScore - a.fitScore),
}

export const dashboard: DashboardDto = {
  userName: '준원',
  newJobCount: 12,
  todayJobs,
  closingJobs,
  targetCompanies: [
    { id: 1, name: '데브브릿지', newPostings: 3, readiness: 72 },
    { id: 2, name: '클라우드랩', newPostings: 1, readiness: 58 },
    { id: 3, name: '핀트리', newPostings: 2, readiness: 45 },
    { id: 4, name: '모빌리티원', newPostings: 4, readiness: 80 },
  ],
}

// A7. 공고 상세. 목록의 공고 8개 모두 상세를 열 수 있게 만듭니다.
// id 1은 본문이 있는 공고(회사 채용페이지), 나머지는 목록만 주는 출처처럼 본문을 비워 둡니다.
const DETAIL_EXTRA: Record<string, Partial<JobDetailDto>> = {
  '1': {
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

export function findJobDetail(id: string): JobDetailDto | undefined {
  const job = [...todayJobs, ...closingJobs].find((j) => String(j.id) === id)
  if (!job) return undefined
  return {
    ...job,
    jobType: '',
    education: '',
    salary: '',
    skills: [...(job.matchedSkills ?? []), ...(job.missingSkills ?? [])],
    description: '',
    requirements: [],
    preferred: [],
    postedAt: daysFromToday(-3),
    collectedAt: today(),
    ...DETAIL_EXTRA[id],
  }
}
