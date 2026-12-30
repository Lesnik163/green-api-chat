export default function StatusScreen({ message, error, onLogout }) {
  return (
    <main className="login-page">
      {error ? (
        <p className="form-error">{error}</p>
      ) : (
        <p className="session-check">{message}</p>
      )}
      {onLogout && (
        <button className="ghost-btn" type="button" onClick={onLogout}>
          Выйти
        </button>
      )}
    </main>
  )
}
