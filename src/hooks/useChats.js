import { useCallback, useMemo, useState } from 'react'
import { checkAccount, sendTextMessage } from '../api/greenApi.js'
import {
  MAX_MESSAGE_LENGTH,
  appendMessage,
  createChatFromAccount,
} from '../utils/chats.js'
import { formatTime, formatTimestamp, normalizePhone } from '../utils/chat.js'

export default function useChats(session) {
  const [chats, setChats] = useState([])
  const [activeChatId, setActiveChatId] = useState(null)
  const [phone, setPhone] = useState('')
  const [draft, setDraft] = useState('')
  const [showNewChat, setShowNewChat] = useState(false)
  const [creatingChat, setCreatingChat] = useState(false)
  const [createError, setCreateError] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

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
    async (event) => {
      event.preventDefault()
      const text = draft.trim()
      if (!text || !activeChat || sending) return

      if (text.length > MAX_MESSAGE_LENGTH) {
        setSendError('Сообщение длиннее 4096 символов.')
        return
      }

      setSending(true)
      setSendError('')

      try {
        const idMessage = await sendTextMessage(session, activeChat.id, text)
        const message = {
          id: idMessage,
          text,
          outgoing: true,
          time: formatTime(),
        }

        setChats((current) =>
          appendMessage(current, activeChat.id, message, activeChat),
        )
        setDraft('')
      } catch (error) {
        setSendError(error.message || 'Не удалось отправить сообщение.')
      } finally {
        setSending(false)
      }
    },
    [activeChat, draft, sending, session],
  )

  const addIncomingMessage = useCallback((incoming) => {
    const message = {
      id: incoming.id,
      text: incoming.text,
      outgoing: false,
      time: formatTimestamp(incoming.timestamp),
    }

    setChats((current) =>
      appendMessage(current, incoming.chatId, message, incoming),
    )
  }, [])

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
    sending,
    sendError,
    setPhone,
    setDraft,
    setActiveChatId,
    toggleNewChat,
    createChat,
    sendMessage,
    addIncomingMessage,
    clearActiveChat,
  }
}
