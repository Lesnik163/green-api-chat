import { useEffect } from 'react'
import {
  deleteNotification,
  parseIncomingText,
  receiveNotification,
} from '../api/notifications.js'
import { wait } from '../utils/wait.js'

export default function useNotifications(session, enabled, onIncoming) {
  useEffect(() => {
    if (!session || !enabled) return undefined

    const controller = new AbortController()

    async function poll() {
      while (!controller.signal.aborted) {
        try {
          const notification = await receiveNotification(session, controller.signal)
          if (!notification?.receiptId) continue

          const incoming = parseIncomingText(notification)
          if (incoming) onIncoming(incoming)

          await deleteNotification(session, notification.receiptId)
        } catch {
          if (controller.signal.aborted) return
          try {
            await wait(2000, controller.signal)
          } catch {
            return
          }
        }
      }
    }

    poll()
    return () => controller.abort()
  }, [session, enabled, onIncoming])
}
