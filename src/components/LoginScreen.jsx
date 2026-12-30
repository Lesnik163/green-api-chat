import FormField from './FormField.jsx'
import useLoginForm from '../hooks/useLoginForm.js'

export default function LoginScreen({ onLogin, restoreError }) {
  const { credentials, error, loading, canSubmit, updateField, submit } =
    useLoginForm(onLogin, restoreError)

  return (
    <main className="login-page">
      <div className="login-brand">GREEN CHAT</div>
      <form className="login-card" onSubmit={submit} aria-busy={loading}>
        <h1>Вход в чат</h1>
        <p>Введите учётные данные GREEN-API, чтобы открыть переписку.</p>

        <FormField label="apiUrl">
          <input
            value={credentials.apiUrl}
            onChange={(event) => updateField('apiUrl', event.target.value)}
            placeholder="https://api.green-api.com"
            type="url"
            autoComplete="url"
            readOnly={loading}
          />
        </FormField>

        <FormField label="idInstance">
          <input
            value={credentials.idInstance}
            onChange={(event) => updateField('idInstance', event.target.value)}
            placeholder="1100000000"
            autoComplete="username"
            inputMode="numeric"
            readOnly={loading}
          />
        </FormField>

        <FormField label="apiTokenInstance">
          <input
            value={credentials.apiTokenInstance}
            onChange={(event) =>
              updateField('apiTokenInstance', event.target.value)
            }
            placeholder="Токен инстанса"
            type="password"
            autoComplete="current-password"
            readOnly={loading}
          />
        </FormField>

        {error && <p className="form-error" role="alert">{error}</p>}

        <button className="primary-btn" type="submit" disabled={!canSubmit}>
          {loading ? 'Проверяем...' : 'Войти'}
        </button>
      </form>
    </main>
  )
}
