import { getStateInstance } from './greenApi.js'
import { request } from './request.js'
import { wait } from '../utils/wait.js'

const HTTP_API_SETTINGS = {
  webhookUrl: '',
  incomingWebhook: 'yes',
  outgoingWebhook: 'yes',
  outgoingMessageWebhook: 'yes',
  outgoingAPIMessageWebhook: 'yes',
  stateWebhook: 'yes',
}

async function getSettings(credentials) {
  return request(credentials, 'getSettings')
}

async function setSettings(credentials, settings) {
  return request(credentials, 'setSettings', {
    method: 'POST',
    body: settings,
  })
}

export async function receiveNotification(credentials, signal) {
  return request(credentials, 'receiveNotification', {
    query: { receiveTimeout: '5' },
    timeoutMs: 15000,
    signal,
  })
}

export async function deleteNotification(credentials, receiptId) {
  return request(credentials, 'deleteNotification', {
    method: 'DELETE',
    pathSuffix: String(receiptId),
  })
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

  const text = getIncomingText(body).trim()
  if (!text || !body.senderData?.chatId || !body.idMessage) return null

  const phone = body.senderData.senderPhoneNumber
    ? String(body.senderData.senderPhoneNumber)
    : ''

  return {
    id: String(body.idMessage),
    chatId: String(body.senderData.chatId),
    phone,
    title:
      body.senderData.chatName ||
      body.senderData.senderName ||
      (phone ? `+${phone}` : String(body.senderData.chatId)),
    text,
    timestamp: body.timestamp,
  }
}

function needsHttpApiSettings(settings) {
  return (
    Boolean(settings?.webhookUrl) ||
    settings?.incomingWebhook !== 'yes' ||
    settings?.outgoingWebhook !== 'yes' ||
    settings?.outgoingMessageWebhook !== 'yes' ||
    settings?.outgoingAPIMessageWebhook !== 'yes' ||
    settings?.stateWebhook !== 'yes'
  )
}

async function waitUntilAuthorized(credentials) {
  for (let attempt = 0; attempt < 36; attempt += 1) {
    const data = await getStateInstance(credentials)
    if (data?.stateInstance === 'authorized') return
    await wait(5000)
  }

  throw new Error('Инстанс не успел перезапуститься. Обновите страницу позже.')
}

export async function ensureHttpNotifications(credentials) {
  const settings = await getSettings(credentials)
  if (!needsHttpApiSettings(settings)) {
    return false
  }

  await setSettings(credentials, HTTP_API_SETTINGS)
  await wait(5000)
  await waitUntilAuthorized(credentials)
  return true
}
