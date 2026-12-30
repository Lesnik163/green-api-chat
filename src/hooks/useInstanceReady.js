import { useEffect, useState } from 'react'
import { ensureHttpNotifications } from '../api/notifications.js'

const prepareCache = new Map()

function prepareInstance(session) {
  const key = session.idInstance
  if (!prepareCache.has(key)) {
    const pending = ensureHttpNotifications(session).catch((error) => {
      prepareCache.delete(key)
      throw error
    })
    prepareCache.set(key, pending)
  }

  return prepareCache.get(key)
}

export default function useInstanceReady(session) {
  const [ready, setReady] = useState(false)
  const [preparing, setPreparing] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function prepare() {
      setPreparing(true)
      setError('')

      try {
        await prepareInstance(session)
        if (!cancelled) setReady(true)
      } catch (prepareError) {
        if (!cancelled) {
          setReady(false)
          setError(
            prepareError.message ||
              'Не удалось включить получение сообщений.',
          )
        }
      } finally {
        if (!cancelled) setPreparing(false)
      }
    }

    prepare()
    return () => {
      cancelled = true
    }
  }, [session])

  return { ready, preparing, error }
}
