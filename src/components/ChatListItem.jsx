import { getInitials } from '../utils/chat.js'

export default function ChatListItem({ chat, active, onSelect }) {
  const lastMessage = chat.messages.at(-1)

  return (
    <button
      className={`chat-item${active ? ' active' : ''}`}
      type="button"
      aria-current={active ? 'true' : undefined}
      onClick={() => onSelect(chat.id)}
    >
      <span className="avatar" aria-hidden="true">{getInitials(chat.title)}</span>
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
}
