import { useCallback, useEffect, useRef, useState } from 'react'
import { checkAccount } from '../api/greenApi.js'
import { appendMessage, upsertAccountChat } from '../utils/chats.js'
import { formatTimestamp, normalizePhone } from '../utils/chat.js'

export default function useChats(session) {
  const [chats, setChats] = useState([])
  const [activeChatId, setActiveChatId] = useState(null)
  const [phone, setPhone] = useState('')
  const [showNewChat, setShowNewChat] = useState(false)
  const [creatingChat, setCreatingChat] = useState(false)
  const [createError, setCreateError] = useState('')
  const pendingLookup = useRef(null)
  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? null

  useEffect(() => () => pendingLookup.current?.abort(), [])

  function openChat(chatId) {
    pendingLookup.current?.abort()
    pendingLookup.current = null
    setCreatingChat(false)
    setActiveChatId(chatId)
    setPhone('')
    setCreateError('')
    setShowNewChat(false)
  }

  function toggleNewChat() {
    if (showNewChat) {
      pendingLookup.current?.abort()
      pendingLookup.current = null
      setCreatingChat(false)
    }
    setShowNewChat(!showNewChat)
    setCreateError('')
  }

  async function createChat(event) {
    event.preventDefault()
    const normalizedPhone = normalizePhone(phone)
    if (!normalizedPhone || pendingLookup.current) return

    const existing = chats.find((chat) => chat.phone === normalizedPhone)
    if (existing) {
      openChat(existing.id)
      return
    }

    const controller = new AbortController()
    pendingLookup.current = controller
    setCreatingChat(true)
    setCreateError('')

    try {
      const account = await checkAccount(session, normalizedPhone, controller.signal)
      if (controller.signal.aborted) return
      setChats((current) => upsertAccountChat(current, account))
      openChat(account.chatId)
    } catch (error) {
      if (!controller.signal.aborted) {
        setCreateError(error.message || 'Не удалось создать чат.')
      }
    } finally {
      if (pendingLookup.current === controller) {
        pendingLookup.current = null
        setCreatingChat(false)
      }
    }
  }

  const addMessage = useCallback((chatId, message, meta) => {
    setChats((current) => appendMessage(current, chatId, message, meta))
  }, [])

  const addIncomingMessage = useCallback((incoming) => {
    const message = {
      id: incoming.id,
      text: incoming.text,
      outgoing: false,
      time: formatTimestamp(incoming.timestamp),
    }

    addMessage(incoming.chatId, message, incoming)
  }, [addMessage])

  return {
    chats,
    activeChat,
    phone,
    showNewChat,
    creatingChat,
    createError,
    setPhone,
    openChat,
    toggleNewChat,
    createChat,
    addMessage,
    addIncomingMessage,
    clearActiveChat: () => setActiveChatId(null),
  }
}
