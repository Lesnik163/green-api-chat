import { getInitials, normalizePhone } from '../utils/chat.js'

export default function ChatSidebar({
  chats,
  activeChatId,
  phone,
  showNewChat,
  instanceId,
  onPhoneChange,
  onToggleNewChat,
  onCreateChat,
  onSelectChat,
  onLogout,
}) {
  const canCreate = Boolean(normalizePhone(phone))

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div>
          <h2>Чаты</h2>
          <p className="instance-label">Инстанс {instanceId}</p>
        </div>
        <div className="sidebar-actions">
          <button className="ghost-btn" type="button" onClick={onToggleNewChat}>
            Новый чат
          </button>
          <button className="ghost-btn" type="button" onClick={onLogout}>
            Выйти
          </button>
        </div>
      </div>

      {showNewChat && (
        <form className="new-chat" onSubmit={onCreateChat}>
          <input
            value={phone}
            onChange={(event) => onPhoneChange(event.target.value)}
            placeholder="Номер телефона"
            inputMode="tel"
          />
          <button className="primary-btn" type="submit" disabled={!canCreate}>
            Создать
          </button>
        </form>
      )}

      <div className="chat-list">
        {chats.length === 0 ? (
          <p className="empty-note">Пока нет чатов. Создайте диалог по номеру телефона.</p>
        ) : (
          chats.map((chat) => {
            const lastMessage = chat.messages.at(-1)

            return (
              <button
                key={chat.id}
                className={`chat-item${chat.id === activeChatId ? ' active' : ''}`}
                type="button"
                onClick={() => onSelectChat(chat.id)}
              >
                <span className="avatar">{getInitials(chat.title)}</span>
                <span className="chat-item-body">
                  <span className="chat-item-top">
                    <span className="chat-item-title">{chat.title}</span>
                    <span className="chat-item-time">{lastMessage?.time ?? ''}</span>
                  </span>
                  <span className="chat-item-bottom">
                    <span className="chat-item-preview">
                      {lastMessage?.text ?? 'Нет сообщений'}
                    </span>
                  </span>
                </span>
              </button>
            )
          })
        )}
      </div>
    </aside>
  )
}
