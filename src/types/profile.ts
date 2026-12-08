// F-01 내 프로필과 내 파일 (화면용). 서버 응답 모양은 src/api/dto.ts에 있습니다.

// 맞춤 공고 추천, 이력서 수정, 희망 기업 준비도에 쓰입니다.
export interface Profile {
  skills: string[] // 기술 스택
  years: number // 경력 연수. 신입은 0
  desiredRoles: string[] // 희망 직무
  locations: string[] // 희망 지역
}

// 내 이력서 / 내 포트폴리오 (회원당 하나씩)
export type DocumentKind = 'resume' | 'portfolio'

// 올린 파일에서 서버가 뽑아 둔 글. 원본 파일은 서버에 남지 않습니다.
export interface UploadedDocument {
  filename: string
  text: string // 뽑은 글 (AI가 실제로 읽는 내용)
  chars: number
  truncated: boolean // true면 30,000자에서 잘림
  uploadedAt: string // 한국 시간 'YYYY-MM-DD HH:mm'
}
