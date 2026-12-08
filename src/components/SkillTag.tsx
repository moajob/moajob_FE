// 기술 태그: 일치는 채운 파랑 + ✓, 부족은 점선 테두리 + "+".
// 색만이 아니라 모양과 기호도 달라서 색약 사용자도 구분할 수 있습니다.
interface Props {
  name: string
  matched: boolean
}

export default function SkillTag({ name, matched }: Props) {
  if (matched) {
    return (
      <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[13px] font-medium text-primary-strong">
        <span aria-hidden="true">✓ </span>
        <span className="sr-only">보유 기술 </span>
        {name}
      </span>
    )
  }
  return (
    <span className="rounded-full border border-dashed border-line-strong px-2.5 py-[3px] text-[13px] text-ink-sub">
      <span aria-hidden="true">+ </span>
      <span className="sr-only">부족한 기술 </span>
      {name}
    </span>
  )
}
