import ChatLayout from './components/ChatLayout.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import StatusScreen from './components/StatusScreen.jsx'
import useAuthSession from './hooks/useAuthSession.js'
import './App.css'

export default function App() {
  const { session, checkingSession, restoreError, login, logout } = useAuthSession()

  if (checkingSession) {
    return <StatusScreen message="Проверяем сохранённый вход..." />
  }

  if (!session) {
    return <LoginScreen onLogin={login} restoreError={restoreError} />
  }

  return <ChatLayout session={session} onLogout={logout} />
}
