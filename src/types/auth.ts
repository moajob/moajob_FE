// F-01 회원 (화면용). 서버 응답 모양은 src/api/dto.ts에 있습니다.
export interface User {
  id: string
  nickname: string
}

export interface LoginResult {
  accessToken: string
  expiresAt: string // 만료 시각 (UTC). 토큰은 7일 동안 유효
}

// 로그인·회원가입 입력값
export interface Credentials {
  nickname: string
  password: string
}
