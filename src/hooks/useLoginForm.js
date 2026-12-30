import { useEffect, useRef, useState } from 'react'
import { getDefaultCredentials, loginWithCredentials } from '../api/greenApi.js'

export default function useLoginForm(onLogin, restoreError) {
  const [credentials, setCredentials] = useState(getDefaultCredentials)
  const [error, setError] = useState(restoreError)
  const [loading, setLoading] = useState(false)
  const pending = useRef(null)

  useEffect(() => () => pending.current?.abort(), [])

  const canSubmit = Boolean(
    credentials.apiUrl.trim() &&
      credentials.idInstance.trim() &&
      credentials.apiTokenInstance.trim() &&
      !loading,
  )

  function updateField(name, value) {
    setError('')
    setCredentials((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (!canSubmit || pending.current) return

    const controller = new AbortController()
    pending.current = controller
    setLoading(true)
    setError('')

    try {
      const session = await loginWithCredentials(credentials, controller.signal)
      if (!controller.signal.aborted) onLogin(session)
    } catch (loginError) {
      if (!controller.signal.aborted) {
        setError(loginError.message || 'Не удалось проверить учётные данные.')
      }
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  return { credentials, error, loading, canSubmit, updateField, submit }
}
