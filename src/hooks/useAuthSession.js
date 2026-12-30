import { useEffect, useState } from 'react'
import { loginWithCredentials } from '../api/greenApi.js'
import { clearSession, readSession, saveSession } from '../api/session.js'

export default function useAuthSession() {
  const [storedSession] = useState(readSession)
  const [session, setSession] = useState(null)
  const [checkingSession, setCheckingSession] = useState(Boolean(storedSession))
  const [restoreError, setRestoreError] = useState('')

  useEffect(() => {
    if (!storedSession) return

    const controller = new AbortController()
    const { signal } = controller
    loginWithCredentials(storedSession, signal)
      .then((nextSession) => {
        if (signal.aborted) return
        saveSession(nextSession)
        setSession(nextSession)
      })
      .catch((error) => {
        if (signal.aborted) return
        clearSession()
        setRestoreError(error.message)
      })
      .finally(() => {
        if (!signal.aborted) setCheckingSession(false)
      })

    return () => controller.abort()
  }, [storedSession])

  function login(nextSession) {
    setRestoreError('')
    saveSession(nextSession)
    setSession(nextSession)
  }

  function logout() {
    clearSession()
    setSession(null)
  }

  return { session, checkingSession, restoreError, login, logout }
}
