import ChatSidebar from './ChatSidebar.jsx'
import Conversation from './Conversation.jsx'
import useChats from '../hooks/useChats.js'

export default function ChatLayout({ session, onLogout }) {
  const {
    chats,
    activeChat,
    phone,
    draft,
    showNewChat,
    creatingChat,
    createError,
    setPhone,
    setDraft,
    setActiveChatId,
    toggleNewChat,
    createChat,
    sendMessage,
    clearActiveChat,
  } = useChats(session)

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
        onDraftChange={setDraft}
        onSendMessage={sendMessage}
        onBack={clearActiveChat}
      />
    </div>
  )
}
