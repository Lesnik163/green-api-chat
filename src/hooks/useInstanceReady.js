import { useEffect, useState } from 'react'
import { ensureHttpNotifications } from '../api/notifications.js'

const PREPARING = { status: 'preparing' }

export default function useInstanceReady(session) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(PREPARING)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    // Let Strict Mode clean up its first effect before starting instance setup.
    queueMicrotask(async () => {
      if (signal.aborted) return
      try {
        await ensureHttpNotifications(session, signal)
        if (!signal.aborted) setResult({ status: 'ready' })
      } catch (error) {
        if (!signal.aborted) {
          setResult({
            status: 'error',
            error: error.message || 'Не удалось включить получение сообщений.',
          })
        }
      }
    })
    return () => controller.abort()
  }, [session, attempt])

  function retry() {
    setResult(PREPARING)
    setAttempt((value) => value + 1)
  }

  return { ...result, retry }
}
