import Composer from './Composer.jsx'
import MessageBubble from './MessageBubble.jsx'

export default function Conversation({
  chat,
  draft,
  onDraftChange,
  onSendMessage,
  onBack,
}) {
  if (!chat) {
    return (
      <section className="conversation">
        <div className="empty-state">Выберите чат или создайте новый</div>
      </section>
    )
  }

  return (
    <section className="conversation">
      <header className="chat-header">
        <div>
          <h2>{chat.title}</h2>
          <p>Текстовые сообщения</p>
        </div>
        <button className="ghost-btn back-btn" type="button" onClick={onBack}>
          Назад
        </button>
      </header>

      <div className="messages">
        {chat.messages.length === 0 ? (
          <div className="empty-state">Напишите первое сообщение</div>
        ) : (
          chat.messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))
        )}
      </div>

      <Composer
        draft={draft}
        onDraftChange={onDraftChange}
        onSendMessage={onSendMessage}
      />
    </section>
  )
}
