import { useState } from 'react'
import { getDefaultCredentials, loginWithCredentials } from '../api/greenApi.js'

const defaultCredentials = getDefaultCredentials()

export default function useLoginForm(onLogin) {
  const [credentials, setCredentials] = useState(defaultCredentials)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const canSubmit = Boolean(
    credentials.apiUrl.trim() &&
      credentials.idInstance.trim() &&
      credentials.apiTokenInstance.trim() &&
      !loading,
  )

  function updateField(name, value) {
    setCredentials((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (!canSubmit) return

    setLoading(true)
    setError('')

    try {
      const session = await loginWithCredentials(credentials)
      onLogin(session)
    } catch (loginError) {
      setError(loginError.message || 'Не удалось проверить учётные данные.')
    } finally {
      setLoading(false)
    }
  }

  return { credentials, error, loading, canSubmit, updateField, submit }
}
