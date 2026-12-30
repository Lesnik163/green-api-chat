import { useState } from 'react'

export default function LoginScreen({ onLogin }) {
  const [idInstance, setIdInstance] = useState('')
  const [apiTokenInstance, setApiTokenInstance] = useState('')

  const canSubmit = Boolean(idInstance.trim() && apiTokenInstance.trim())

  function handleSubmit(event) {
    event.preventDefault()
    if (!canSubmit) return

    onLogin({
      idInstance: idInstance.trim(),
      apiTokenInstance: apiTokenInstance.trim(),
    })
  }

  return (
    <main className="login-page">
      <div className="login-brand">CHAT</div>
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Вход в чат</h1>
        <p>Введите учётные данные GREEN-API, чтобы открыть переписку.</p>

        <label className="field">
          <span>idInstance</span>
          <input
            value={idInstance}
            onChange={(event) => setIdInstance(event.target.value)}
            placeholder="1100000000"
            autoComplete="username"
          />
        </label>

        <label className="field">
          <span>apiTokenInstance</span>
          <input
            value={apiTokenInstance}
            onChange={(event) => setApiTokenInstance(event.target.value)}
            placeholder="Токен инстанса"
            type="password"
            autoComplete="current-password"
          />
        </label>

        <button className="primary-btn" type="submit" disabled={!canSubmit}>
          Войти
        </button>
      </form>
    </main>
  )
}
