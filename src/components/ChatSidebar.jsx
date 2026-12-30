import ChatList from './ChatList.jsx'
import NewChatForm from './NewChatForm.jsx'

export default function ChatSidebar({
  chats,
  activeChatId,
  phone,
  showNewChat,
  instanceId,
  creatingChat,
  createError,
  onPhoneChange,
  onToggleNewChat,
  onCreateChat,
  onSelectChat,
  onLogout,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div>
          <h2>Чаты</h2>
          <p className="instance-label">Инстанс {instanceId}</p>
        </div>
        <div className="sidebar-actions">
          <button
            className="ghost-btn"
            type="button"
            aria-expanded={showNewChat}
            aria-controls={showNewChat ? 'new-chat-form' : undefined}
            onClick={onToggleNewChat}
          >
            Новый чат
          </button>
          <button className="ghost-btn" type="button" onClick={onLogout}>
            Выйти
          </button>
        </div>
      </div>

      {showNewChat && (
        <NewChatForm
          phone={phone}
          creatingChat={creatingChat}
          createError={createError}
          onPhoneChange={onPhoneChange}
          onCreateChat={onCreateChat}
        />
      )}

      <ChatList
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={onSelectChat}
      />
    </aside>
  )
}
