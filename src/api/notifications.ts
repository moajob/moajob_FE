import type { NotificationSettings } from '../types/notification'
import { toNotificationSettings, toNotificationSettingsDto } from './adapters'
import { api } from './client'
import type { NotificationSettingsDto } from './dto'

// F-06 마감 알림 설정. 설정한 적이 없으면 기본값(email: null, enabled: false, daysBefore: [3, 1])
export async function getNotificationSettings() {
  const { data } = await api.get<NotificationSettingsDto>('/api/notifications/settings')
  return toNotificationSettings(data)
}

// 실패: 400 INVALID_REQUEST(메일 없이 켜기, 메일 형식, D-n 범위)
export async function updateNotificationSettings(settings: NotificationSettings) {
  const { data } = await api.put<NotificationSettingsDto>('/api/notifications/settings', toNotificationSettingsDto(settings))
  return toNotificationSettings(data)
}
