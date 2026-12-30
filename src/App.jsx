import { useState } from 'react'
import ChatLayout from './components/ChatLayout.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import './App.css'

export default function App() {
  const [session, setSession] = useState(null)

  if (!session) {
    return <LoginScreen onLogin={setSession} />
  }

  return <ChatLayout onLogout={() => setSession(null)} />
}
