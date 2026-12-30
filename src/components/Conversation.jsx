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
            <article
              key={message.id}
              className={`bubble ${message.outgoing ? 'out' : 'in'}`}
            >
              {message.text}
              <time>{message.time}</time>
            </article>
          ))
        )}
      </div>

      <form className="composer" onSubmit={onSendMessage}>
        <input
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder="Сообщение"
        />
        <button className="primary-btn" type="submit" disabled={!draft.trim()}>
          Отправить
        </button>
      </form>
    </section>
  )
}
