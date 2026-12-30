import { useState } from 'react'
import { getDefaultCredentials, loginWithCredentials } from '../api/greenApi.js'

const defaultCredentials = getDefaultCredentials()

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  )
}

export default function LoginScreen({ onLogin }) {
  const [apiUrl, setApiUrl] = useState(defaultCredentials.apiUrl)
  const [idInstance, setIdInstance] = useState(defaultCredentials.idInstance)
  const [apiTokenInstance, setApiTokenInstance] = useState(
    defaultCredentials.apiTokenInstance,
  )
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const canSubmit = Boolean(
    apiUrl.trim() && idInstance.trim() && apiTokenInstance.trim() && !loading,
  )

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSubmit) return

    setLoading(true)
    setError('')

    try {
      const session = await loginWithCredentials({
        apiUrl,
        idInstance,
        apiTokenInstance,
      })
      onLogin(session)
    } catch (loginError) {
      setError(loginError.message || 'Не удалось проверить учётные данные.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <div className="login-brand">CHAT</div>
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Вход в чат</h1>
        <p>Введите учётные данные GREEN-API, чтобы открыть переписку.</p>

        <Field label="apiUrl">
          <input
            value={apiUrl}
            onChange={(event) => setApiUrl(event.target.value)}
            placeholder="https://api.green-api.com"
            autoComplete="url"
          />
        </Field>

        <Field label="idInstance">
          <input
            value={idInstance}
            onChange={(event) => setIdInstance(event.target.value)}
            placeholder="1100000000"
            autoComplete="username"
          />
        </Field>

        <Field label="apiTokenInstance">
          <input
            value={apiTokenInstance}
            onChange={(event) => setApiTokenInstance(event.target.value)}
            placeholder="Токен инстанса"
            type="password"
            autoComplete="current-password"
          />
        </Field>

        {error && <p className="form-error">{error}</p>}

        <button className="primary-btn" type="submit" disabled={!canSubmit}>
          {loading ? 'Проверяем...' : 'Войти'}
        </button>
      </form>
    </main>
  )
}
