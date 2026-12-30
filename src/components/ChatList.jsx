import ChatListItem from './ChatListItem.jsx'

export default function ChatList({ chats, activeChatId, onSelectChat }) {
  if (chats.length === 0) {
    return (
      <div className="chat-list">
        <p className="empty-note">Пока нет чатов. Создайте диалог по номеру телефона.</p>
      </div>
    )
  }

  return (
    <div className="chat-list">
      {chats.map((chat) => (
        <ChatListItem
          key={chat.id}
          chat={chat}
          active={chat.id === activeChatId}
          onSelect={onSelectChat}
        />
      ))}
    </div>
  )
}
