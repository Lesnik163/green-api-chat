import { useMemo, useState } from 'react'
import ChatSidebar from './ChatSidebar.jsx'
import Conversation from './Conversation.jsx'
import { formatTime, normalizePhone } from '../utils/chat.js'

export default function ChatLayout({ session, onLogout }) {
  const [chats, setChats] = useState([])
  const [activeChatId, setActiveChatId] = useState(null)
  const [phone, setPhone] = useState('')
  const [draft, setDraft] = useState('')
  const [showNewChat, setShowNewChat] = useState(false)

  const activeChat = useMemo(
    () => chats.find((chat) => chat.id === activeChatId) ?? null,
    [chats, activeChatId],
  )

  function resetNewChatForm() {
    setPhone('')
    setShowNewChat(false)
  }

  function createChat(event) {
    event.preventDefault()
    const normalizedPhone = normalizePhone(phone)
    if (!normalizedPhone) return

    const existing = chats.find((chat) => chat.phone === normalizedPhone)
    if (existing) {
      setActiveChatId(existing.id)
      resetNewChatForm()
      return
    }

    const nextChat = {
      id: normalizedPhone,
      phone: normalizedPhone,
      title: `+${normalizedPhone}`,
      messages: [],
    }

    setChats((current) => [nextChat, ...current])
    setActiveChatId(nextChat.id)
    resetNewChatForm()
  }

  function sendMessage(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || !activeChat) return

    const message = {
      id: `${Date.now()}`,
      text,
      outgoing: true,
      time: formatTime(),
    }

    setChats((current) =>
      current.map((chat) =>
        chat.id === activeChat.id
          ? { ...chat, messages: [...chat.messages, message] }
          : chat,
      ),
    )
    setDraft('')
  }

  return (
    <div className={`chat-shell${activeChat ? ' has-active' : ''}`}>
      <ChatSidebar
        chats={chats}
        activeChatId={activeChatId}
        phone={phone}
        showNewChat={showNewChat}
        instanceId={session.idInstance}
        onPhoneChange={setPhone}
        onToggleNewChat={() => setShowNewChat((value) => !value)}
        onCreateChat={createChat}
        onSelectChat={setActiveChatId}
        onLogout={onLogout}
      />
      <Conversation
        chat={activeChat}
        draft={draft}
        onDraftChange={setDraft}
        onSendMessage={sendMessage}
        onBack={() => setActiveChatId(null)}
      />
    </div>
  )
}
