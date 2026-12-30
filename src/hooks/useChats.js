import { useCallback, useMemo, useState } from 'react'
import { checkAccount } from '../api/greenApi.js'
import { formatTime, normalizePhone } from '../utils/chat.js'

function createChatFromAccount(account) {
  return {
    id: account.chatId,
    phone: account.phone,
    title: account.username || `+${account.phone}`,
    messages: [],
  }
}

export default function useChats(session) {
  const [chats, setChats] = useState([])
  const [activeChatId, setActiveChatId] = useState(null)
  const [phone, setPhone] = useState('')
  const [draft, setDraft] = useState('')
  const [showNewChat, setShowNewChat] = useState(false)
  const [creatingChat, setCreatingChat] = useState(false)
  const [createError, setCreateError] = useState('')

  const activeChat = useMemo(
    () => chats.find((chat) => chat.id === activeChatId) ?? null,
    [chats, activeChatId],
  )

  const resetNewChatForm = useCallback(() => {
    setPhone('')
    setCreateError('')
    setShowNewChat(false)
  }, [])

  const openChat = useCallback(
    (chatId) => {
      setActiveChatId(chatId)
      resetNewChatForm()
    },
    [resetNewChatForm],
  )

  const toggleNewChat = useCallback(() => {
    setShowNewChat((value) => !value)
    setCreateError('')
  }, [])

  const createChat = useCallback(
    async (event) => {
      event.preventDefault()
      const normalizedPhone = normalizePhone(phone)
      if (!normalizedPhone || creatingChat) return

      const existingByPhone = chats.find((chat) => chat.phone === normalizedPhone)
      if (existingByPhone) {
        openChat(existingByPhone.id)
        return
      }

      setCreatingChat(true)
      setCreateError('')

      try {
        const account = await checkAccount(session, normalizedPhone)
        const existingById = chats.find((chat) => chat.id === account.chatId)

        if (existingById) {
          openChat(existingById.id)
          return
        }

        const nextChat = createChatFromAccount(account)
        setChats((current) => [nextChat, ...current])
        setActiveChatId(nextChat.id)
        resetNewChatForm()
      } catch (error) {
        setCreateError(error.message || 'Не удалось создать чат.')
      } finally {
        setCreatingChat(false)
      }
    },
    [chats, creatingChat, openChat, phone, resetNewChatForm, session],
  )

  const sendMessage = useCallback(
    (event) => {
      event.preventDefault()
      const text = draft.trim()
      if (!text || !activeChat) return

      const message = {
        id: `${Date.now()}`,
        text,
        outgoing: true,
        time: formatTime(),
      }

      setChats((current) =>
        current.map((chat) =>
          chat.id === activeChat.id
            ? { ...chat, messages: [...chat.messages, message] }
            : chat,
        ),
      )
      setDraft('')
    },
    [activeChat, draft],
  )

  const clearActiveChat = useCallback(() => {
    setActiveChatId(null)
  }, [])

  return {
    chats,
    activeChat,
    phone,
    draft,
    showNewChat,
    creatingChat,
    createError,
    setPhone,
    setDraft,
    setActiveChatId,
    toggleNewChat,
    createChat,
    sendMessage,
    clearActiveChat,
  }
}
