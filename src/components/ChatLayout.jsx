import ChatSidebar from './ChatSidebar.jsx'
import Conversation from './Conversation.jsx'
import StatusScreen from './StatusScreen.jsx'
import useChats from '../hooks/useChats.js'
import useInstanceReady from '../hooks/useInstanceReady.js'
import useNotifications from '../hooks/useNotifications.js'

export default function ChatLayout({ session, onLogout }) {
  const { ready, preparing, error } = useInstanceReady(session)
  const {
    chats,
    activeChat,
    phone,
    draft,
    showNewChat,
    creatingChat,
    createError,
    sending,
    sendError,
    setPhone,
    setDraft,
    setActiveChatId,
    toggleNewChat,
    createChat,
    sendMessage,
    addIncomingMessage,
    clearActiveChat,
  } = useChats(session)

  useNotifications(session, ready, addIncomingMessage)

  if (preparing) {
    return <StatusScreen message="Готовим получение сообщений..." />
  }

  if (error) {
    return <StatusScreen error={error} onLogout={onLogout} />
  }

  return (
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
        onSelectChat={setActiveChatId}
        onLogout={onLogout}
      />
      <Conversation
        chat={activeChat}
        draft={draft}
        sending={sending}
        sendError={sendError}
        onDraftChange={setDraft}
        onSendMessage={sendMessage}
        onBack={clearActiveChat}
      />
    </div>
  )
}
