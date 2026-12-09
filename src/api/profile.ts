import type { DocumentKind, Profile } from '../types/profile'
import { toProfile, toProfileDto, toUploadedDocument, toUser } from './adapters'
import { api } from './client'
import type { DocumentDto, ProfileDto, UserDto } from './dto'
import { getApiError } from './errors'

// F-01 내 정보 (닉네임)
export async function getMe() {
  const { data } = await api.get<UserDto>('/api/users/me')
  return toUser(data)
}

// F-01 내 프로필
export async function getProfile() {
  const { data } = await api.get<ProfileDto>('/api/users/me/profile')
  return toProfile(data)
}

// 통째로 바꿉니다. 서버가 공백·중복을 정리한 값을 돌려줍니다.
export async function updateProfile(profile: Profile) {
  const { data } = await api.put<ProfileDto>('/api/users/me/profile', toProfileDto(profile))
  return toProfile(data)
}

// 내 이력서·내 포트폴리오는 주소만 다르고 쓰는 법이 같습니다.
const DOCUMENT_PATH: Record<DocumentKind, string> = {
  resume: '/api/resumes/me',
  portfolio: '/api/portfolios/me',
}

// 올린 적이 없으면(404) null
export async function getDocument(kind: DocumentKind) {
  try {
    const { data } = await api.get<DocumentDto>(DOCUMENT_PATH[kind])
    return toUploadedDocument(data)
  } catch (error) {
    if (getApiError(error)?.status === 404) return null
    throw error
  }
}

// 파일 업로드. Content-Type은 직접 넣지 않습니다 (브라우저가 boundary까지 붙임).
// 실패: 400 INVALID_REQUEST(빈 파일, 10MB 초과, 지원하지 않는 형식, 스캔 PDF, 암호 파일 — message를 그대로 보여 줌)
export async function uploadDocument(kind: DocumentKind, file: File) {
  const form = new FormData()
  form.append('file', file)
  const { data } = await api.put<DocumentDto>(DOCUMENT_PATH[kind], form)
  return toUploadedDocument(data)
}

export async function deleteDocument(kind: DocumentKind) {
  await api.delete(DOCUMENT_PATH[kind])
}
