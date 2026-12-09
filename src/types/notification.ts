// F-06 마감 알림 설정 (화면용)
export interface NotificationSettings {
  email: string // 없으면 빈 문자열
  enabled: boolean
  daysBefore: number[] // 마감 며칠 전에 보낼지 (0 = 마감 당일). 큰 수부터
}
