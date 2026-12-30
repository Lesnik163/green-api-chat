const SESSION_KEY = 'green-api-session'

function isSession(value) {
  return Boolean(
    value &&
      typeof value.apiUrl === 'string' &&
      typeof value.idInstance === 'string' &&
      typeof value.apiTokenInstance === 'string',
  )
}

export function readSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    const session = raw ? JSON.parse(raw) : null
    return isSession(session) ? session : null
  } catch {
    return null
  }
}

export function saveSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY)
}
