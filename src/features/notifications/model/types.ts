import type { SwapRequest } from '@/shared/types'

export type ExchangeRequest = SwapRequest

export type NotificationKind = 'exchangeProposed'

export interface AppNotification {
  id: string
  kind: NotificationKind
  relatedRequestId: string
  skillTitle: string
  createdAt: string
  isRead: boolean
}