import { useEffect, useRef } from 'react'
import Composer from './Composer.jsx'
import MessageBubble from './MessageBubble.jsx'
import { getMessageKey } from '../utils/chats.js'

export default function Conversation({
  chat,
  draft,
  sending,
  sendError,
  onDraftChange,
  onSendMessage,
  onBack,
}) {
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [chat?.id, chat?.messages.length])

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
            <MessageBubble key={getMessageKey(message)} message={message} />
          ))
        )}
        <div ref={endRef} />
      </div>

      <Composer
        draft={draft}
        sending={sending}
        sendError={sendError}
        onDraftChange={onDraftChange}
        onSendMessage={onSendMessage}
      />
    </section>
  )
}
