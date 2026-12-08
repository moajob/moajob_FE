import { Link } from 'react-router-dom'
import type { TargetCompany } from '../types/dashboard'

// 희망 기업 카드 바탕색. 흰 글자와 대비가 충분한 진한 색만 씁니다.
const BG = ['bg-deep-blue', 'bg-deep-green', 'bg-deep-violet', 'bg-deep-gray']

export default function CompanyCard({ company, index }: { company: TargetCompany; index: number }) {
  return (
    <Link
      to={`/companies?id=${encodeURIComponent(company.id)}`}
      className={`flex min-h-[132px] flex-col justify-between gap-7 rounded-panel p-6 text-white transition-transform hover:-translate-y-0.5 ${BG[index % BG.length]}`}
    >
      <span className="text-xl font-bold">{company.name}</span>
      <span className="flex justify-between text-sm">
        <span>새 공고 {company.newPostings}건</span>
        <span>준비도 {company.readiness}%</span>
      </span>
    </Link>
  )
}
