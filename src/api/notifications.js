import { getStateError, getStateInstance } from './greenApi.js'
import { ApiError, request } from './request.js'
import { wait } from '../utils/wait.js'

function receiveNotification(credentials, signal) {
  return request(credentials, 'receiveNotification', {
    query: { receiveTimeout: '5' },
    timeoutMs: 15000,
    signal,
  })
}

async function deleteNotification(credentials, receiptId, signal) {
  const data = await request(credentials, 'deleteNotification', {
    method: 'DELETE',
    pathSuffix: receiptId,
    signal,
  })
  if (data?.result !== true) {
    throw new Error('GREEN-API не подтвердил удаление уведомления.')
  }
}

function getIncomingText(body) {
  const typeMessage = body?.messageData?.typeMessage

  if (typeMessage === 'textMessage') {
    return body.messageData?.textMessageData?.textMessage || ''
  }

  if (typeMessage === 'extendedTextMessage') {
    return body.messageData?.extendedTextMessageData?.text || ''
  }

  return ''
}

export function parseIncomingText(notification) {
  const body = notification?.body
  if (body?.typeWebhook !== 'incomingMessageReceived') return null

  const text = getIncomingText(body)
  if (typeof text !== 'string' || !text.trim() || !body.senderData?.chatId || !body.idMessage) {
    return null
  }

  const chatId = String(body.senderData.chatId)
  const phone = body.senderData.senderPhoneNumber && !chatId.startsWith('-')
    ? String(body.senderData.senderPhoneNumber)
    : ''

  return {
    id: String(body.idMessage),
    chatId,
    phone,
    title:
      body.senderData.chatName ||
      body.senderData.senderName ||
      (phone ? `+${phone}` : chatId),
    text,
    timestamp: body.timestamp,
  }
}

export async function pollNotifications(credentials, signal, { onIncoming, onConnectionChange }) {
  let retryDelay = 1000
  while (!signal.aborted) {
    try {
      const notification = await receiveNotification(credentials, signal)
      if (signal.aborted) return

      if (notification?.receiptId != null) {
        const incoming = parseIncomingText(notification)
        if (incoming) onIncoming(incoming)
        await deleteNotification(credentials, notification.receiptId, signal)
      } else {
        // Some gateway errors manifest as an immediate empty response.
        await wait(250, signal)
      }

      if (signal.aborted) return
      onConnectionChange(true)
      retryDelay = 1000
    } catch (error) {
      if (signal.aborted) return
      onConnectionChange(false)
      await wait(retryDelay, signal).catch(() => {})
      const maxDelay = error?.status === 429 ? 30000 : 15000
      retryDelay = Math.min(retryDelay * 2, maxDelay)
    }
  }
}

export async function ensureHttpNotifications(credentials, signal) {
  const settings = await request(credentials, 'getSettings', { signal })
  if (!settings || !['yes', 'no'].includes(settings.incomingWebhook)) {
    throw new Error('Не удалось прочитать настройки уведомлений GREEN-API.')
  }
  if (settings.webhookUrl) {
    throw new Error('У инстанса настроен webhook. Для HTTP-уведомлений очистите webhookUrl в кабинете GREEN-API.')
  }
  if (settings.incomingWebhook === 'yes') return

  const result = await request(credentials, 'setSettings', {
    body: { incomingWebhook: 'yes' },
    signal,
  })
  if (result?.saveSettings !== true) {
    throw new Error('GREEN-API не сохранил настройки уведомлений.')
  }

  const deadline = Date.now() + 5 * 60_000
  while (Date.now() < deadline) {
    await wait(5000, signal)
    try {
      const { stateInstance } = (await getStateInstance(credentials, signal)) ?? {}
      if (stateInstance === 'starting' || stateInstance === 'notAuthorized') continue
      if (stateInstance !== 'authorized') throw new Error(getStateError(stateInstance))

      const current = await request(credentials, 'getSettings', { signal })
      if (current?.incomingWebhook === 'yes' && !current.webhookUrl) return
      if (current?.webhookUrl) {
        throw new Error('В кабинете GREEN-API указан webhookUrl. Очистите его и повторите попытку.')
      }
    } catch (error) {
      if (signal?.aborted || !(error instanceof ApiError) ||
        (error.status && error.status < 500 && error.status !== 429)) {
        throw error
      }
    }
  }
  throw new Error('Настройки уведомлений пока не применились. Попробуйте ещё раз.')
}
