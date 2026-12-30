import ChatSidebar from './ChatSidebar.jsx'
import Conversation from './Conversation.jsx'
import StatusScreen from './StatusScreen.jsx'
import useChats from '../hooks/useChats.js'
import useComposer from '../hooks/useComposer.js'
import useInstanceReady from '../hooks/useInstanceReady.js'
import useNotifications from '../hooks/useNotifications.js'

export default function ChatLayout({ session, onLogout }) {
  const { status, error, retry } = useInstanceReady(session)
  const {
    chats,
    activeChat,
    phone,
    showNewChat,
    creatingChat,
    createError,
    setPhone,
    openChat,
    toggleNewChat,
    createChat,
    addMessage,
    addIncomingMessage,
    clearActiveChat,
  } = useChats(session)

  const composer = useComposer(session, activeChat, addMessage)
  const connected = useNotifications(session, status === 'ready', addIncomingMessage)

  if (status === 'preparing') {
    return <StatusScreen message="Готовим получение сообщений..." onLogout={onLogout} />
  }

  if (status === 'error') {
    return <StatusScreen error={error} onRetry={retry} onLogout={onLogout} />
  }

  return (
    <div className="chat-screen">
      {!connected && (
        <p className="connection-status" role="status">
          Входящие сообщения недоступны. Пробуем восстановить связь…
        </p>
      )}
      <div className={`chat-shell${activeChat ? ' has-active' : ''}`}>
        <ChatSidebar
          chats={chats}
          activeChatId={activeChat?.id ?? null}
          phone={phone}
          showNewChat={showNewChat}
          instanceId={session.idInstance}
          creatingChat={creatingChat}
          createError={createError}
          onPhoneChange={setPhone}
          onToggleNewChat={toggleNewChat}
          onCreateChat={createChat}
          onSelectChat={openChat}
          onLogout={onLogout}
        />
        <Conversation chat={activeChat} composer={composer} onBack={clearActiveChat} />
      </div>
    </div>
  )
}
