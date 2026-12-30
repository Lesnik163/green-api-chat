import { useEffect, useState } from 'react'
import { loginWithCredentials } from '../api/greenApi.js'
import { clearSession, readSession, saveSession } from '../api/session.js'

export default function useAuthSession() {
  const [storedSession] = useState(readSession)
  const [session, setSession] = useState(null)
  const [checkingSession, setCheckingSession] = useState(Boolean(storedSession))

  useEffect(() => {
    if (!storedSession) return

    loginWithCredentials(storedSession)
      .then((nextSession) => {
        saveSession(nextSession)
        setSession(nextSession)
      })
      .catch(() => {
        clearSession()
      })
      .finally(() => {
        setCheckingSession(false)
      })
  }, [storedSession])

  function login(nextSession) {
    saveSession(nextSession)
    setSession(nextSession)
  }

  function logout() {
    clearSession()
    setSession(null)
  }

  return { session, checkingSession, login, logout }
}
