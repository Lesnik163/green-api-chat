import { ApiError, request } from './request.js'

const DEFAULT_API_URL = 'https://api.green-api.com'

const STATE_MESSAGES = {
  notAuthorized: 'Инстанс не авторизован. Отсканируйте QR-код в кабинете GREEN-API.',
  blocked: 'Инстанс заблокирован.',
  starting: 'Инстанс ещё запускается. Подождите несколько минут и попробуйте снова.',
  pendingPassword: 'Для входа нужен пароль двухфакторной аутентификации Telegram.',
  suspended: 'На аккаунте временные ограничения. Попробуйте позже.',
}

export function getDefaultApiUrl() {
  return import.meta.env.DEV
    ? import.meta.env.VITE_GREEN_API_URL || DEFAULT_API_URL
    : DEFAULT_API_URL
}

export function getDefaultCredentials() {
  return {
    apiUrl: getDefaultApiUrl(),
    idInstance: (import.meta.env.DEV && import.meta.env.VITE_GREEN_API_ID_INSTANCE) || '',
    apiTokenInstance: (import.meta.env.DEV && import.meta.env.VITE_GREEN_API_TOKEN_INSTANCE) || '',
  }
}

function normalizeApiUrl(input) {
  const error = 'Укажите HTTPS-адрес API из кабинета GREEN-API.'
  let url
  try {
    url = new URL(input)
  } catch {
    throw new Error(error)
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error(error)
  }
  return url.href.replace(/\/+$/, '')
}

export function getStateError(stateInstance) {
  if (stateInstance === 'authorized') return ''
  return Object.hasOwn(STATE_MESSAGES, stateInstance)
    ? STATE_MESSAGES[stateInstance]
    : 'Не удалось определить состояние инстанса GREEN-API.'
}

export function getStateInstance(credentials, signal) {
  return request(credentials, 'getStateInstance', { signal })
}

export async function loginWithCredentials(credentials, signal) {
  const normalized = {
    apiUrl: normalizeApiUrl(credentials.apiUrl.trim() || getDefaultApiUrl()),
    idInstance: credentials.idInstance.trim(),
    apiTokenInstance: credentials.apiTokenInstance.trim(),
  }
  if (!/^\d+$/.test(normalized.idInstance) || !normalized.apiTokenInstance) {
    throw new Error('Укажите числовой idInstance и токен инстанса.')
  }
  const data = await getStateInstance(normalized, signal)
  const error = getStateError(data?.stateInstance)

  if (error) {
    throw new Error(error)
  }

  return normalized
}

function getCheckAccountError(data) {
  if (data?.reason === 'instance is starting or not authorized') {
    return 'Инстанс не готов. Проверьте авторизацию и попробуйте снова.'
  }

  if (
    data?.reason === 'rate_limit_exceeded' ||
    data?.data?.reason === 'rate_limit_exceeded' ||
    data?.reason === 'Rate limited by messenger'
  ) {
    return 'Telegram ограничил проверку номеров. Подождите и попробуйте позже.'
  }

  if (data?.reason === 'Messenger is temporarily unavailable') {
    return 'Telegram временно недоступен. Попробуйте через несколько минут.'
  }

  return data?.reason || data?.message || 'Не удалось проверить номер телефона.'
}

export async function checkAccount(credentials, phone, signal) {
  const data = await request(credentials, 'checkAccount', {
    method: 'POST',
    body: { phoneNumber: Number(phone) },
    signal,
  })

  if (data?.status === false) {
    throw new Error(getCheckAccountError(data))
  }

  if (!data?.exist || !data?.chatId) {
    throw new Error(
      'На этом номере нет Telegram или номер скрыт настройками приватности.',
    )
  }

  return {
    chatId: String(data.chatId),
    phone: String(data.phoneNumber || phone),
    username: data.username || '',
  }
}

export async function sendTextMessage(credentials, chatId, message, signal) {
  let data
  try {
    data = await request(credentials, 'sendMessage', { body: { chatId, message }, signal })
  } catch (error) {
    if (error instanceof ApiError && (!error.status || error.status >= 500)) {
      throw new Error('Не удалось подтвердить отправку. Проверьте Telegram перед повтором.')
    }
    throw error
  }

  if (!data?.idMessage) {
    throw new Error('GREEN-API не вернул идентификатор сообщения.')
  }

  return String(data.idMessage)
}
