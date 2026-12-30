export default function StatusScreen({ message, error, onRetry, onLogout }) {
  return (
    <main className="login-page">
      {error ? (
        <p className="form-error" role="alert">{error}</p>
      ) : (
        <p className="session-check" role="status">{message}</p>
      )}
      <div className="status-actions">
        {onRetry && (
          <button className="ghost-btn" type="button" onClick={onRetry}>
            Повторить
          </button>
        )}
        {onLogout && (
          <button className="ghost-btn" type="button" onClick={onLogout}>
            Выйти
          </button>
        )}
      </div>
    </main>
  )
}
