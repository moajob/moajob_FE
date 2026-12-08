// 회사 이니셜 아이콘과 바로가기 아이콘의 색 조합입니다.
// Tailwind가 클래스를 찾을 수 있도록 클래스 이름을 문자열 그대로 적어 둡니다.
export const TINTS = {
  blue: 'bg-tint-blue text-tint-blue-fg',
  green: 'bg-tint-green text-tint-green-fg',
  violet: 'bg-tint-violet text-tint-violet-fg',
  pink: 'bg-tint-pink text-tint-pink-fg',
  orange: 'bg-tint-orange text-tint-orange-fg',
  sky: 'bg-tint-sky text-tint-sky-fg',
  gray: 'bg-tint-gray text-tint-gray-fg',
} as const

export type Tint = keyof typeof TINTS

const ORDER: Tint[] = ['blue', 'green', 'violet', 'pink', 'sky', 'orange', 'gray']

// 회사 이름이 같으면 항상 같은 색이 나오도록 이름으로 색을 고릅니다.
export function tintFor(name: string): string {
  let sum = 0
  for (const ch of name) sum += ch.codePointAt(0) ?? 0
  return TINTS[ORDER[sum % ORDER.length]]
}
