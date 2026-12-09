import type { Credentials } from '../types/auth'
import { toLoginResult, toUser } from './adapters'
import { api, TOKEN_KEY } from './client'
import type { AuthRequestDto, LoginResponseDto, UserDto } from './dto'

// F-01 회원가입. 실패: 400 INVALID_REQUEST, 409 DUPLICATE_NICKNAME
export async function signup(input: Credentials) {
  const body: AuthRequestDto = { nickname: input.nickname, password: input.password }
  const { data } = await api.post<UserDto>('/api/users', body)
  return toUser(data)
}

// F-01 로그인. 실패: 400 INVALID_REQUEST, 401 INVALID_CREDENTIALS
export async function login(input: Credentials) {
  const body: AuthRequestDto = { nickname: input.nickname, password: input.password }
  const { data } = await api.post<LoginResponseDto>('/api/auth/login', body)
  return toLoginResult(data)
}

// 토큰 보관. client.ts가 요청마다 이 토큰을 Authorization 헤더에 붙입니다.
export function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export function hasToken() {
  return Boolean(localStorage.getItem(TOKEN_KEY))
}
