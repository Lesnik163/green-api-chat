import { useEffect, useRef, useState } from 'react'
import { sendTextMessage } from '../api/greenApi.js'
import { formatTime } from '../utils/chat.js'
import { MAX_MESSAGE_LENGTH } from '../utils/chats.js'

const EMPTY_COMPOSER = { draft: '', sending: false, sendError: '' }

export default function useComposer(session, chat, addMessage) {
  const [composers, setComposers] = useState(() => new Map())
  const pendingRequests = useRef(new Map())
  const composer = composers.get(chat?.id) ?? EMPTY_COMPOSER

  useEffect(() => {
    const pending = pendingRequests.current
    return () => {
      pending.forEach((controller) => controller.abort())
      pending.clear()
    }
  }, [])

  function update(chatId, patch) {
    setComposers((current) => {
      const next = new Map(current)
      next.set(chatId, { ...(current.get(chatId) ?? EMPTY_COMPOSER), ...patch })
      return next
    })
  }

  function setDraft(draft) {
    if (chat && !pendingRequests.current.has(chat.id)) update(chat.id, { draft, sendError: '' })
  }

  async function sendMessage(event) {
    event.preventDefault()
    const pending = pendingRequests.current
    const text = composer.draft.trim()
    if (!chat || !text || pending.has(chat.id)) return

    if (text.length > MAX_MESSAGE_LENGTH) {
      update(chat.id, { sendError: `Сообщение длиннее ${MAX_MESSAGE_LENGTH} символов.` })
      return
    }

    const controller = new AbortController()
    pending.set(chat.id, controller)
    update(chat.id, { sending: true, sendError: '' })

    try {
      const id = await sendTextMessage(session, chat.id, text, controller.signal)
      if (controller.signal.aborted) return
      addMessage(chat.id, { id, text, time: formatTime(), outgoing: true }, chat)
      update(chat.id, { draft: '', sending: false })
    } catch (error) {
      if (!controller.signal.aborted) {
        update(chat.id, {
          sending: false,
          sendError: error.message || 'Не удалось отправить сообщение.',
        })
      }
    } finally {
      pending.delete(chat.id)
    }
  }

  return { ...composer, setDraft, sendMessage }
}
