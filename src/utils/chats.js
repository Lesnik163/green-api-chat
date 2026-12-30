export const MAX_MESSAGE_LENGTH = 4096

export function createChatFromAccount(account) {
  return {
    id: account.chatId,
    phone: account.phone,
    title: account.username || `+${account.phone}`,
    messages: [],
  }
}

export function appendMessage(chats, chatId, message, chatMeta) {
  const existing = chats.find((chat) => chat.id === chatId)

  if (existing) {
    if (
      existing.messages.some(
        (item) => item.id === message.id && item.outgoing === message.outgoing,
      )
    ) {
      return chats
    }

    return chats.map((chat) =>
      chat.id === chatId
        ? { ...chat, messages: [...chat.messages, message] }
        : chat,
    )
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
