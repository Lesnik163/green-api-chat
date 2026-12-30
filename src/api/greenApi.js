import { request } from './request.js'

const DEFAULT_API_URL = 'https://api.green-api.com'

const STATE_MESSAGES = {
  notAuthorized: 'Инстанс не авторизован. Отсканируйте QR-код в кабинете GREEN-API.',
  blocked: 'Инстанс заблокирован.',
  starting: 'Инстанс ещё запускается. Подождите несколько минут и попробуйте снова.',
  pendingPassword: 'Для входа нужен пароль двухфакторной аутентификации Telegram.',
  suspended: 'На аккаунте временные ограничения. Попробуйте позже.',
}

export function getDefaultApiUrl() {
  return import.meta.env.VITE_GREEN_API_URL || DEFAULT_API_URL
}

export function getDefaultCredentials() {
  return {
    apiUrl: getDefaultApiUrl(),
    idInstance: import.meta.env.VITE_GREEN_API_ID_INSTANCE || '',
    apiTokenInstance: import.meta.env.VITE_GREEN_API_TOKEN_INSTANCE || '',
  }
}

export function normalizeCredentials(credentials) {
  return {
    apiUrl: credentials.apiUrl.trim() || getDefaultApiUrl(),
    idInstance: credentials.idInstance.trim(),
    apiTokenInstance: credentials.apiTokenInstance.trim(),
  }
}

export function getStateError(stateInstance) {
  if (stateInstance === 'authorized') return ''
  return STATE_MESSAGES[stateInstance] || `Инстанс в состоянии ${stateInstance}`
}

export async function getStateInstance(credentials) {
  return request(credentials, 'getStateInstance')
}

export async function loginWithCredentials(credentials) {
  const normalized = normalizeCredentials(credentials)
  const data = await getStateInstance(normalized)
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

export async function checkAccount(credentials, phone) {
  const data = await request(credentials, 'checkAccount', {
    method: 'POST',
    body: { phoneNumber: Number(phone) },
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

export async function sendTextMessage(credentials, chatId, message) {
  const data = await request(credentials, 'sendMessage', {
    method: 'POST',
    body: { chatId, message },
  })

  if (!data?.idMessage) {
    throw new Error('GREEN-API не вернул идентификатор сообщения.')
  }

  return String(data.idMessage)
}
