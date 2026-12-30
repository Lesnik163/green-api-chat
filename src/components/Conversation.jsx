import { useLayoutEffect, useRef } from 'react'
import Composer from './Composer.jsx'
import MessageBubble from './MessageBubble.jsx'
import { getMessageKey } from '../utils/chats.js'

export default function Conversation({ chat, composer, onBack }) {
  const messagesRef = useRef(null)
  const currentChat = useRef(null)
  const nearBottom = useRef(true)
  const chatId = chat?.id
  const lastMessage = chat?.messages.at(-1)

  useLayoutEffect(() => {
    const pane = messagesRef.current
    const changedChat = currentChat.current !== chatId
    currentChat.current = chatId
    if (pane && (changedChat || nearBottom.current || lastMessage?.outgoing)) {
      pane.scrollTop = pane.scrollHeight
      nearBottom.current = true
    }
  }, [chatId, lastMessage])

  if (!chat) {
    return (
      <main className="conversation" aria-label="Переписка">
        <div className="empty-state">Выберите чат или создайте новый</div>
      </main>
    )
  }

  return (
    <main className="conversation" aria-labelledby="conversation-title">
      <header className="chat-header">
        <div className="conversation-heading">
          <h2 id="conversation-title">{chat.title}</h2>
          <p>Текстовые сообщения</p>
        </div>
        <button className="ghost-btn back-btn" type="button" onClick={onBack}>
          Назад
        </button>
      </header>

      <div
        className="messages"
        ref={messagesRef}
        role="log"
        aria-label="Сообщения"
        tabIndex={0}
        onScroll={(event) => {
          const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
          nearBottom.current = scrollHeight - scrollTop - clientHeight < 64
        }}
      >
        {chat.messages.length === 0 ? (
          <div className="empty-state">Напишите первое сообщение</div>
        ) : (
          chat.messages.map((message) => (
            <MessageBubble key={getMessageKey(message)} message={message} />
          ))
        )}
      </div>
      <Composer {...composer} />
    </main>
  )
}
