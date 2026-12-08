import { isAxiosError } from 'axios'
import type { ErrorCode, ErrorDto } from './dto'

export interface ApiError {
  status: number
  code: ErrorCode | null
  message: string | null
}

// AI를 부르는 요청(이력서 수정, 포트폴리오 피드백, 준비 계획)의 실패 문구.
// AI가 처리할 수 없는 입력은 400이고 message에 AI의 안내가 그대로 오므로 그대로 보여 줍니다.
export function aiErrorMessage(error: unknown, notFound = '대상을 찾을 수 없어요.'): string {
  if (isAxiosError(error) && error.code === 'ECONNABORTED') {
    return '시간이 너무 오래 걸려 멈췄어요. 잠시 후 다시 시도해 주세요.'
  }
  const apiError = getApiError(error)
  switch (apiError?.code) {
    case 'INVALID_REQUEST':
      return apiError.message ?? '입력한 내용을 다시 확인해 주세요.'
    case 'NOT_FOUND':
      return notFound
    case 'AI_SERVER_ERROR':
      return 'AI 서버가 지금 응답하지 않아요. 잠시 후 다시 시도해 주세요.'
    default:
      return '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.'
  }
}

// axios 에러에서 서버의 { code, message }를 꺼냅니다.
// 서버에 닿지 못한 에러(네트워크 끊김, 시간 초과)는 null입니다.
export function getApiError(error: unknown): ApiError | null {
  if (!isAxiosError<Partial<ErrorDto>>(error) || !error.response) return null
  const data = error.response.data
  return {
    status: error.response.status,
    code: (data && typeof data === 'object' && data.code) || null,
    message: (data && typeof data === 'object' && data.message) || null,
  }
}
