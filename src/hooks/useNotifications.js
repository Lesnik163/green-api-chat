import { useEffect, useState } from 'react'
import { pollNotifications } from '../api/notifications.js'

export default function useNotifications(session, enabled, onIncoming) {
  const [connected, setConnected] = useState(true)

  useEffect(() => {
    if (!enabled) return

    const controller = new AbortController()
    void pollNotifications(session, controller.signal, {
      onIncoming,
      onConnectionChange: setConnected,
    })
    return () => controller.abort()
  }, [session, enabled, onIncoming])

  return connected
}
