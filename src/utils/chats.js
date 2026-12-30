export const MAX_MESSAGE_LENGTH = 4096

export function createChatFromAccount(account) {
  return {
    id: account.chatId,
    phone: account.phone,
    title: account.username || `+${account.phone}`,
    messages: [],
  }
}

export function upsertAccountChat(chats, account) {
  const next = createChatFromAccount(account)
  const index = chats.findIndex((chat) => chat.id === next.id)
  if (index === -1) return [next, ...chats]

  const existing = chats[index]
  const title = account.username || existing.title
  if (existing.phone === next.phone && existing.title === title) return chats
  return chats.with(index, { ...existing, phone: next.phone, title })
}

export function appendMessage(chats, chatId, message, chatMeta) {
  const index = chats.findIndex((chat) => chat.id === chatId)

  if (index !== -1) {
    const existing = chats[index]
    if (
      existing.messages.some(
        (item) => item.id === message.id && item.outgoing === message.outgoing,
      )
    ) {
      return chats
    }

    const updated = { ...existing, messages: [...existing.messages, message] }
    return index === 0
      ? chats.with(0, updated)
      : [updated, ...chats.slice(0, index), ...chats.slice(index + 1)]
  }

  return [
    {
      id: chatId,
      phone: chatMeta.phone || '',
      title: chatMeta.title,
      messages: [message],
    },
    ...chats,
  ]
}

export function getMessageKey(message) {
  return `${message.outgoing ? 'out' : 'in'}-${message.id}`
}
