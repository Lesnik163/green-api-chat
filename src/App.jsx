import ChatLayout from './components/ChatLayout.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import useAuthSession from './hooks/useAuthSession.js'
import './App.css'

export default function App() {
  const { session, checkingSession, login, logout } = useAuthSession()

  if (checkingSession) {
    return (
      <main className="login-page">
        <p className="session-check">Проверяем сохранённый вход...</p>
      </main>
    )
  }

  if (!session) {
    return <LoginScreen onLogin={login} />
  }

  return <ChatLayout session={session} onLogout={logout} />
}
