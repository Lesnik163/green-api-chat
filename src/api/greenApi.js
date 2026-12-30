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
